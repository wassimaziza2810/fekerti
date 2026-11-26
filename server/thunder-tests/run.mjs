// Runs the Thunder Client collection from the terminal (status-code tests + env variables), so the API proof is repeatable:
//   npm run seed && node thunder-tests/run.mjs [filter]      (filter: e.g. "v3")
import fs from 'node:fs'

const col = JSON.parse(fs.readFileSync(new URL('./collections/tc_col_fekrti.json', import.meta.url)))
const env = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('./environments/tc_env_local.json', import.meta.url))).data.map((d) => [d.name, d.value]))
// {{#email}} mirrors Thunder's random system variable; {{name}} reads the environment.
const fill = (s) => String(s).replace(/\{\{#email\}\}/g, () => `thunder.${Date.now()}${Math.floor(Math.random() * 1e4)}@example.tn`).replace(/\{\{(\w+)\}\}/g, (_, k) => env[k] ?? '')
const filter = process.argv[2] || ''
let failed = 0
for (const r of [...col.requests].sort((a, b) => a.sortNum - b.sortNum).filter((x) => x.name.includes(filter))) {
  const res = await fetch(fill(r.url), {
    method: r.method,
    headers: {
      'content-type': 'application/json',
      ...(r.auth?.type === 'bearer' && { Authorization: `Bearer ${fill(r.auth.bearer)}` }),
      ...Object.fromEntries((r.headers || []).map((h) => [h.name, fill(h.value)])),
    },
    body: r.body?.raw ? fill(r.body.raw) : undefined,
  })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    /* not JSON */
  }
  const problems = []
  for (const t of r.tests || []) {
    if (t.type === 'res-code' && String(res.status) !== t.value) problems.push(`status ${res.status} != ${t.value}`)
    if (t.type === 'set-env-var' && json) env[t.value.replace(/[{}]/g, '')] = t.custom.replace(/^json\./, '').split('.').reduce((o, k) => o?.[k], json)
  }
  if (problems.length) failed += 1
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${r.method.padEnd(6)} ${r.name}${problems.length ? `  -> ${problems.join(', ')} ${text.slice(0, 120)}` : ''}`)
}
console.log(failed ? `\n${failed} failed` : '\nall passed')
process.exitCode = failed ? 1 : 0
