// RNE (Registre National des Entreprises) rules.
// The identifiant unique = 7 digits + 1 control letter (never I, O or U), e.g. 0000120H.
// It is also the first 8 characters of the matricule fiscal.

export const RNE_PATTERN = /^\d{7}[A-HJ-NP-TV-Z]$/

export const normalizeRne = (v) => String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '')
export const isValidRne = (v) => RNE_PATTERN.test(v || '')

/** Empty matricule is allowed; when given, its first 8 characters must equal the RNE. */
export const matriculeMatches = (matricule, rne) => !matricule || normalizeRne(matricule).slice(0, 8) === rne

/**
 * Official lookup. There is no public RNE API today: the admin checks on https://www.registre-entreprises.tn/rne-public/#/
 * and sets the status by hand in the Verification Room. When an API exists, only this function changes.
 */
// TODO RNE: real verification against the Registre National des Entreprises API is coming soon
export async function lookup() {
  return { status: 'unavailable' }
}
