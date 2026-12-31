import { hash } from 'node:crypto'
import { appendFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

async function request(url: string, method = 'GET') {
  const response = await fetch(url, { method, redirect: 'error', signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`${method} ${url} failed with ${response.status}`)
  return response.text()
}

async function digest(url: string) {
  return hash('sha256', await request(url))
}

export async function changedImages(images: Record<string, string>) {
  const changed: string[] = []
  await Promise.all(Object.entries(images).map(async ([origin, expected]) => {
    // An unavailable or missing previous version also needs a refresh.
    if (await digest(origin).catch(() => null) !== expected) changed.push(origin)
  }))
  return changed
}

export async function refreshCache(images: Record<string, string>, changed: string[] = []) {
  const html = await request('https://github.com/wiesty')
  const proxies = new Map<string, string>()
  for (const [url, encoded] of html.matchAll(/https:\/\/camo\.githubusercontent\.com\/[a-f0-9]+\/([a-f0-9]+)/g)) {
    proxies.set(Buffer.from(encoded, 'hex').toString(), url)
  }

  await Promise.all(Object.entries(images).map(async ([origin, expected]) => {
    const proxy = proxies.get(origin)
    if (!proxy) throw new Error('Missing profile image for ' + origin)
    // A fresh cache in the runner's region says nothing about other regions.
    if (!changed.includes(origin) && await digest(proxy) === expected) return

    // Pages can lag behind the deployment. Never refill Camo with an old build.
    let purged = false
    for (const wait of [0, 3_000, 10_000, 20_000]) {
      if (wait) await delay(wait)
      if (!purged) {
        if (await digest(origin) !== expected) continue
        const result = JSON.parse(await request(proxy, 'PURGE'))
        if (result.status !== 'ok') throw new Error('Camo purge failed for ' + origin)
        purged = true
      }
      if (await digest(proxy) === expected) {
        console.log('Refreshed', origin)
        return
      }
    }
    throw new Error(`${purged ? 'Camo' : 'Pages'} still serves an unexpected image for ${origin}`)
  }))
  console.log('All profile images match the build')
}

if (import.meta.main) {
  const images = JSON.parse(process.env.PROFILE_IMAGES!)
  if (process.argv.includes('--compare')) {
    const changed = await changedImages(images)
    appendFileSync(process.env.GITHUB_OUTPUT!, `changed=${JSON.stringify(changed)}\n`)
  } else {
    await refreshCache(images, JSON.parse(process.env.CHANGED_IMAGES ?? '[]'))
  }
}
