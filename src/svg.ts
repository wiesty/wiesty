export const dark = {
  panel: '#080e17', border: '#192536', tile: '#0d1623', base: '#0a1a2e', text: '#f0f6fc',
  dim: '#a3b2c7', link: '#459eff', flash: '#addefe', empty: '#142337',
  levels: ['#142337', '#063773', '#075bbb', '#007aff', '#67bcff'],
  languages: ['#007aff', '#52aeff', '#acd9ff', '#e3f2ff', '#265382'],
}
export const light = {
  panel: '#f8fbff', border: '#d9e4f0', tile: '#ffffff', base: '#edf5ff', text: '#162235',
  dim: '#475e78', link: '#005ecb', flash: '#00356f', empty: '#e1ebf6',
  levels: ['#e1ebf6', '#a8d4ff', '#55a6ff', '#007aff', '#004da8'],
  languages: ['#007aff', '#52aeff', '#9aceff', '#004a9e', '#abc0d5'],
}
export type Theme = typeof dark
export const blue = '#007aff'
export const width = 960
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const number = (n: number) => n.toLocaleString('en-US')
export const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export function rect(x: number, y: number, w: number, h: number, fill: string, r = 2, stroke?: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>`
}

export function text(x: number, y: number, value: string, size = 16, fill = 'inherit', weight = 400, anchor = 'start') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}">${escape(value)}</text>`
}

export function heading(theme: Theme, title: string, command = '', x = 26) {
  return rect(x, 26, 12, 12, blue) + text(x + 22, 38, title, 20, theme.text, 700)
    + (command ? text(x + 40 + title.length * 12, 38, command, 15, theme.dim) : '')
}

// Styles only run when motion is enabled. Every SVG has a complete, static resting state.
export function motion(content: string, name: string, delay = 0, duration = 9) {
  return `<g style="animation:${name} ${duration}s ${+delay.toFixed(3)}s linear infinite both">${content}</g>`
}

export function svg(theme: Theme, title: string, w: number, h: number, content: string, css = '', framed = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${escape(title)}</title>
<style>
@media (prefers-reduced-motion: no-preference) {
@keyframes reveal { 0%,100% {opacity:0} 3%,90% {opacity:1} }
@keyframes pulse { 0%,100% {opacity:1} 50% {opacity:.35} }
${css}
}
</style>
<g fill="${theme.text}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace">
${framed ? rect(.5, .5, w - 1, h - 1, theme.panel, 16, theme.border) : ''}
${content}
</g>
</svg>\n`
}
