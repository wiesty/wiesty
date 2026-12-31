import assert from 'node:assert/strict'
import { hash } from 'node:crypto'
import test from 'node:test'
import { refreshCache } from './cache.ts'

test('only stale profile images are purged, after checking Pages and before verifying Camo', async t => {
  const base = 'https://wiesty.github.io/wiesty/dark/'
  const stale = base + 'streak.svg'
  const current = base + 'stats.svg'
  const proxy = (url: string) => 'https://camo.githubusercontent.com/abc/' + Buffer.from(url).toString('hex')
  const calls: string[] = []
  let purged = false
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (url === 'https://github.com/wiesty') return new Response(`${proxy(stale)} ${proxy(current)}`)
    calls.push(init.method + ' ' + url)
    if (url === proxy(stale) && init.method === 'PURGE') {
      purged = true
      return Response.json({ status: 'ok' })
    }
    return new Response(url === proxy(stale) && !purged ? 'old' : 'new')
  })
  const expected = hash('sha256', 'new')
  await refreshCache({ [stale]: expected, [current]: expected })
  assert.deepEqual(calls, [
    'GET ' + proxy(stale), 'GET ' + proxy(current), 'GET ' + stale,
    'PURGE ' + proxy(stale), 'GET ' + proxy(stale),
  ])
})
