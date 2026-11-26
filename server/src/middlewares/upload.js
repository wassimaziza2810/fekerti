// multer for ID documents: in memory (the controller checks the real type, strips metadata, then stores privately).
import multer from 'multer'
import { ApiError } from './index.js'

const parse = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 3, fields: 10, fieldSize: 2000 } }).fields([
  { name: 'cinFront', maxCount: 1 },
  { name: 'cinBack', maxCount: 1 },
  { name: 'passport', maxCount: 1 },
])

export function identityUpload(req, res, next) {
  parse(req, res, (err) => {
    if (!err) return next()
    if (err.code === 'LIMIT_FILE_SIZE') return next(new ApiError(413, 'FILE_TOO_LARGE', { [err.field]: 'fileSize' }))
    next(new ApiError(400, 'VALIDATION_ERROR', err.field ? { [err.field]: 'file' } : undefined))
  })
}
