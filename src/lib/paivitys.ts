const HUOMISEN_HINNAT_MINUUTTI = 14 * 60 + 15 // klo 14.15
const UUDELLEEN_MS = 15 * 60 * 1000

// Pitääkö huomisen hintoja yrittää hakea nyt?
// Ensimmäinen yritys tehdään heti. Sen jälkeen klo 14.15 alkaen 15 minuutin välein.
export function huomennaHaettava(
  minuuttiaPaivassa: number,
  viimeYritysMs: number | null, // null = tälle päivälle ei ole vielä yritetty
  nytMs: number,
): boolean {
  if (viimeYritysMs === null) return true
  if (minuuttiaPaivassa < HUOMISEN_HINNAT_MINUUTTI) return false
  return nytMs - viimeYritysMs >= UUDELLEEN_MS
}
