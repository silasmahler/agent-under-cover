'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, LogIn, Users, Timer, VenetianMask } from 'lucide-react'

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
      <main className="cover">
        <div className="poster" />
        <form
          className="panel join"
          onSubmit={(e) => {
            e.preventDefault()
            storePlayerName(name.trim())
            setMode('join-game')
          }}
        >
          <button type="button" className="link" onClick={() => setMode('landing')}>
            <ArrowLeft /> Zurück
          </button>
          <h1>Spiel beitreten</h1>
          <label className="flex flex-col gap-1 text-sm">
            Raum-Code
            <input
              className="code"
              autoFocus={!roomCode}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="z.B. AB12"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Dein Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dein Name"
              autoFocus={!!roomCode}
            />
          </label>
          <button className="primary" disabled={!roomCode.trim() || !name.trim()}>
            Beitreten <ArrowRight />
          </button>
        </form>
      </main>
    )
  }

  return (
    <main className="cover">
      <div className="poster" />
      <div className="intro">
        <div className="eyebrow">
          <i /> Das Bluffspiel
        </div>
        <h1>
          Agent <span>Undercover</span>
        </h1>
        <p>
          Ein geheimer Ort. Ein falsches Spiel.
          <br />
          Wer von euch ist der Agent?
        </p>
        <div className="choices">
          <button
            className="primary"
            onClick={() => {
              const code = randomRoomCode()
              storeAdminRoomCode(code)
              setRoomCode(code)
              setMode('admin-game')
            }}
          >
            <Plus /> Als Spielleiter starten <ArrowRight />
          </button>
          <button className="secondary" onClick={() => setMode('join-form')}>
            <LogIn /> Spiel beitreten <ArrowRight />
          </button>
        </div>
        <div className="facts">
          <span>
            <Users /> Ab 2 Spielern
          </span>
          <span>
            <Timer /> 5 Min. Standard
          </span>
          <span>
            <VenetianMask /> Geheime Rollen
          </span>
        </div>
      </div>
    </main>
  )
}
