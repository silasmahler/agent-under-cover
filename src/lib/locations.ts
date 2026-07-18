import locationsData from './locations.json'

import { shuffle } from './roles'

export interface GameLocation {
  name: string
  roles: string[]
}

/**
 * 30 Orte mit je 20 thematisch passenden Rollen (siehe locations.json).
 */
export const LOCATIONS: GameLocation[] = locationsData

/** Anzahl der Orte, die pro Runde als "mögliche Szenarien" ausgewählt werden. */
export const SCENARIOS_PER_ROUND = 20

export interface RoundScenario {
  /** Die 20 für diese Runde ausgelosten möglichen Orte (Namen), inkl. des echten Orts. */
  possibleLocations: string[]
  /** Der tatsächliche Ort dieser Runde. */
  location: GameLocation
}

/**
 * Lost 20 der 30 Orte als Szenario-Pool für die Runde aus und wählt daraus
 * den tatsächlichen Ort. Agenten bekommen später die komplette Liste der 20
 * möglichen Orte angezeigt (aber nicht, welcher davon der echte ist).
 */
export function pickRoundScenario(): RoundScenario {
  const pool = shuffle(LOCATIONS).slice(0, Math.min(SCENARIOS_PER_ROUND, LOCATIONS.length))
  const location = pool[Math.floor(Math.random() * pool.length)]
  return {
    possibleLocations: pool.map((l) => l.name).sort((a, b) => a.localeCompare(b, 'de')),
    location,
  }
}
