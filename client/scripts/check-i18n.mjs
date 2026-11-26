// i18n check: every static t('key') used in src/ must exist in fr, en and ar. Run: node scripts/check-i18n.mjs
// (Dynamic keys built with template strings are not checked.)
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve('src')
const LOCALES = path.join(SRC, 'i18n', 'locales')
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.(jsx?|tsx?)$/.test(e.name) ? [path.join(dir, e.name)] : []))

const used = new Map()
for (const f of files(SRC).filter((x) => !x.includes(`${path.sep}i18n${path.sep}`))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bt\(\s*['"]([A-Za-z0-9_.-]+)['"]/g)) used.set(m[1], path.relative(SRC, f))
}

const dict = (lng) => {
  const out = {}
  for (const f of fs.readdirSync(path.join(LOCALES, lng))) {
    const data = JSON.parse(fs.readFileSync(path.join(LOCALES, lng, f), 'utf8'))
    if (f === 'core.json') Object.assign(out, data)
    else out[f.replace('.json', '')] = data
  }
  return out
}
const has = (obj, key) => {
  const v = key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj)
  if (v !== undefined) return true
  // i18next plurals: key_one / key_other
  const parent = key.split('.').slice(0, -1).reduce((o, k) => o?.[k], obj)
  const last = key.split('.').pop()
  return Boolean(parent && (parent[`${last}_one`] !== undefined || parent[`${last}_other`] !== undefined))
}

let missing = 0
for (const lng of ['fr', 'en', 'ar']) {
  const d = dict(lng)
  for (const [key, file] of used) {
    if (!has(d, key)) {
      missing += 1
      console.log(`${lng}  ${key}  (${file})`)
    }
  }
}
console.log(missing ? `\n${missing} missing translations` : `all ${used.size} static keys present in fr, en, ar`)
process.exitCode = missing ? 1 : 0
