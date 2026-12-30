'use client'

import { useState } from 'react'
import { ChevronDown, Copy, LogOut, Play, SlidersHorizontal, Users, X } from 'lucide-react'
import { ADMIN_SELF_ID, useAdminGame } from '@/lib/useAdminGame'
import { copyToClipboard } from '@/lib/utils'
import { Mission, Results, RoundTimer } from './GameTrackers'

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
    selfPlaying,
    toggleSelfPlaying,
    setSelfName,
    removePlayer,
    startRound,
    revealRoles,
    stopRound,
  } = useAdminGame(roomCode)
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const [copyFeedback, setCopyFeedback] = useState('')
  const [configOpen, setConfigOpen] = useState(true)
  const self = players.find((p) => p.id === ADMIN_SELF_ID)
  const joinLink = `${window.location.origin}${window.location.pathname}?room=${roomCode}`
  const active = roundStatus === 'active'
  const lobby = roundStatus === 'lobby'

  return (
    <main className="game stack">
      <header className="flex items-center justify-between">
        <div className="eyebrow">Spielleitung · {roomCode}</div>
        <button className="link" onClick={onExit}>
          <LogOut /> Beenden
        </button>
      </header>
      {status === 'connecting' && <p role="status">Raum wird erstellt…</p>}
      {status === 'error' && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
      {status === 'ready' && (
        <>
          {active && (
            <>
              <RoundTimer endsAt={roundEndsAt} />
              {self?.role && (
                <Mission
                  role={self.role}
                  location={location}
                  locations={possibleLocations}
                  others={players.filter((p) => p.id !== ADMIN_SELF_ID)}
                />
              )}
              {!selfPlaying && (
                <section className="panel dossier">
                  <div className="eyebrow">Geheimer Ort</div>
                  <h1>{location}</h1>
                </section>
              )}
            </>
          )}
          {roundStatus === 'ended' && (
            <Results location={location} players={players} myId={ADMIN_SELF_ID} />
          )}
          <section className="panel config">
            <button
              className="flex w-full items-center gap-3 font-bold"
              aria-expanded={configOpen}
              onClick={() => setConfigOpen(!configOpen)}
            >
              <SlidersHorizontal /> Spielkonfiguration{' '}
              <ChevronDown className={configOpen ? 'ml-auto rotate-180' : 'ml-auto'} />
            </button>
            {configOpen && (
              <>
                <section className="invite">
                  <div>
                    <div className="eyebrow">Raum-Code</div>
                    <h1 className="code">{roomCode}</h1>
                  </div>
                  <div className="min-w-0">
                    <label className="hint" htmlFor="invite">
                      Einladungslink teilen
                    </label>
                    <div className="flex gap-2 mt-2">
                      <input
                        id="invite"
                        readOnly
                        value={joinLink}
                        onFocus={(e) => e.target.select()}
                      />
                      <button
                        className="secondary"
                        onClick={async () => {
                          const ok = await copyToClipboard(joinLink)
                          setCopyFeedback(
                            ok ? 'Kopiert!' : 'Kopieren fehlgeschlagen – bitte manuell markieren.',
                          )
                          setTimeout(() => setCopyFeedback(''), 2500)
                        }}
                      >
                        <Copy /> Kopieren
                      </button>
                    </div>
                    <p role="status" className="hint">
                      {copyFeedback}
                    </p>
                  </div>
                </section>
                <section>
                  <h2>
                    <Users />
                    Spieler · {players.length}
                  </h2>
                  <label className="flex items-center gap-3 my-3">
                    <input type="checkbox" checked={selfPlaying} onChange={toggleSelfPlaying} />
                    Ich spiele selbst mit
                  </label>
                  {selfPlaying && (
                    <input
                      aria-label="Dein Name"
                      value={self?.name ?? ''}
                      onChange={(e) => setSelfName(e.target.value)}
                    />
                  )}
                  <ul className="rows">
                    {players.map((p) => (
                      <li key={p.id}>
                        <i className={p.connected || p.id === ADMIN_SELF_ID ? 'online' : ''} />
                        <span className="grow">
                          {p.name}
                          {p.id === ADMIN_SELF_ID && ' (du)'}
                        </span>
                        {p.role &&
                          (roundStatus === 'ended' ||
                            (active && !selfPlaying && revealedId === p.id)) && (
                            <strong>{p.role}</strong>
                          )}
                        {active && !selfPlaying && p.role && revealedId !== p.id && (
                          <button className="link" onClick={() => setRevealedId(p.id)}>
                            Rolle anzeigen
                          </button>
                        )}
                        <button
                          className="icon"
                          title="Entfernen"
                          aria-label={`${p.name} entfernen`}
                          onClick={() => removePlayer(p.id)}
                        >
                          <X />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {!players.length && (
                    <p className="hint">Noch niemand da. Teile den Code oder den Link.</p>
                  )}
                </section>
                <section className="options">
                  <label>
                    Anzahl Agenten
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, players.length)}
                      value={options.agentCount}
                      onChange={(e) => setOptions({ agentCount: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    Chance auf „Alle sind Agenten“ (%)
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={options.allAgentsChance}
                      onChange={(e) => setOptions({ allAgentsChance: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    Rundenzeit (Minuten, 0 = ohne Timer)
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={options.roundDurationMinutes}
                      onChange={(e) => setOptions({ roundDurationMinutes: Number(e.target.value) })}
                    />
                  </label>
                </section>
              </>
            )}
          </section>
          <div className="actions">
            {active ? (
              <>
                <button className="primary" onClick={revealRoles}>
                  Rollen aufdecken
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    stopRound()
                    setConfigOpen(true)
                  }}
                >
                  Abbrechen
                </button>
              </>
            ) : (
              <>
                {players.length < 2 && <p className="hint">Mindestens 2 Spieler zum Starten</p>}
                <button
                  className="primary"
                  disabled={players.length < 2}
                  onClick={() => {
                    setRevealedId(null)
                    startRound()
                    setConfigOpen(false)
                  }}
                >
                  <Play />
                  {lobby ? 'Runde starten' : 'Neue Runde starten'}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </main>
  )
}
