import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, languages, streaks } from './activity.ts'

const days = (...counts: number[]) => counts.map((count, i) => ({
  date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10), count, level: count ? 1 : 0,
}))

test('an unfinished day keeps yesterday’s streak without extending it', () => {
  assert.deepEqual(streaks(days(0, 3, 5, 1, 0, 2, 1, 0)), {
    current: 2, longest: { start: 1, length: 3 },
  })
  assert.equal(streaks(days(2, 1, 0, 0)).current, 0)
  assert.equal(streaks(days(2, 1, 3)).current, 3)
})

test('the language grid uses exactly 100 squares, including smaller languages', () => {
  const result = languages({ TypeScript: 67, CSS: 34, Go: 11, HTML: 7, Python: 5, JavaScript: 91 })
  assert.equal(result.reduce((sum, item) => sum + item.percent, 0), 100)
  assert.equal(result[0].name, 'JavaScript')
  assert.deepEqual(result.at(-1), { name: 'Other', percent: 6 })
})

test('calendar accepts a complete grid when the headline differs and rejects missing dates', () => {
  const all = days(1, ...Array(365).fill(0))
  const header = `<h2 id="js-contribution-activity-description">2 contributions</h2>
    <div data-from="2026-01-01 00:00:00 UTC" data-to="2027-01-01 23:59:59 UTC">`
  const cells = all.map(({ date, level }, i) =>
    `<td data-date="${date}" id="contribution-day-${i}" data-level="${level}"></td>`)
  const tips = all.map(({ count }, i) =>
    `<tool-tip for="contribution-day-${i}">${count ? '1 contribution' : 'No contributions'} on January</tool-tip>`)
  const html = header + cells.toReversed().join('') + tips.join('') + '</div>'
  assert.deepEqual(calendar(html), all)
  assert.throws(() => calendar(html.replace(cells[0], '')), /declared range/)
  assert.throws(() => calendar(html.replace(cells.at(-1)!, '')), /declared range/)
  assert.throws(() => calendar(html.replace('2026-01-02', '2026-01-03')), /not consecutive/)
  assert.throws(() => calendar(html.replace(tips[0], '')), /Missing/)
})
