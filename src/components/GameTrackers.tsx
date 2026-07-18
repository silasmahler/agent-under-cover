'use client'

import { useEffect, useState } from 'react'

export const roleStyles: Record<string, string> = {
  agent: 'bg-red-600',
}

export function RoundTimer({ endsAt }: { endsAt: number | null }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!endsAt) return
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [endsAt])

  if (!endsAt) return null

  const remainingMs = Math.max(0, endsAt - now)
  const remainingSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60
  const timeUp = remainingMs === 0

  return (
    <div
      className={`w-full rounded-xl border p-3 text-center ${
        timeUp ? 'border-red-300 bg-red-50 text-red-700' : 'border-neutral-200 text-neutral-700'
      }`}
    >
      <p className="text-xs font-medium tracking-wide uppercase opacity-70">
        {timeUp ? 'Zeit abgelaufen!' : 'Verbleibende Rundenzeit'}
      </p>
      {!timeUp && (
        <p className="font-mono text-2xl font-bold tabular-nums">
          {minutes}:{seconds.toString().padStart(2, '0')}
        </p>
      )}
    </div>
  )
}

export function SuspicionTracker({ players }: { players: { id: string; name: string }[] }) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const playersKey = players.map((p) => p.id).join('|')

  // Neue Spieler ohne bestehenden Eintrag mit 0 vorbelegen.
  useEffect(() => {
    setCounts((prev) => {
      const next = { ...prev }
      for (const p of players) {
        if (!(p.id in next)) next[p.id] = 0
      }
      return next
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playersKey])

  const change = (id: string, delta: number) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + delta }))
  }

  if (players.length === 0) return null

  return (
    <div className="w-full rounded-xl border border-neutral-200 p-4 text-left">
      <p className="mb-3 text-sm font-medium text-neutral-700">
        Verdächtig? – wer könnte der Agent sein (eigene Notizen)
      </p>
      <ul className="flex flex-col gap-1">
        {players.map((p) => {
          const count = counts[p.id] ?? 0
          return (
            <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1">
              <span className="text-sm">{p.name}</span>
              <div className="flex items-center gap-2">
                <button
                  className="h-6 w-6 rounded-full border border-neutral-300 text-sm leading-none text-neutral-600"
                  onClick={() => change(p.id, -1)}
                  aria-label={`${p.name} weniger verdächtig`}
                >
                  −
                </button>
                <span
                  className={`w-6 text-center text-sm font-semibold tabular-nums ${
                    count > 0 ? 'text-red-500' : count < 0 ? 'text-emerald-600' : 'text-neutral-400'
                  }`}
                >
                  {count}
                </span>
                <button
                  className="h-6 w-6 rounded-full border border-neutral-300 text-sm leading-none text-neutral-600"
                  onClick={() => change(p.id, 1)}
                  aria-label={`${p.name} verdächtiger`}
                >
                  +
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function LocationTracker({ locations }: { locations: string[] }) {
  const [counts, setCounts] = useState<Record<string, number>>({})

  // Bei neuer Runde (anderer Orte-Pool) die Zähler zurücksetzen.
  useEffect(() => {
    setCounts(Object.fromEntries(locations.map((loc) => [loc, 0])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations.join('|')])

  const change = (loc: string, delta: number) => {
    setCounts((prev) => ({ ...prev, [loc]: (prev[loc] ?? 0) + delta }))
  }

  return (
    <div className="w-full rounded-xl border border-neutral-200 p-4 text-left">
      <p className="mb-3 text-sm font-medium text-neutral-700">
        Mögliche Orte – wie wahrscheinlich? (eigene Notizen)
      </p>
      <ul className="flex flex-col gap-1">
        {locations.map((loc) => {
          const count = counts[loc] ?? 0
          return (
            <li key={loc} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1">
              <span className="text-sm">{loc}</span>
              <div className="flex items-center gap-2">
                <button
                  className="h-6 w-6 rounded-full border border-neutral-300 text-sm leading-none text-neutral-600"
                  onClick={() => change(loc, -1)}
                  aria-label={`${loc} unwahrscheinlicher`}
                >
                  −
                </button>
                <span
                  className={`w-6 text-center text-sm font-semibold tabular-nums ${
                    count > 0 ? 'text-emerald-600' : count < 0 ? 'text-red-500' : 'text-neutral-400'
                  }`}
                >
                  {count}
                </span>
                <button
                  className="h-6 w-6 rounded-full border border-neutral-300 text-sm leading-none text-neutral-600"
                  onClick={() => change(loc, 1)}
                  aria-label={`${loc} wahrscheinlicher`}
                >
                  +
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function LocationList({ locations }: { locations: string[] }) {
  return (
    <div className="w-full rounded-xl border border-neutral-200 p-4 text-left">
      <p className="mb-3 text-sm font-medium text-neutral-700">Mögliche Orte dieser Runde</p>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
        {locations.map((loc) => (
          <li key={loc}>{loc}</li>
        ))}
      </ul>
    </div>
  )
}
