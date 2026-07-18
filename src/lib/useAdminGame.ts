'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { default as Peer, DataConnection } from 'peerjs'

import { pickRoundScenario, type RoundScenario } from './locations'
import { assignRoles } from './roles'
import type { ClientMessage, GameOptions, Role, ServerMessage } from './types'
import { getStoredAdminState, randomId, roomCodeToPeerId, storeAdminState } from './utils'

interface AdminPlayer {
  id: string
  name: string
  conn: DataConnection | null
  role: Role | null
}

interface PersistedAdminState {
  players: { id: string; name: string; role: Role | null }[]
  options: GameOptions
  roundStatus: 'lobby' | 'active' | 'ended'
  scenario: RoundScenario | null
  roundEndsAt: number | null
  rolesRevealed: boolean
}

export interface AdminEvent {
  id: string
  message: string
  at: number
}

export type AdminStatus = 'connecting' | 'ready' | 'error'

/** Feste ID für den Spielleiter, falls er selbst mitspielt. */
export const ADMIN_SELF_ID = 'admin-self'

const defaultOptions: GameOptions = {
  agentCount: 1,
  allAgentsChance: 5,
  roundDurationMinutes: 5,
}

export function useAdminGame(roomCode: string) {
  const peerRef = useRef<Peer | null>(null)
  const [status, setStatus] = useState<AdminStatus>('connecting')
  const [error, setError] = useState<string | null>(null)

  // Beim Mount ggf. persistierten Zustand derselben Runde wiederherstellen
  // (z.B. wenn der Spielleiter-Tab neu geladen/erneut geöffnet wurde).
  const persisted = useRef(getStoredAdminState<PersistedAdminState>(roomCode)).current

  const [roundStatus, setRoundStatus] = useState<'lobby' | 'active' | 'ended'>(
    persisted?.roundStatus ?? 'lobby',
  )
  const [rolesRevealed, setRolesRevealed] = useState(persisted?.rolesRevealed ?? false)
  const [players, setPlayers] = useState<AdminPlayer[]>(
    () =>
      persisted?.players.map((p) => ({ ...p, conn: null })) ?? [
        // Standardmäßig spielt der Spielleiter selbst mit. "(du)" wird nur lokal
        // im Admin-UI angezeigt, nicht als tatsächlicher, an andere Spieler
        // gesendeter Name.
        { id: ADMIN_SELF_ID, name: 'Spielleiter', conn: null, role: null },
      ],
  )
  const [options, setOptionsState] = useState<GameOptions>({
    ...defaultOptions,
    ...persisted?.options,
  })
  const [scenario, setScenario] = useState<RoundScenario | null>(persisted?.scenario ?? null)
  const [roundEndsAt, setRoundEndsAt] = useState<number | null>(persisted?.roundEndsAt ?? null)
  const [events, setEvents] = useState<AdminEvent[]>([])

  const pushEvent = useCallback((message: string) => {
    setEvents((prev) => [{ id: randomId(), message, at: Date.now() }, ...prev].slice(0, 5))
  }, [])

  const dismissEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const playersRef = useRef(players)
  const roundStatusRef = useRef(roundStatus)
  const optionsRef = useRef(options)
  const scenarioRef = useRef(scenario)
  const roundEndsAtRef = useRef(roundEndsAt)
  const rolesRevealedRef = useRef(rolesRevealed)
  playersRef.current = players
  roundStatusRef.current = roundStatus
  optionsRef.current = options
  scenarioRef.current = scenario
  roundEndsAtRef.current = roundEndsAt
  rolesRevealedRef.current = rolesRevealed

  const broadcast = useCallback(() => {
    const publicPlayers = playersRef.current.map((p) => ({
      id: p.id,
      name: p.name,
      connected: !!p.conn,
    }))
    const revealedRoles = rolesRevealedRef.current
      ? playersRef.current
          .filter((p): p is typeof p & { role: Role } => p.role !== null)
          .map((p) => ({ id: p.id, name: p.name, role: p.role }))
      : null
    for (const p of playersRef.current) {
      if (p.conn?.open) {
        const isAgent = p.role === 'agent'
        const msg: ServerMessage = {
          type: 'state',
          state: {
            status: roundStatusRef.current,
            players: publicPlayers,
            options: optionsRef.current,
            roundEndsAt: roundEndsAtRef.current,
            revealedRoles,
          },
          yourRole: p.role,
          // Nach dem Aufdecken der Rollen sehen auch Agenten den echten Ort.
          location:
            !isAgent || rolesRevealedRef.current ? (scenarioRef.current?.location.name ?? null) : null,
          // Alle Spieler (auch Nicht-Agenten) bekommen die 20 möglichen Orte der
          // Runde angezeigt, um selbst mitzutracken/mitzuraten.
          possibleLocations: scenarioRef.current?.possibleLocations ?? null,
        }
        p.conn.send(msg)
      }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let peer: Peer | null = null

    void (async () => {
      const { default: PeerCtor } = await import('peerjs')
      if (cancelled) return

      peer = new PeerCtor(roomCodeToPeerId(roomCode))
      peerRef.current = peer

      peer.on('open', () => {
        if (!cancelled) setStatus('ready')
      })

      peer.on('error', (err) => {
        console.error(err)
        if (cancelled) return
        setStatus('error')
        setError(
          (err as { type?: string })?.type === 'unavailable-id'
            ? 'Dieser Raum-Code ist bereits belegt. Bitte einen anderen wählen.'
            : 'Verbindung fehlgeschlagen. Läuft eine Internetverbindung für das Signaling?',
        )
      })

      peer.on('connection', (conn) => {
        conn.on('data', (data) => {
          const msg = data as ClientMessage
          if (msg.type === 'hello') {
            // pushEvent NICHT innerhalb des setPlayers-Updaters aufrufen: In
            // React Strict Mode wird der Updater zweimal aufgerufen, was sonst
            // zu doppelten Verbindungsmeldungen führt.
            const existing = playersRef.current.find((p) => p.id === conn.peer)
            pushEvent(existing ? `${msg.name} ist wieder verbunden.` : `${msg.name} ist dem Raum beigetreten.`)
            setPlayers((prev) => {
              if (prev.some((p) => p.id === conn.peer)) {
                return prev.map((p) => (p.id === conn.peer ? { ...p, conn, name: msg.name } : p))
              }
              return [...prev, { id: conn.peer, name: msg.name, conn, role: null }]
            })
            setTimeout(broadcast, 0)
          }
        })

        conn.on('close', () => {
          // Spieler nur als getrennt markieren, nicht entfernen – so kann er mit
          // derselben Peer-ID (persistiert im Browser) samt Rolle reconnecten.
          const player = playersRef.current.find((p) => p.id === conn.peer)
          if (player) pushEvent(`${player.name} hat die Verbindung verloren.`)
          setPlayers((prev) => prev.map((p) => (p.id === conn.peer ? { ...p, conn: null } : p)))
        })
      })
    })()

    return () => {
      cancelled = true
      peer?.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode])

  useEffect(() => {
    broadcast()
  }, [players, roundStatus, options, scenario, roundEndsAt, rolesRevealed, broadcast])

  // Zustand bei jeder relevanten Änderung persistieren, damit ein neu
  // geöffneter Admin-Tab die laufende Runde wiederherstellen kann.
  useEffect(() => {
    storeAdminState<PersistedAdminState>(roomCode, {
      players: players.map((p) => ({ id: p.id, name: p.name, role: p.role })),
      options,
      roundStatus,
      scenario,
      roundEndsAt,
      rolesRevealed,
    })
  }, [roomCode, players, options, roundStatus, scenario, roundEndsAt, rolesRevealed])

  const toggleSelfPlaying = useCallback(() => {
    setPlayers((prev) => {
      const exists = prev.some((p) => p.id === ADMIN_SELF_ID)
      if (exists) return prev.filter((p) => p.id !== ADMIN_SELF_ID)
      return [...prev, { id: ADMIN_SELF_ID, name: 'Spielleiter', conn: null, role: null }]
    })
  }, [])

  const setSelfName = useCallback((name: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === ADMIN_SELF_ID ? { ...p, name: name.trim() || 'Spielleiter' } : p)),
    )
  }, [])

  const removePlayer = useCallback((id: string) => {
    setPlayers((prev) => {
      const player = prev.find((p) => p.id === id)
      if (player?.conn) {
        const msg: ServerMessage = { type: 'kicked' }
        try {
          player.conn.send(msg)
        } catch {
          // Verbindung evtl. schon getrennt – ignorieren.
        }
        player.conn.close()
      }
      return prev.filter((p) => p.id !== id)
    })
  }, [])

  const startRound = useCallback(() => {
    const nextScenario = pickRoundScenario()
    setScenario(nextScenario)
    setPlayers((prev) => {
      const roles = assignRoles(
        prev.map((p) => p.id),
        optionsRef.current,
        nextScenario.location.roles,
      )
      return prev.map((p) => ({ ...p, role: roles[p.id] ?? 'undercover' }))
    })
    setRoundStatus('active')
    setRoundEndsAt(
      optionsRef.current.roundDurationMinutes > 0
        ? Date.now() + optionsRef.current.roundDurationMinutes * 60_000
        : null,
    )
    setRolesRevealed(false)
  }, [])

  const revealRoles = useCallback(() => {
    setRolesRevealed(true)
    setRoundStatus('ended')
    setRoundEndsAt(null)
  }, [])

  const stopRound = useCallback(() => {
    setPlayers((prev) => prev.map((p) => ({ ...p, role: null })))
    setScenario(null)
    setRoundEndsAt(null)
    setRolesRevealed(false)
    setRoundStatus('lobby')
  }, [])

  const setOptions = useCallback((next: Partial<GameOptions>) => {
    setOptionsState((prev) => ({ ...prev, ...next }))
  }, [])

  return {
    status,
    error,
    roundStatus,
    players: players.map((p) => ({ id: p.id, name: p.name, connected: !!p.conn, role: p.role })),
    options,
    setOptions,
    location: scenario?.location.name ?? null,
    possibleLocations: scenario?.possibleLocations ?? null,
    roundEndsAt,
    events,
    dismissEvent,
    selfPlaying: players.some((p) => p.id === ADMIN_SELF_ID),
    toggleSelfPlaying,
    setSelfName,
    removePlayer,
    startRound,
    revealRoles,
    stopRound,
  }
}
