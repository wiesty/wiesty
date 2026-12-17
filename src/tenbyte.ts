import { blue, dark, motion, range, rect, type Theme } from './svg.ts'

// Original 4386.5 × 1035 wordmark from web-main/src/components/shared/TenbyteWordmark.tsx.
const paths = `
<path fill="currentColor" d="M685.5,268.7v268.8l94.8,95.7,94.7,95.8h257.5v-169h-187.5l-34.8-34.8-34.7-34.7.2-77.5.3-77.5,128.3-.3,128.2-.2v-167h-257V0h-190v268.7Z"/>
<path fill="#007aff" d="M74.1,75L0,148.9l108,108.1,108,108-106.8,106.8L2.5,578.5l75,75,75,75,180.5-180.6c99.3-99.3,180.5-181.2,180.5-181.9,0-1.4-362.9-365-364.3-365s-34.3,33.3-75.1,74h0Z"/>
<path fill="currentColor" d="M2314.5,368.1v367.2l133.1-.5,133.2-.6,89.3-89.3,89.4-89.4V173.5l-127.7-.2-127.8-.3-.3-86-.2-86h-189v367.1ZM2569.3,418.5l.2,77-33,33-33,33,.2-109.5.3-109.5,18.5-.5c10.2-.3,24.8-.5,32.5-.5h14l.3,77Z"/>
<path fill="currentColor" d="M3381.5,280.8v274.7l89.3,89.3,89.2,89.2h269.5v-168h-187.5l-34.8-34.8-34.7-34.7v-155.5h257v-168h-256.5l-.3-83.5-.2-83.5h-191v274.8Z"/>
<path fill="currentColor" d="M1272.2,256.8l-88.7,88.7v383.5h505l-.2-84.3-.3-84.2-65.2-.3c-35.9,0-65.3-.6-65.3-1s29.5-30.2,65.5-66.2l65.5-65.5V168h-327.5l-88.8,88.8ZM1497.3,352l.3,16.4-60.8,60.8c-33.4,33.4-61.1,60.8-61.5,60.8s-.8-19.2-.8-42.8v-42.7l34.8-34.8,34.8-34.7,26.5.2,26.4.3.3,16.5h0Z"/>
<path fill="currentColor" d="M1751.5,448.5v280.5h191v-394h53.2l34.9,35.2,34.8,35.3v161.8c.1,0,.1,161.7.1,161.7l95.3-.2,95.2-.3.3-191,.2-191-89.2-89.2-89.3-89.3h-326.5v280.5Z"/>
<path fill="currentColor" d="M2818.2,173.7c-.4.3-.7,86.6-.7,191.7v191.1l88.8,88.8,88.7,88.7h135.5v63.5l-34.2,34.2-34.3,34.3h-244.5v169h324.5l89.8-89.8,89.7-89.7-.2-341-.3-341h-190l-.3,196.2-.2,196.3h-53.5l-34.8-34.8-34.7-34.7V173h-94.3c-51.9,0-94.7.3-95,.7Z"/>
<path fill="currentColor" d="M3969.8,262.2l-89.3,89.3v382.5h506v-168h-66c-36.3,0-66-.3-66-.8s29.7-30.4,66-66.7l66-66-.2-129.5-.3-129.5-163.5-.3-163.5-.2-89.2,89.2ZM4194.5,357.7v16.8l-60.7,60.7c-33.5,33.5-61.1,60.8-61.5,60.8s-.8-19.2-.8-42.7v-42.8l34.7-34.7,34.8-34.8h53.5v16.7h0Z"/>
`

export const tenbyteMotion = `
.pixels {opacity:1}
@keyframes logo { 0%,100% {opacity:.18} 28%,94% {opacity:1} }
@keyframes scan { 0%,22%,100% {opacity:0} 3%,11% {opacity:1} }
@keyframes spark { 0%,20%,100% {opacity:.14} 6% {opacity:1} }
`

export function tenbyte(theme: Theme) {
  const transform = 'translate(84 20) scale(.03283)'
  const mark = `<g transform="${transform}" color="${theme === dark ? '#fff' : '#000'}">${paths}</g>`
  const clip = `<clipPath id="mark" transform="${transform}">${paths}</clipPath>`

  // Stagger alternating rows so the scan breaks into pixels inside the exact letter shapes.
  const scan = range(36).map(x => {
    const cells = ['', '']
    for (const y of range(9)) {
      const color = (x + y * 3) % 5 === 0 ? theme.levels[4] : blue
      cells[y % 2] += rect(84 + x * 4, 20 + y * 4, 3.4, 3.4, color, .5)
    }
    return cells.map((row, i) => motion(row, 'scan', x * .027 + i * .12, 4)).join('')
  }).join('\n')

  const sparks = [1, 3, 5, 3, 1].map((height, x) => {
    const column = range(height).map(i => {
      const y = 32 + (i - (height - 1) / 2) * 7
      return rect(28 + x * 7, y, 4, 4, blue, 1) + rect(280 - x * 7, y, 4, 4, blue, 1)
    })
    return motion(column.join(''), 'spark', x * .08, 4)
  }).join('')

  return clip + motion(mark, 'logo', 0, 4)
    + `<g opacity="0" class="pixels"><g clip-path="url(#mark)">${scan}</g>${sparks}</g>`
}
