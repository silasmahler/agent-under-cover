'use client'

import { useState } from 'react'

import { useJoinGame } from '@/lib/useJoinGame'
import { getOrCreatePlayerPeerId } from '@/lib/utils'

import { LocationList, LocationTracker, roleStyles, RoundTimer, SuspicionTracker } from './GameTrackers'
import { RulesButton } from './RulesButton'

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
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6 text-center">
      <RulesButton />
      {status === 'connecting' && (
        <>
          <p>Verbinde mit Raum {roomCode}…</p>
          <button className="text-sm text-neutral-500 underline" onClick={onChangeRoom}>
            Anderen Raum-Code eingeben
          </button>
        </>
      )}

      {status === 'reconnecting' && (
        <>
          <p className="text-neutral-500">
            Verbindung zum Spielleiter unterbrochen – versuche automatisch erneut zu verbinden…
          </p>
          <button className="text-sm text-neutral-500 underline" onClick={onChangeRoom}>
            Anderen Raum-Code eingeben
          </button>
        </>
      )}

      {status === 'error' && (
        <>
          <p className="text-red-600">{error ?? 'Verbindung fehlgeschlagen.'}</p>
          <button className="text-sm underline" onClick={onChangeRoom}>
            Anderen Raum-Code eingeben
          </button>
          <button className="text-sm underline" onClick={onExit}>
            Zurück
          </button>
        </>
      )}

      {status === 'kicked' && (
        <>
          <p>Du wurdest vom Spielleiter entfernt.</p>
          <button className="text-sm underline" onClick={onExit}>
            Zurück
          </button>
        </>
      )}

      {status === 'connected' && publicState && (
        <>
          {publicState.status === 'lobby' && (
            <>
              <h1 className="text-2xl font-bold">Warte auf den Spielleiter…</h1>
              <p className="text-neutral-500">{publicState.players.length} Spieler im Raum</p>
              <ul className="flex flex-wrap justify-center gap-2">
                {publicState.players.map((p) => (
                  <li key={p.id} className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
                    {p.name}
                  </li>
                ))}
              </ul>
            </>
          )}

          {publicState.status === 'active' &&
            (yourRole ? (
              <>
                <RoundTimer endsAt={publicState.roundEndsAt} />
                <div
                  className={`flex w-full flex-col items-center gap-3 rounded-2xl p-8 text-white ${
                    roleStyles[yourRole] ?? 'bg-emerald-600'
                  }`}
                >
                  {yourRole === 'agent' ? (
                    <>
                      <p className="text-sm tracking-wide uppercase opacity-80">Du bist der Agent</p>
                      <p className="text-lg">Du kennst den Ort nicht – gib dich als Local aus!</p>
                    </>
                  ) : (
                    <>
                      {location && (
                        <p className="text-sm tracking-wide uppercase opacity-80">Ort: {location}</p>
                      )}
                      <p className="text-sm tracking-wide uppercase opacity-80">Deine Rolle</p>
                      <p className="text-4xl font-bold capitalize">{yourRole}</p>
                    </>
                  )}
                </div>
                {yourRole === 'agent' ? (
                  possibleLocations && <LocationTracker locations={possibleLocations} />
                ) : (
                  <>
                    {publicState && (
                      <SuspicionTracker players={publicState.players.filter((p) => p.id !== myId)} />
                    )}
                    {possibleLocations && <LocationList locations={possibleLocations} />}
                  </>
                )}
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold">Warte auf die nächste Runde…</h1>
                <p className="text-neutral-500">
                  Die aktuelle Runde läuft schon ohne dich – du bist aber im Raum und bei der nächsten
                  Runde dabei.
                </p>
              </>
            ))}

          {publicState.status === 'ended' && (
            <>
              <h1 className="text-2xl font-bold">Runde beendet</h1>
              {publicState.revealedRoles ? (
                <>
                  {location && (
                    <p className="text-neutral-500">
                      Der echte Ort war: <span className="font-semibold">{location}</span>
                    </p>
                  )}
                  <div className="w-full rounded-xl border border-neutral-200 p-4 text-left">
                    <p className="mb-3 text-sm font-medium text-neutral-700">Rollen dieser Runde</p>
                    <ul className="flex flex-col gap-1">
                      {publicState.revealedRoles.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-sm"
                        >
                          <span>{p.name}</span>
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-semibold text-white capitalize ${
                              roleStyles[p.role] ?? 'bg-emerald-600'
                            }`}
                          >
                            {p.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <p className="text-neutral-500">
                  Der Spielleiter deckt die Rollen gleich auf…
                </p>
              )}
            </>
          )}
        </>
      )}
    </main>
  )
}
