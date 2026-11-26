// File storage behind one small interface: put / read / remove, per bucket.
//   private: ID documents (CIN, passport). Served ONLY by GET /api/admin/files/:id.
//   public:  project logos. Served by GET /api/logos/:key.
// Driver `local` writes under server/storage/<bucket>/ (outside any static folder, gitignored).
// On Railway mount a Volume on that folder, or files are lost on every redeploy.
// ponytail: local driver only; add an s3/cloudinary driver here (same 3 functions) when the app runs on several machines.
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const ROOT = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../storage')
const BUCKETS = ['private', 'public']
const KEY = /^[a-f0-9]{32}\.(jpg|png|webp|pdf)$/ // random names only: no path traversal possible

function where(bucket, key) {
  if (!BUCKETS.includes(bucket) || !KEY.test(key)) throw Object.assign(new Error('Bad storage key'), { code: 'BAD_KEY' })
  return path.join(ROOT, bucket, key)
}

export const storage = {
  async put(bucket, buffer, ext) {
    const key = `${crypto.randomBytes(16).toString('hex')}.${ext}`
    const file = where(bucket, key)
    await fs.mkdir(path.dirname(file), { recursive: true })
    await fs.writeFile(file, buffer, { flag: 'wx' })
    return key
  },
  read: (bucket, key) => fs.readFile(where(bucket, key)),
  async remove(bucket, key) {
    await fs.rm(where(bucket, key), { force: true })
  },
}

export const CONTENT_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' }
