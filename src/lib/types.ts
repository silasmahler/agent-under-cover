export type Role = 'agent' | 'undercover' | string

export type GameStatus = 'lobby' | 'active' | 'ended'

export interface GameOptions {
  /** Anzahl der Agenten pro Runde (1-n). */
  agentCount: number
  /** Prozent-Chance (0-100), dass eine Runde als Sonderrunde "alle sind Agenten" gestartet wird. */
  allAgentsChance: number
  /** Rundenzeit in Minuten. 0 = kein Timer. */
  roundDurationMinutes: number
}

export interface PublicPlayer {
  id: string
  name: string
  connected: boolean
}

export interface RevealedPlayerRole {
  id: string
  name: string
  role: Role
}

export interface PublicState {
  status: GameStatus
  players: PublicPlayer[]
  options: GameOptions
  /** Timestamp (ms), zu dem die aktuelle Runde endet – für alle Spieler sichtbar, kein Geheimnis. */
  roundEndsAt: number | null
  /** Nur gesetzt, nachdem der Spielleiter "Rollen aufdecken" geklickt hat. */
  revealedRoles: RevealedPlayerRole[] | null
}

export type ServerMessage =
  | {
      type: 'state'
      state: PublicState
      yourRole: Role | null
      /** Nur für Nicht-Agenten gesetzt: der tatsächliche Ort der Runde. */
      location: string | null
      /** Nur für Agenten gesetzt: die 20 möglichen Orte dieser Runde (ohne Kennzeichnung, welcher echt ist). */
      possibleLocations: string[] | null
    }
  | { type: 'kicked' }

export type ClientMessage = { type: 'hello'; name: string }
