'use client'

import { useEffect, useState } from 'react'
import type { default as Peer, DataConnection } from 'peerjs'

import type { ClientMessage, PublicState, Role, ServerMessage } from './types'
import { getOrCreatePlayerPeerId, roomCodeToPeerId } from './utils'

export type JoinStatus = 'connecting' | 'reconnecting' | 'connected' | 'kicked' | 'error'

const RECONNECT_DELAY_MS = 2000

export function useJoinGame(roomCode: string, name: string) {
  const [status, setStatus] = useState<JoinStatus>('connecting')
  const [error, setError] = useState<string | null>(null)
  const [publicState, setPublicState] = useState<PublicState | null>(null)
  const [yourRole, setYourRole] = useState<Role | null>(null)
  const [location, setLocation] = useState<string | null>(null)
  const [possibleLocations, setPossibleLocations] = useState<string[] | null>(null)

  useEffect(() => {
    let cancelled = false
    let peer: Peer | null = null
    let conn: DataConnection | null = null
    let retryTimeout: ReturnType<typeof setTimeout> | null = null
    let hasConnectedBefore = false

    const scheduleRetry = () => {
      if (cancelled) return
      setStatus((prev) => (prev === 'kicked' ? prev : 'reconnecting'))
      if (retryTimeout) clearTimeout(retryTimeout)
      retryTimeout = setTimeout(connectToAdmin, RECONNECT_DELAY_MS)
    }

    const connectToAdmin = () => {
      if (cancelled || !peer) return
      conn = peer.connect(roomCodeToPeerId(roomCode), { reliable: true })

      conn.on('open', () => {
        if (cancelled || !conn) return
        hasConnectedBefore = true
        setStatus('connected')
        const hello: ClientMessage = { type: 'hello', name }
        conn.send(hello)
      })

      conn.on('data', (data) => {
        const msg = data as ServerMessage
        if (msg.type === 'state') {
          setPublicState(msg.state)
          setYourRole(msg.yourRole)
          setLocation(msg.location)
          setPossibleLocations(msg.possibleLocations)
        } else if (msg.type === 'kicked') {
          setStatus('kicked')
        }
      })

      // Verbindung zum Spielleiter verloren (z.B. weil dessen Tab neu lädt):
      // statt hart abzubrechen, automatisch weiter versuchen – sobald der
      // Spielleiter wieder online ist, reconnected der Client von selbst.
      conn.on('close', scheduleRetry)
      conn.on('error', scheduleRetry)
    }

    void (async () => {
      const { default: PeerCtor } = await import('peerjs')
      if (cancelled) return

      // Stabile, pro Gerät persistierte Peer-ID: erlaubt Reconnect nach einem
      // Seiten-Reload unter derselben Identität (inkl. bereits zugewiesener Rolle).
      peer = new PeerCtor(getOrCreatePlayerPeerId())

      peer.on('open', () => {
        if (cancelled || !peer) return
        connectToAdmin()
      })

      peer.on('error', (err) => {
        if (cancelled) return
        const type = (err as { type?: string })?.type
        if (type === 'peer-unavailable') {
          // Spielleiter (noch) nicht online – automatisch weiter versuchen,
          // statt einen Sackgassen-Fehler anzuzeigen.
          scheduleRetry()
          return
        }
        if (type === 'unavailable-id') {
          setStatus('error')
          setError('Dieses Gerät ist schon in einem anderen Tab verbunden. Bitte den anderen Tab schließen.')
          return
        }
        if (hasConnectedBefore) {
          scheduleRetry()
          return
        }
        setStatus('error')
        setError('Verbindung fehlgeschlagen.')
      })
    })()

    return () => {
      cancelled = true
      if (retryTimeout) clearTimeout(retryTimeout)
      conn?.close()
      peer?.destroy()
    }
  }, [roomCode, name])

  return { status, error, publicState, yourRole, location, possibleLocations }
}
