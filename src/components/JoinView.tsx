'use client'

import { useState } from 'react'
import { Radio } from 'lucide-react'
import { useJoinGame } from '@/lib/useJoinGame'
import { getOrCreatePlayerPeerId } from '@/lib/utils'
import { Mission, Results, RoundTimer } from './GameTrackers'

export function JoinView({
  roomCode,
  name,
  onExit,
  onChangeRoom,
}: {
  roomCode: string
  name: string
  onExit: () => void
  onChangeRoom: () => void
}) {
  const { status, error, publicState, yourRole, location, possibleLocations } = useJoinGame(
    roomCode,
    name,
  )
  const [myId] = useState(() => getOrCreatePlayerPeerId())
  return (
    <main className="game stack">
      <div className="eyebrow">
        <Radio /> Raum {roomCode} · {name}
      </div>
      {status !== 'connected' || !publicState ? (
        <section className="panel stack" role="status">
          {status === 'error' ? (
            <p className="warn">{error ?? 'Verbindung fehlgeschlagen.'}</p>
          ) : status === 'kicked' ? (
            <p>Du wurdest vom Spielleiter entfernt.</p>
          ) : status === 'reconnecting' ? (
            <p>Verbindung unterbrochen. Wir verbinden dich automatisch neu…</p>
          ) : (
            <p>Verbinde mit dem Raum…</p>
          )}
          {status !== 'kicked' && (
            <button className="secondary" onClick={onChangeRoom}>
              Anderen Raum-Code eingeben
            </button>
          )}
          {(status === 'error' || status === 'kicked') && (
            <button className="link" onClick={onExit}>
              Zurück
            </button>
          )}
        </section>
      ) : (
        <>
          {publicState.status === 'lobby' && (
            <section className="panel dossier">
              <h1>Du bist dabei</h1>
              <p>Die Spielleitung startet die Runde.</p>
              <h2 className="mt-8">Spieler im Raum · {publicState.players.length}</h2>
              <ul className="rows">
                {publicState.players.map((p) => (
                  <li key={p.id}>
                    <i className={p.connected ? 'online' : ''} />
                    {p.name}
                    {p.id === myId && ' (du)'}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {publicState.status === 'active' &&
            (yourRole ? (
              <>
                <RoundTimer endsAt={publicState.roundEndsAt} />
                <Mission
                  role={yourRole}
                  location={location}
                  locations={possibleLocations}
                  others={publicState.players.filter((p) => p.id !== myId)}
                />
              </>
            ) : (
              <section className="panel">
                <h1>Runde läuft</h1>
                <p>Du bist bei der nächsten Runde dabei.</p>
              </section>
            ))}
          {publicState.status === 'ended' &&
            (publicState.revealedRoles ? (
              <Results location={location} players={publicState.revealedRoles} myId={myId} />
            ) : (
              <p>Runde beendet. Die Rollen werden gleich aufgedeckt…</p>
            ))}
        </>
      )}
    </main>
  )
}
