export const DEFAULT_PAIRING_IDS = ['tomato', 'karampodi'] as const

export function knownPairingIds(
  ids: readonly string[],
  accompanimentIds: readonly string[]
): string[] {
  return ids.filter((id) => accompanimentIds.includes(id))
}

/**
 * A cleared selection is a real choice and survives a reload. Only a missing
 * value, or stored ids that no longer exist, falls back to the house defaults.
 */
export function resolveSelectedPairings(
  stored: readonly string[] | null | undefined,
  accompanimentIds: readonly string[]
): string[] {
  if (!Array.isArray(stored)) return [...DEFAULT_PAIRING_IDS]
  const known = knownPairingIds(stored, accompanimentIds)
  return stored.length > 0 && known.length === 0 ? [...DEFAULT_PAIRING_IDS] : known
}
