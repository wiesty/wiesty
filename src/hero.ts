import { readFileSync } from 'node:fs'
import { blue, dark, motion, range, rect, svg, text, width, type Theme } from './svg.ts'

const portrait = readFileSync('src/portrait.txt', 'utf8').trim().split('\n')
const glyphs = [
  ['10001','10001','10001','10101','10101','10101','01010'],
  ['111','010','010','010','010','010','111'],
  ['11111','10000','10000','11110','10000','10000','11111'],
  ['01111','10000','10000','01110','00001','00001','11110'],
  ['11111','00100','00100','00100','00100','00100','00100'],
  ['10001','10001','01010','00100','00100','00100','00100'],
]

function face(theme: Theme, random: () => number) {
  const tones = theme === dark
    ? ['#062046','#06295a','#063069','#053878','#05408b','#064a9e','#0453b1','#045fc9',
       '#006ce4',blue,'#208dff','#3b9eff','#58afff','#75beff','#98cfff','#c1e4ff']
    : ['#001d4c','#002459','#002d6b','#003581','#003f96','#004aaf','#0056c1','#0063db',
       '#006ff2',blue,'#1b88fc','#3496fe','#52a4fa','#6ab2fc','#84c2ff','#acd5ff']
  // One stroked path per shade and animation phase keeps the individual pixels compact.
  const groups = range(24).map(() => tones.map(() => ''))
  portrait.forEach((row, y) => [...row].forEach((value, x) => {
    if (value === '.') return
    const phase = Math.floor(random() * groups.length)
    groups[phase][parseInt(value, 16)] += `M${x * 10} ${y * 10 + 5}h9`
  }))

  const pixels = groups.map((group, i) => {
    const paths = group.map((d, shade) => d ? `<path stroke="${tones[shade]}" d="${d}"/>` : '').join('')
    return motion(paths, 'pixel', i * .055, 12)
  }).join('\n')
  return rect(12, 12, 286, 263, theme.base, 10)
    + `<g transform="translate(27 19) scale(.4)" fill="none" stroke-width="9">${pixels}</g>`
}

function wordmark(theme: Theme, random: () => number) {
  const rows = range(7).map(y => glyphs.map(letter => letter[y]).join('0'))
  const colors = [theme.levels[1], theme.levels[2], blue, blue, theme.levels[4]]
  const noise = range(rows[0].length).map(() => '')
  const letters = range(rows[0].length).map(x => {
    let column = ''
    rows.forEach((row, y) => {
      const px = 361 + x * 17
      const py = 44 + y * 17
      if (row[x] === '1') column += rect(px, py, 15.3, 15.3, 'inherit', 2.2)
      if (random() > .83) return
      const phase = Math.floor(random() * 22)
      const color = colors[Math.floor(random() * colors.length)]
      noise[x] += motion(rect(px, py, 15.3, 15.3, color, 2.2), 'scramble', phase * .055, 12)
    })
    return motion(column, 'letter', 1.76 + x * .039, 12)
  })
  const scan = noise.map((cells, x) => motion(cells, 'clear', x * .039, 12))
  return rect(334, 23, 602, 159, theme.base, 10)
    + `<g opacity="0" class="noise">${scan.join('\n')}</g><g fill="${blue}">${letters.join('\n')}</g>`
}

export function hero(theme: Theme) {
  let seed = 42
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const content = face(theme, random) + wordmark(theme, random)
    + motion(text(336, 219, 'Software, infrastructure & product design', 21, theme.text, 700), 'bio', 2.35, 12)
    + motion(rect(337, 243, 9, 9, blue) + text(357, 254, 'Bastian  ·  CEO @tenbyte  ·  Munich, Germany', 17, theme.dim), 'bio', 2.65, 12)
  return svg(theme, 'WIESTY · Bastian, CEO @tenbyte · Munich, Germany', width, 288, content, `
.noise {opacity:1}
@keyframes pixel { 0%,100% {opacity:0} 1%,85% {opacity:1} 90% {opacity:0} }
@keyframes scramble { 0%,23%,100% {opacity:0} 1%,6%,12%,17% {opacity:1} 4%,9%,15% {opacity:.18} }
@keyframes clear { 0%,14.8% {opacity:1} 15.8%,100% {opacity:0} }
@keyframes letter { 0%,100% {opacity:0} 1% {opacity:1;fill:${theme.flash}} 4%,42%,49%,72% {opacity:1;fill:${blue}} 45% {fill:${theme.levels[4]}} 80% {opacity:0} }
@keyframes bio { 0%,100% {opacity:0} 3%,70% {opacity:1} 77% {opacity:0} }
`)
}
