// v3 phase 6: paid plans last 30 days per verified Flouci payment (no auto-renewal yet).
module.exports = {
  up: (qi, S) => qi.addColumn('users', 'planExpiresAt', { type: S.DATE }),
  down: (qi) => qi.removeColumn('users', 'planExpiresAt'),
}
