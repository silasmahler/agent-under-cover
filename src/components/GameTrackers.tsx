'use client'

import { useEffect, useState } from 'react'
import { Eye, EyeOff, MapPin, Minus, Plus, Timer, NotebookPen, ScanEye } from 'lucide-react'
import type { PublicPlayer } from '@/lib/types'

export function RoundTimer({ endsAt }: { endsAt: number | null }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!endsAt) return
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [endsAt])
  if (!endsAt) return null
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000))
  return (
    <div className={`clock ${left <= 30 ? 'warn' : ''}`}>
      <Timer /> {left ? 'Restzeit' : 'Zeit abgelaufen!'}
      <strong>
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </strong>
    </div>
  )
}

function Notes({ items, places }: { items: { id: string; name: string }[]; places: boolean }) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  function change(id: string, delta: number) {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + delta }))
  }
  if (!items.length) return null
  return (
    <section className="panel">
      <h2>
        <NotebookPen />
        {places ? 'Welcher Ort ist es?' : 'Wer ist verdächtig?'}
      </h2>
      <p className="hint">
        Nur für dich · {places ? 'Bewerte die Wahrscheinlichkeit.' : 'Notiere deinen Verdacht.'}
      </p>
      <ul className="rows">
        {items.map(({ id, name }) => {
          const count = counts[id] ?? 0
          return (
            <li key={id}>
              <span className="grow">{name}</span>
              <button
                className="icon"
                aria-label={`${name} ${places ? 'unwahrscheinlicher' : 'weniger verdächtig'}`}
                onClick={() => change(id, -1)}
              >
                <Minus />
              </button>
              <output className={!count ? '' : count > 0 === places ? 'good' : 'warn'}>
                {count}
              </output>
              <button
                className="icon"
                aria-label={`${name} ${places ? 'wahrscheinlicher' : 'verdächtiger'}`}
                onClick={() => change(id, 1)}
              >
                <Plus />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function Mission({
  role,
  location,
  locations,
  others,
}: {
  role: string
  location: string | null
  locations: string[] | null
  others: PublicPlayer[]
}) {
  const [hidden, setHidden] = useState(false)
  const agent = role === 'agent'
  return (
    <>
      <section className="panel dossier">
        <div className="eyebrow">
          <ScanEye /> Deine Rolle
          <button className="link ml-auto" onClick={() => setHidden(!hidden)}>
            {hidden ? (
              <>
                <Eye /> Anzeigen
              </>
            ) : (
              <>
                <EyeOff /> Verbergen
              </>
            )}
          </button>
        </div>
        {hidden ? (
          <h1>Geheim</h1>
        ) : (
          <>
            <h1>{agent ? 'Agent' : role}</h1>
            {agent ? (
              <p>Finde den Ort heraus, ohne aufzufliegen.</p>
            ) : (
              location && (
                <p className="flex items-center gap-2">
                  <MapPin /> {location}
                </p>
              )
            )}
          </>
        )}
      </section>
      <div className="stack" hidden={hidden}>
        {agent ? (
          locations && (
            <Notes
              key={locations.join('|')}
              places
              items={locations.map((name) => ({ id: name, name }))}
            />
          )
        ) : (
          <>
            <Notes places={false} items={others} />
            {locations && (
              <section className="panel">
                <h2>
                  <MapPin /> Mögliche Orte
                </h2>
                <ul className="places">
                  {locations.map((loc) => (
                    <li key={loc}>{loc}</li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </>
  )
}

export function Results({
  location,
  players,
  myId,
}: {
  location: string | null
  players: { id: string; name: string; role: string | null }[]
  myId: string
}) {
  return (
    <section className="panel dossier">
      <div className="eyebrow">Runde beendet</div>
      <h1>{location ?? 'Auflösung'}</h1>
      <ul className="rows">
        {players.map((p) => (
          <li key={p.id}>
            <span className="grow">
              {p.name}
              {p.id === myId && ' (du)'}
            </span>
            {p.role && (
              <strong className={p.role === 'agent' ? 'warn' : 'good'}>
                {p.role === 'agent' ? 'Agent' : p.role}
              </strong>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
