import { readFileSync } from 'node:fs'
import {
  siAstro, siCloudflare, siDocker, siGit, siGithub, siGo, siHetzner, siInstagram,
  siJavascript, siLinux, siNextdotjs, siNodedotjs, siPhp, siProxmox, siPython,
  siReact, siTypescript, siVmware,
} from 'simple-icons'
import { blue, dark, heading, motion, range, rect, svg, text, width, type Theme } from './svg.ts'
import { tenbyte, tenbyteMotion } from './tenbyte.ts'

const introduction = 'I build software, systems, and companies.'
const details = [
  ['role', 'Founder & CEO at Tenbyte'],
  ['age', '25'],
  ['based in', 'Munich, Germany'],
  ['degree', 'B.Sc. Computer Science & Design · HM'],
  ['currently', 'M.Sc. Cloud Applications & Security Engineering · THI'],
]
export const aboutSummary = ['About me', introduction, ...details.map(([label, value]) => label + ' ' + value)].join(' · ')

// Pixel grid sampled from the Munich skyline in the original profile header.
const skyline = readFileSync('src/munich.txt', 'utf8').trim().split('\n')

function munich(theme: Theme) {
  return range(skyline[0].length).map(x => {
    const column = skyline.map((row, y) => {
      const level = Number(row[x])
      return level ? rect(566 + x * 4, 48 + y * 4, 3.3, 3.3, theme.levels[level], .6) : ''
    }).join('')
    return motion(column, 'reveal', .3 + x * .014, 12)
  }).join('\n')
}

export function about(theme: Theme) {
  const head = rect(25, 68, 14, 14, blue) + rect(28, 71, 8, 8, theme.panel, 1)
  const headline = motion(motion(head, 'pulse', 0, 2) + text(56, 82, introduction, 21, theme.text, 700), 'reveal', 0, 12)
  const rows = details.map(([label, value], i) => {
    const y = 116 + i * 33
    return motion(rect(31, y - 34, 2, 24, blue, 0) + rect(26, y - 12, 12, 12, blue)
      + text(56, y, label, 17, theme.link, 600) + text(167, y, value, 18), 'reveal', .3 + i * .3, 12)
  })
  return svg(theme, aboutSummary, width, 114 + details.length * 33,
    heading(theme, 'about me', 'whoami') + headline + rows.join('\n') + munich(theme))
}

export const stackIcons = [
  [siTypescript, 'TypeScript', '#3178c6'], [siJavascript, 'JavaScript', '#f7df1e'],
  [siReact, 'React', '#53c9ec'], [siNextdotjs, 'Next.js'], [siAstro, 'Astro', '#fa6331'],
  [siNodedotjs, 'Node.js', '#71b458'], [siPython, 'Python', '#4999d1'], [siGo, 'Go', '#00add8'],
  [siPhp, 'PHP', '#929bd0'], [siDocker, 'Docker', '#2496ed'], [siLinux, 'Linux', '#efbe36'],
  [siGit, 'Git', '#f05032'], [siCloudflare, 'Cloudflare', '#f48120'], [siHetzner, 'Hetzner', '#e62a45'],
  [siProxmox, 'Proxmox', '#e57000'], [siVmware, 'VMware', '#7696bd'],
] as const

function icon(path: string, x: number, y: number, size: number, color: string) {
  return `<path fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})" d="${path}"/>`
}

export function stack(theme: Theme) {
  const tiles = stackIcons.map(([logo, name, color], i) => {
    const x = 24 + i % 8 * 115
    const y = 62 + Math.floor(i / 8) * 96
    const fill = color ?? theme.text
    const size = logo === siVmware ? 59 : logo === siGo ? 44 : 32
    return motion(rect(x, y, 107, 88, theme.tile, 9, theme.border)
      + (logo === siJavascript || logo === siTypescript ? rect(x + 39, y + 17, 29, 29, logo === siJavascript ? '#151515' : '#fff') : '')
      + icon(logo.path, x + (107 - size) / 2, y + 31 - size / 2, size, fill)
      + text(x + 53.5, y + 71, name, 15, theme.text, 600, 'middle'), 'reveal', i * .116, 8)
  })
  return svg(theme, stackIcons.map(([, title]) => title).join(', '), width, 270,
    heading(theme, 'stack', `ls ~/stack | wc -l → ${stackIcons.length}`) + tiles.join('\n'))
}

export const contacts = [
  ['Instagram', 'https://www.instagram.com/wiestyy/', siInstagram.path],
  ['Tenbyte', 'https://tenbyte.de'],
  ['GitHub', 'https://github.com/wiesty', siGithub.path],
] as const

export function contact(theme: Theme, i: number) {
  const [name, , path] = contacts[i]
  const badgeWidth = 312
  if (name === 'Tenbyte') return svg(theme, name, badgeWidth, 68, tenbyte(theme), tenbyteMotion)

  const x = Math.round((badgeWidth - name.length * 11 - 36) / 2)
  const color = name === 'GitHub' ? theme.text : theme === dark ? '#fb6295' : '#c11755'
  const underline = range(name.length * 2).map(n => motion(rect(x + 36 + n * 5.5, 47, 4, 2, blue, .5), 'reveal', i * .3 + n * .055, 4)).join('')
  return svg(theme, name, badgeWidth, 68, icon(path, x, 20, 24, color) + text(x + 36, 39, name, 18, theme.text, 700) + underline)
}
