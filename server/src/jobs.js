// Daily jobs, run inside the API process: once at boot, then every 24 h.
// ponytail: setInterval in one process; move to Railway Cron or a worker if the API runs on several instances.
import { Op } from 'sequelize'
import { IdentityDocument } from './models/index.js'
import { storage } from './services/storage.js'
import { audit } from './services/record.js'

/** ID files are deleted after purgeAfter (decision + ID_RETENTION_DAYS); the review result stays. */
export async function purgeIdentityFiles(now = new Date()) {
  const docs = await IdentityDocument.findAll({ where: { purgeAfter: { [Op.lte]: now }, files: { [Op.ne]: null } } })
  for (const doc of docs) {
    for (const key of Object.values(doc.files || {})) await storage.remove('private', key)
    await doc.update({ files: null })
    await audit(null, 'identity.files_purged', 'identity_document', doc.id)
  }
  return docs.length
}

const JOBS = [purgeIdentityFiles]

export function startJobs() {
  const run = () => JOBS.forEach((job) => job().catch((err) => console.error(`job ${job.name}:`, err.message)))
  run()
  setInterval(run, 24 * 60 * 60 * 1000).unref()
}
