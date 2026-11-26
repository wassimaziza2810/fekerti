// Upload checks that don't trust the browser: real type from the first bytes, and image metadata removed.

/** Real file type from its magic bytes (not the name or the declared MIME type). */
export function sniff(buf) {
  if (!buf || buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf'
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  return null
}

/** JPEG: drop APP1..APP15 (EXIF, XMP, GPS...) and comment segments; keep everything the image needs. */
function stripJpeg(buf) {
  const out = [buf.subarray(0, 2)]
  let i = 2
  while (i + 4 <= buf.length && buf[i] === 0xff) {
    const marker = buf[i + 1]
    if (marker === 0xda) break // start of scan: the rest is image data
    const len = buf.readUInt16BE(i + 2)
    const isMeta = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe
    if (!isMeta) out.push(buf.subarray(i, i + 2 + len))
    i += 2 + len
  }
  out.push(buf.subarray(i))
  return Buffer.concat(out)
}

/** PNG: drop eXIf and text chunks (whole chunks, so CRCs stay valid). */
function stripPng(buf) {
  const out = [buf.subarray(0, 8)]
  let i = 8
  while (i + 12 <= buf.length) {
    const len = buf.readUInt32BE(i)
    const type = buf.subarray(i + 4, i + 8).toString('latin1')
    const end = i + 12 + len
    if (!['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'].includes(type)) out.push(buf.subarray(i, end))
    i = end
  }
  return Buffer.concat(out)
}

// ponytail: WebP/PDF metadata is kept as is; add a re-encode step (e.g. sharp) if that matters later.
export function stripMetadata(buf, ext) {
  try {
    if (ext === 'jpg') return stripJpeg(buf)
    if (ext === 'png') return stripPng(buf)
  } catch {
    /* malformed segments: keep the original bytes rather than fail the upload */
  }
  return buf
}

/** "data:image/png;base64,..." -> { buffer, ext } when it really is a PNG/JPEG/WebP under maxBytes. */
export function imageFromDataUrl(dataUrl, maxBytes = 512 * 1024) {
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '')
  if (!m) return null
  const buffer = Buffer.from(m[2], 'base64')
  const ext = sniff(buffer)
  if (!['png', 'jpg', 'webp'].includes(ext) || buffer.length > maxBytes) return null
  return { buffer: stripMetadata(buffer, ext), ext }
}
