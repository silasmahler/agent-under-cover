export const PEER_PREFIX = 'agent-undercover-'
const PLAYER_PEER_ID_KEY = 'agent-undercover:player-peer-id'
const PLAYER_NAME_KEY = 'agent-undercover:player-name'
const ADMIN_ROOM_CODE_KEY = 'agent-undercover:admin-room-code'

export function roomCodeToPeerId(code: string) {
  return `${PEER_PREFIX}${code.trim().toLowerCase()}`
}

/**
 * Kopiert Text in die Zwischenablage. Die Clipboard-API ist nur in sicheren
 * Kontexten (HTTPS/localhost) verfügbar – beim LAN-Testing über http://<ip>
 * ist `navigator.clipboard` meist undefined. Fällt in dem Fall auf das
 * klassische execCommand('copy') über ein verstecktes Textarea zurück.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false
  if (window.isSecureContext && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fällt durch auf den execCommand-Fallback.
    }
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  } catch {
    return false
  }
}

/**
 * Simple random id generator. NOTE: we deliberately avoid crypto.randomUUID()
 * here – it's only available in secure contexts (HTTPS or localhost), but for
 * LAN testing this app is typically opened via plain http://<lan-ip>:3000.
 */
export function randomId() {
  return Math.random().toString(36).slice(2, 10)
}

export function randomRoomCode() {
  return Math.random().toString(36).slice(2, 6).toUpperCase()
}

/**
 * Liefert eine pro Gerät/Browser stabile Peer-ID für Spieler, damit man nach
 * einem Seiten-Reload mit derselben Identität (inkl. bereits zugewiesener
 * Rolle) wieder dem Raum beitreten kann, statt als neuer Spieler zu erscheinen.
 */
export function getOrCreatePlayerPeerId() {
  if (typeof window === 'undefined') return `player-${randomId()}`
  const existing = window.localStorage.getItem(PLAYER_PEER_ID_KEY)
  if (existing) return existing
  const created = `player-${randomId()}`
  window.localStorage.setItem(PLAYER_PEER_ID_KEY, created)
  return created
}

export function getStoredPlayerName() {
  if (typeof window === 'undefined') return ''
  return window.localStorage.getItem(PLAYER_NAME_KEY) ?? ''
}

export function storePlayerName(name: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(PLAYER_NAME_KEY, name)
}

/**
 * Persistiert den aktuellen Raum-Code des Spielleiters, damit ein Tab, der
 * (z.B. zum Versenden des Einladungslinks) neu geladen oder erneut geöffnet
 * wird, automatisch zur selben laufenden Runde zurückkehrt statt einen neuen
 * Raum zu erzeugen.
 */
export function getStoredAdminRoomCode() {
  if (typeof window === 'undefined') return ''
  return window.localStorage.getItem(ADMIN_ROOM_CODE_KEY) ?? ''
}

export function storeAdminRoomCode(code: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(ADMIN_ROOM_CODE_KEY, code)
}

export function clearStoredAdminRoomCode() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(ADMIN_ROOM_CODE_KEY)
}

/**
 * Persistiert den kompletten Spielzustand (Spieler, Rollen, Optionen, Ort)
 * pro Raum-Code, damit ein neu geladener/geöffneter Spielleiter-Tab nicht nur
 * denselben Raum, sondern auch die laufende Runde wiederherstellt.
 */
function adminStateKey(roomCode: string) {
  return `agent-undercover:admin-state:${roomCode.trim().toLowerCase()}`
}

export function getStoredAdminState<T>(roomCode: string): T | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(adminStateKey(roomCode))
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function storeAdminState<T>(roomCode: string, state: T) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(adminStateKey(roomCode), JSON.stringify(state))
}

export function clearStoredAdminState(roomCode: string) {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(adminStateKey(roomCode))
}
