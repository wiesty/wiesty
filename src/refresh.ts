import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { calendar, languages } from './activity.ts'

function github(path: string, ...args: string[]) {
  return JSON.parse(execFileSync('gh', ['api', path, ...args], { encoding: 'utf8' }))
}

const query = `{
  user(login:"wiesty") {
    repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC) {
      totalCount
      nodes {
        isFork
        stargazerCount
        languages(first:100) { edges { size node { name } } }
      }
    }
  }
  prs: search(type:ISSUE, query:"author:wiesty is:public is:pr") { issueCount }
  issues: search(type:ISSUE, query:"author:wiesty is:public is:issue") { issueCount }
}`
const { user, prs, issues } = github('graphql', '-f', 'query=' + query).data
const repos = user.repositories
if (repos.totalCount !== repos.nodes.length) throw new Error('Missing public repositories')
const bytes: Record<string, number> = {}
let stars = 0
for (const repo of repos.nodes) {
  if (repo.isFork) continue
  stars += repo.stargazerCount
  for (const { node, size } of repo.languages.edges) {
    bytes[node.name] = (bytes[node.name] ?? 0) + size
  }
}
const commits = github('search/commits?q=author:wiesty+is:public&per_page=1')
if (commits.incomplete_results) throw new Error('Incomplete commit search')
const response = await fetch('https://github.com/users/wiesty/contributions', {
  headers: { 'Accept-Language': 'en' },
})
if (!response.ok) throw new Error('Calendar request failed ' + response.status)
const days = calendar(await response.text())
const snapshot = {
  stats: { commits: commits.total_count, PRs: prs.issueCount, issues: issues.issueCount, stars, repos: repos.totalCount },
  languages: languages(bytes),
  days,
}
writeFileSync('src/snapshot.json', JSON.stringify(snapshot) + '\n')
