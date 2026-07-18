import type { GameOptions, Role } from './types'

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Weist jedem Spieler eine Rolle zu:
 * 1. Mit `allAgentsChance` Prozent Wahrscheinlichkeit sind ALLE Spieler Agenten (Sonderrunde).
 * 2. Sonst: die ersten `agentCount` Spieler werden Agenten.
 * 3. Alle übrigen Spieler bekommen eine zufällige Rolle vom aktuellen Ort (z.B. "Totengräber").
 */
export function assignRoles(
  playerIds: string[],
  options: GameOptions,
  locationRoles: string[],
): Record<string, Role> {
  const roles: Record<string, Role> = {}
  const shuffled = shuffle(playerIds)

  if (options.allAgentsChance > 0 && Math.random() < options.allAgentsChance / 100) {
    for (const id of shuffled) roles[id] = 'agent'
    return roles
  }

  const remaining = [...shuffled]

  const agentCount = Math.min(Math.max(options.agentCount, 0), remaining.length)
  for (let i = 0; i < agentCount; i++) {
    const id = remaining.shift()!
    roles[id] = 'agent'
  }

  const shuffledLocationRoles = shuffle(locationRoles)
  remaining.forEach((id, i) => {
    roles[id] = shuffledLocationRoles[i % shuffledLocationRoles.length] ?? 'undercover'
  })

  return roles
}
