'use client'

import { useEffect, useState } from 'react'

import {
  clearStoredAdminRoomCode,
  clearStoredAdminState,
  getStoredAdminRoomCode,
  getStoredPlayerName,
  randomRoomCode,
  storeAdminRoomCode,
  storePlayerName,
} from '@/lib/utils'

import { AdminView } from './AdminView'
import { JoinView } from './JoinView'

type Mode = 'landing' | 'join-form' | 'admin-game' | 'join-game'

export function Landing() {
  const [mode, setMode] = useState<Mode>('landing')
  const [roomCode, setRoomCode] = useState('')
  const [name, setName] = useState('')

  useEffect(() => {
    const room = new URLSearchParams(window.location.search).get('room')
    const storedName = getStoredPlayerName()
    if (storedName) setName(storedName)
    if (room) {
      setRoomCode(room.toUpperCase())
      // Schon mal beigetreten (Name bekannt)? Dann direkt reconnecten statt
      // erneut das Formular zu zeigen – die Peer-ID ist pro Gerät stabil.
      setMode(storedName ? 'join-game' : 'join-form')
      return
    }
    // Kein Join-Link in der URL: falls dieser Tab bereits Spielleiter einer
    // laufenden Runde war (z.B. Reload beim Versenden des Links), automatisch
    // dorthin zurückkehren statt eine neue Runde/Code zu erzeugen.
    const storedAdminRoom = getStoredAdminRoomCode()
    if (storedAdminRoom) {
      setRoomCode(storedAdminRoom)
      setMode('admin-game')
    }
  }, [])

  if (mode === 'admin-game') {
    return (
      <AdminView
        roomCode={roomCode}
        onExit={() => {
          clearStoredAdminRoomCode()
          clearStoredAdminState(roomCode)
          setMode('landing')
        }}
      />
    )
  }

  if (mode === 'join-game') {
    return (
      <JoinView
        roomCode={roomCode}
        name={name}
        onExit={() => setMode('landing')}
        onChangeRoom={() => setMode('join-form')}
      />
    )
  }

  if (mode === 'join-form') {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-bold">Spiel beitreten</h1>
        <label className="flex flex-col gap-1 text-sm">
          Raum-Code
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2 uppercase"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            placeholder="z.B. AB12"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Dein Name
          <input
            className="rounded-lg border border-neutral-300 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dein Name"
            autoFocus
          />
        </label>
        <button
          className="rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-40"
          disabled={!roomCode.trim() || !name.trim()}
          onClick={() => {
            storePlayerName(name.trim())
            setMode('join-game')
          }}
        >
          Beitreten
        </button>
        <button className="text-sm text-neutral-500 underline" onClick={() => setMode('landing')}>
          Zurück
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 p-6 text-center">
      <div>
        <h1 className="text-3xl font-bold">Agent Undercover</h1>
        <p className="mt-2 text-neutral-500">Partyspiel – wer ist der Undercover-Agent?</p>
      </div>
      <button
        className="w-full rounded-xl bg-neutral-900 px-4 py-3 font-medium text-white"
        onClick={() => {
          const code = randomRoomCode()
          storeAdminRoomCode(code)
          setRoomCode(code)
          setMode('admin-game')
        }}
      >
        Als Spielleiter starten
      </button>
      <button
        className="w-full rounded-xl border border-neutral-300 px-4 py-3 font-medium"
        onClick={() => setMode('join-form')}
      >
        Spiel beitreten
      </button>
    </main>
  )
}
