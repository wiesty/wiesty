export type Day = { date: string; count: number; level: number }

// Read the signed-out calendar, so the generated SVG only shows public information.
export function calendar(html: string): Day[] {
  const tips = new Map(Array.from(
    html.matchAll(/<tool-tip [^>]*for="(contribution-day-[^"]+)"[^>]*>(No|[\d,]+) contributions? on /g),
    ([, id, count]) => [id, count === 'No' ? 0 : Number(count.replaceAll(',', ''))],
  ))
  const days = Array.from(
    html.matchAll(/data-date="([\d-]+)" id="(contribution-day-[^"]+)" data-level="([0-4])"/g),
    ([, date, id, level]) => {
      const count = tips.get(id)
      if (count === undefined) throw new Error('Missing contribution count for ' + date)
      return { date, count, level: Number(level) }
    },
  ).sort((a, b) => a.date.localeCompare(b.date))
  if (days.length < 365) {
    throw new Error(`Incomplete GitHub calendar: received ${days.length} days`)
  }
  for (let i = 1; i < days.length; i++) {
    if (Date.parse(days[i].date) - Date.parse(days[i - 1].date) !== 86_400_000) {
      throw new Error(`Incomplete GitHub calendar: dates are not consecutive at ${days[i].date}`)
    }
  }
  // GitHub's headline can differ from the sum of a complete calendar grid.
  // Validate the actual grid against its declared bounds and use its daily counts.
  const first = html.match(/data-from="([\d-]+) /)?.[1]
  const last = html.match(/data-to="([\d-]+) /)?.[1]
  if (days[0].date !== first || days.at(-1)!.date !== last) {
    throw new Error('Incomplete GitHub calendar: dates do not cover the declared range')
  }
  return days
}

export function streaks(days: Day[]) {
  let start = 0
  let longest = { start: 0, length: 0 }
  let current = 0
  days.forEach(({ count }, i) => {
    if (!count) {
      // The final day is still in progress.
      if (i !== days.length - 1) current = 0
      start = i + 1
      return
    }
    current = i - start + 1
    if (current > longest.length) longest = { start, length: current }
  })
  return { current, longest }
}

export function languages(bytes: Record<string, number>) {
  const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1])
  const total = sorted.reduce((sum, [, size]) => sum + size, 0)
  const top = sorted.slice(0, 4)
  if (sorted.length > 4) top.push(['Other', sorted.slice(4).reduce((sum, [, size]) => sum + size, 0)])
  let sum = 0
  return top.map(([name, size]) => {
    const start = Math.round(sum * 100 / total)
    sum += size
    return { name, percent: Math.round(sum * 100 / total) - start }
  })
}
