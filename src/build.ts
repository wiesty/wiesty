import { hash } from 'node:crypto'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { hero } from './hero.ts'
import { about, aboutSummary, stack, stackIcons, contacts, contact } from './profile.ts'
import { stats, streak, footer } from './charts.ts'
import { dark, light, escape, type Theme } from './svg.ts'

const liveAssets = new Set(['stats', 'streak', 'footer'])
const images: Record<string, string> = {}

for (const mode of ['dark', 'light']) mkdirSync('assets/' + mode, { recursive: true })

function asset(name: string, render: (theme: Theme) => string, alt: string, size = 100, href?: string) {
  const live = liveAssets.has(name)
  const base = live ? 'https://wiesty.github.io/wiesty' : './assets'
  for (const [mode, theme] of Object.entries({ dark, light })) {
    const path = `${mode}/${name}.svg`
    const content = render(theme)
    writeFileSync('assets/' + path, content)
    if (live) images[base + '/' + path] = hash('sha256', content)
  }
  const image = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${base}/dark/${name}.svg">
  <source media="(prefers-color-scheme: light)" srcset="${base}/light/${name}.svg">
  <img src="${base}/dark/${name}.svg" width="${size}%" alt="${escape(alt)}">
</picture>`
  return href ? `<a href="${href}">${image.replace(/>\s+</g, '><')}</a>` : image
}

const links = contacts.map(([name, href], i) => asset('link-' + name, t => contact(t, i), name, 32, href))
const sections = [
  asset('hero', hero, 'WIESTY · Bastian, CEO @tenbyte in Munich · Software, infrastructure and product design'),
  asset('about', about, aboutSummary),
  asset('stack', stack, stackIcons.map(([, title]) => title).join(', ')),
  asset('stats', stats, 'Public commits, pull requests, issues, stars, repositories and language distribution'),
  asset('streak', streak, 'Contribution calendar for the last year, with current and longest streak'),
  links.join('\n'),
  asset('footer', footer, 'git push origin main · Everything up-to-date'),
]
writeFileSync('README.md', sections.map(section => `<p align="center">\n${section}\n</p>\n`).join('\n'))
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `images=${JSON.stringify(images)}\n`)
