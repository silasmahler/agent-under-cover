'use client'

import { useMemo, useState } from 'react'

import { ADMIN_SELF_ID, useAdminGame } from '@/lib/useAdminGame'
import { copyToClipboard } from '@/lib/utils'

import { LocationList, LocationTracker, RoundTimer, SuspicionTracker } from './GameTrackers'
import { RulesButton } from './RulesButton'

export function AdminView({ roomCode, onExit }: { roomCode: string; onExit: () => void }) {
  const {
    status,
    error,
    roundStatus,
    players,
    options,
    setOptions,
    location,
    possibleLocations,
    roundEndsAt,
    events,
    dismissEvent,
    selfPlaying,
    toggleSelfPlaying,
    setSelfName,
    removePlayer,
    startRound,
    revealRoles,
    stopRound,
  } = useAdminGame(roomCode)

  const [revealedId, setRevealedId] = useState<string | null>(null)
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)
  const [showEvents, setShowEvents] = useState(false)
  const [configOpen, setConfigOpen] = useState(true)

  const selfPlayer = players.find((p) => p.id === ADMIN_SELF_ID)

  const joinLink = useMemo(() => {
    if (typeof window === 'undefined') return ''
    return `${window.location.origin}${window.location.pathname}?room=${roomCode}`
  }, [roomCode])

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 p-6">
      <RulesButton />
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Spielleiter-Ansicht</h1>
          <p className="text-sm text-neutral-500">
            Raum-Code: <span className="font-mono font-semibold">{roomCode}</span>
          </p>
          {location &&
            ((roundStatus === 'active' && !selfPlaying) || roundStatus === 'ended') && (
              <p className="text-sm text-neutral-500">
                Ort: <span className="font-semibold">{location}</span>
              </p>
            )}
        </div>
        <button className="text-sm text-neutral-500 underline" onClick={onExit}>
          Beenden
        </button>
      </header>

      {status === 'connecting' && <p>Verbinde…</p>}
      {status === 'error' && <p className="text-red-600">{error}</p>}

      {events.length > 0 && (
        <div className="relative">
          <button
            className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
            onClick={() => setShowEvents((v) => !v)}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white"
            >
              {events.length}
            </span>
            Verbindungs-Meldungen
          </button>
          {showEvents && (
            <ul className="absolute z-30 mt-1 flex w-full flex-col gap-1 rounded-lg border border-amber-200 bg-white p-2 shadow-lg">
              {events.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
                >
                  <span>{e.message}</span>
                  <button
                    className="text-xs text-amber-600 underline"
                    onClick={() => dismissEvent(e.id)}
                  >
                    Ok
                  </button>
                </li>
              ))}
              <li>
                <button
                  className="text-xs text-amber-600 underline"
                  onClick={() => {
                    events.forEach((e) => dismissEvent(e.id))
                    setShowEvents(false)
                  }}
                >
                  Alle Ok
                </button>
              </li>
            </ul>
          )}
        </div>
      )}

      {status === 'ready' && (
        <>
          {roundStatus === 'active' && <RoundTimer endsAt={roundEndsAt} />}

          {roundStatus === 'ended' && (
            <section className="rounded-xl border border-neutral-200 p-4">
              <h2 className="mb-2 text-lg font-bold">Runde beendet</h2>
              {location && (
                <p className="mb-3 text-sm text-neutral-500">
                  Der echte Ort war: <span className="font-semibold">{location}</span>
                </p>
              )}
              <ul className="flex flex-col gap-1">
                {players.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 text-sm"
                  >
                    <span>
                      {p.name}
                      {p.id === ADMIN_SELF_ID ? ' (du)' : ''}
                    </span>
                    {p.role && (
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold text-white capitalize ${
                          p.role === 'agent' ? 'bg-red-600' : 'bg-emerald-600'
                        }`}
                      >
                        {p.role}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {roundStatus === 'active' && selfPlaying && selfPlayer?.role && (
            <>
              <section
                className={`rounded-xl p-4 text-white ${
                  selfPlayer.role === 'agent' ? 'bg-red-600' : 'bg-emerald-600'
                }`}
              >
                {selfPlayer.role === 'agent' ? (
                  <>
                    <p className="text-sm tracking-wide uppercase opacity-80">Deine Rolle: Agent</p>
                    <p className="text-sm">Du kennst den Ort nicht – gib dich als Local aus!</p>
                  </>
                ) : (
                  <>
                    {location && (
                      <p className="text-sm tracking-wide uppercase opacity-80">Ort: {location}</p>
                    )}
                    <p className="text-sm tracking-wide uppercase opacity-80">Deine Rolle</p>
                    <p className="text-2xl font-bold capitalize">{selfPlayer.role}</p>
                  </>
                )}
              </section>
              {selfPlayer.role === 'agent' ? (
                possibleLocations && <LocationTracker locations={possibleLocations} />
              ) : (
                <>
                  <SuspicionTracker
                    players={players.filter((p) => p.id !== ADMIN_SELF_ID && p.id !== selfPlayer.id)}
                  />
                  {possibleLocations && <LocationList locations={possibleLocations} />}
                </>
              )}
            </>
          )}

          <div className="rounded-xl border border-neutral-200">
            <button
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
              onClick={() => setConfigOpen((v) => !v)}
            >
              Spielkonfiguration
              <span className="text-neutral-400">{configOpen ? '▾' : '▸'}</span>
            </button>
            {configOpen && (
              <div className="flex flex-col gap-4 border-t border-neutral-200 p-4">
                <section>
                  <p className="mb-2 text-sm font-medium">Einladungslink (im selben Netzwerk teilen):</p>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                      value={joinLink}
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-sm text-white"
                      onClick={async () => {
                        const ok = await copyToClipboard(joinLink)
                        setCopyFeedback(
                          ok ? 'Kopiert!' : 'Kopieren fehlgeschlagen – bitte manuell markieren.',
                        )
                        setTimeout(() => setCopyFeedback(null), 2500)
                      }}
                    >
                      Kopieren
                    </button>
                  </div>
                  {copyFeedback && <p className="mt-2 text-xs text-neutral-500">{copyFeedback}</p>}
                </section>

                <section>
                  <label className="mb-3 flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={selfPlaying} onChange={toggleSelfPlaying} />
                    Ich spiele selbst mit (bekomme auch eine Rolle)
                  </label>
                  {selfPlaying && (
                    <input
                      className="mb-3 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                      placeholder="Dein Name (für die anderen Spieler sichtbar)"
                      value={selfPlayer?.name ?? ''}
                      onChange={(e) => setSelfName(e.target.value)}
                    />
                  )}
                  <p className="mb-3 text-sm font-medium">Spieler ({players.length})</p>
                  <ul className="flex flex-col gap-2">
                    {players.map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${p.connected ? 'bg-green-500' : 'bg-neutral-300'}`}
                          />
                          <span>
                            {p.name}
                            {p.id === ADMIN_SELF_ID ? ' (du)' : ''}
                          </span>
                          {roundStatus === 'ended' && p.role && (
                            <span className="rounded bg-neutral-900 px-2 py-0.5 text-xs font-semibold text-white">
                              {p.role}
                            </span>
                          )}
                          {roundStatus === 'active' &&
                            p.role &&
                            !selfPlaying &&
                            (p.id === ADMIN_SELF_ID || revealedId === p.id ? (
                              <span className="rounded bg-neutral-900 px-2 py-0.5 text-xs font-semibold text-white">
                                {p.role}
                              </span>
                            ) : (
                              <button
                                className="text-xs text-neutral-400 underline"
                                onClick={() => setRevealedId(p.id)}
                              >
                                Rolle anzeigen
                              </button>
                            ))}
                        </div>
                        <button
                          className="text-xs text-red-600 underline"
                          onClick={() => removePlayer(p.id)}
                        >
                          Entfernen
                        </button>
                      </li>
                    ))}
                    {players.length === 0 && (
                      <li className="text-sm text-neutral-400">Noch keine Spieler.</li>
                    )}
                  </ul>
                </section>

                <section>
                  <p className="mb-3 text-sm font-medium">Optionen</p>
                  <label className="mb-2 flex items-center justify-between text-sm">
                    Anzahl Agenten
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, players.length)}
                      className="w-16 rounded-lg border border-neutral-300 px-2 py-1 text-right"
                      value={options.agentCount}
                      onChange={(e) => setOptions({ agentCount: Number(e.target.value) })}
                    />
                  </label>
                  <label className="mb-2 flex items-center justify-between text-sm">
                    Chance auf Sonderrunde &quot;alle sind Agenten&quot; (%)
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className="w-16 rounded-lg border border-neutral-300 px-2 py-1 text-right"
                      value={options.allAgentsChance}
                      onChange={(e) => setOptions({ allAgentsChance: Number(e.target.value) })}
                    />
                  </label>
                  <label className="flex items-center justify-between text-sm">
                    Rundenzeit (Minuten, 0 = kein Timer)
                    <input
                      type="number"
                      min={0}
                      max={60}
                      className="w-16 rounded-lg border border-neutral-300 px-2 py-1 text-right"
                      value={options.roundDurationMinutes}
                      onChange={(e) => setOptions({ roundDurationMinutes: Number(e.target.value) })}
                    />
                  </label>
                </section>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {roundStatus === 'lobby' && (
              <button
                className="flex-1 rounded-xl bg-neutral-900 px-4 py-3 font-medium text-white disabled:opacity-40"
                disabled={players.length < 2}
                onClick={() => {
                  startRound()
                  setConfigOpen(false)
                }}
              >
                Runde starten
              </button>
            )}
            {roundStatus === 'active' && (
              <>
                <button
                  className="flex-1 rounded-xl bg-neutral-900 px-4 py-3 font-medium text-white"
                  onClick={revealRoles}
                >
                  Rollen aufdecken
                </button>
                <button
                  className="rounded-xl border border-neutral-300 px-4 py-3 font-medium"
                  onClick={stopRound}
                >
                  Abbrechen
                </button>
              </>
            )}
            {roundStatus === 'ended' && (
              <button
                className="flex-1 rounded-xl bg-neutral-900 px-4 py-3 font-medium text-white disabled:opacity-40"
                disabled={players.length < 2}
                onClick={() => {
                  startRound()
                  setConfigOpen(false)
                }}
              >
                Neue Runde starten
              </button>
            )}
          </div>
        </>
      )}
    </main>
  )
}
