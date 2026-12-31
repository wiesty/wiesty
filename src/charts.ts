import { streaks } from './activity.ts'
import data from './snapshot.json' with { type: 'json' }
import { blue, heading, motion, number, range, rect, svg, text, width, type Theme } from './svg.ts'

const days = data.days
const contributions = days.reduce((sum, day) => sum + day.count, 0)
const total = number(contributions)

export function stats(theme: Theme) {
  const updated = data.updatedAt.slice(0, 16).replace('T', ' ') + ' UTC'
  const max = Math.max(...Object.values(data.stats))
  const bars = Object.entries(data.stats).map(([label, count], i) => {
    const x = 68 + i * 95
    const height = Math.round(12 * Math.sqrt(count / max))
    const segments = range(height).map(j => {
      const color = j === height - 1 ? theme.levels[4] : j < height / 2 ? theme.levels[2] : blue
      return motion(rect(x - 29, 193 - j * 10, 58, 8, color, 1.5), 'reveal', i * .12 + j * .075, 6)
    })
    return segments.join('')
      + motion(text(x, 191 - height * 10, number(count), 19, theme.text, 700, 'middle'), 'reveal', i * .12 + height * .075, 6)
      + text(x, 228, label, 15, theme.dim, 500, 'middle')
  })

  let index = 0
  const chart = data.languages.map(({ name, percent }, i) => {
    const color = theme.languages[i]
    const y = 81 + i * 32
    const legend = rect(758, y - 10, 11, 11, color) + text(780, y, name, 15)
      + text(934, y, percent + '%', 15, theme.dim, 600, 'end')
    const cells = range(percent).map(() => {
      const cell = rect(557 + index % 10 * 17, 61 + Math.floor(index / 10) * 17, 15, 15, color)
      return motion(cell, 'reveal', index++ * .016, 6)
    })
    return legend + cells.join('')
  })
  return svg(theme, 'Public GitHub activity and languages by code size', width, 254,
    rect(.5, .5, 514, 253, theme.panel, 16, theme.border)
    + heading(theme, 'stats', 'public · ' + updated) + bars.join('\n')
    + rect(530.5, .5, 429, 253, theme.panel, 16, theme.border) + heading(theme, 'languages', '', 557)
    + chart.join('\n'), '', false)
}

export function streak(theme: Theme) {
  const { current, longest } = streaks(days)
  const offset = new Date(days[0].date).getUTCDay()
  const months = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })
  const weeks = range(Math.ceil((days.length + offset) / 7)).map(() => '')
  let labels = ''
  days.forEach(({ date, level }, i) => {
    const week = Math.floor((i + offset) / 7)
    const x = 66 + week * 12
    const y = 84 + ((i + offset) % 7) * 12
    if (date.endsWith('-01') && week < weeks.length - 1) {
      labels += text(x, 72, months.format(new Date(date)), 13, theme.dim)
    }
    weeks[week] += rect(x, y, 10, 10, theme.levels[level], 1.7)
  })
  const grid = weeks.map((column, i) => motion(column, 'reveal', i * .032, 8)).join('\n')
  const rows = ['Mon', 'Wed', 'Fri'].map((day, i) => text(26, 105 + i * 24, day, 13, theme.dim))
  const metrics = [[total, 'contributions'], [current, 'current streak'], [longest.length, 'longest streak']].map(([value, name], i) => {
    const y = 43 + i * 53
    return motion(text(740, y, i ? value + (value === 1 ? ' day' : ' days') : total, 21, i ? theme.text : theme.link, 700)
      + text(740, y + 20, String(name), 14, theme.dim), 'reveal', .6 + i * .36, 8)
  })
  return svg(theme, total + ' contributions in the last year', width, 194,
    heading(theme, 'streak', days[0].date + ' → ' + days.at(-1)!.date)
    + labels + rows.join('') + grid + metrics.join(''))
}

export function footer(theme: Theme) {
  const steps = 64
  const frames = range(10).map(i => {
    const count = Math.round(contributions * i / 10)
    const line = text(26, 64, `Writing objects: ${i * 10}% (${number(count)}/${total})`, 15, theme.dim)
    return motion(line, 'count', i * .25, 7)
  })
  const bar = range(steps).map(i => {
    const x = 26 + i * 11
    return rect(x, 84, 9, 12, theme.empty)
      + motion(rect(x, 84, 9, 12, i > 57 ? theme.levels[4] : blue), 'progress', i * .039, 7)
  })
  return svg(theme, 'git push origin main · Everything up-to-date', width, 122,
    text(26, 36, '$', 19, theme.link, 700) + text(48, 36, 'git push origin main', 18, theme.text, 700)
    + `<g opacity="0" class="counter">${frames.join('')}</g>`
    + motion(text(26, 64, `Writing objects: 100% (${total}/${total}), done.`, 15, theme.dim), 'done', 2.5, 7)
    + bar.join('') + motion(text(934, 95, 'Everything up-to-date', 15, theme.link, 600, 'end'), 'done', 2.55, 7),
    `.counter {opacity:1}
@keyframes count { 0%,3.57%,100% {opacity:0} .01%,3.56% {opacity:1} }
@keyframes progress { 0%,100% {opacity:0} .6%,60% {opacity:1} 64% {opacity:0} }
@keyframes done { 0%,100% {opacity:0} 1%,24% {opacity:1} 30% {opacity:0} }`)
}
