// Counts active study time: only while the page is visible and the learner did something
// in the last minute (tap, type, scroll) or a song is playing.
import { addActiveSeconds } from './progress'

const TICK_SECONDS = 5
const IDLE_AFTER_MS = 60_000
let lastActivity = Date.now()
let mediaPlaying = false
let started = false

export function setMediaPlaying(playing: boolean) {
  mediaPlaying = playing
  if (playing) lastActivity = Date.now()
}

export function startActivityTracking() {
  if (started) return
  started = true
  const mark = () => {
    lastActivity = Date.now()
  }
  for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel']) {
    window.addEventListener(ev, mark, { passive: true, capture: true })
  }
  setInterval(() => {
    const visible = document.visibilityState === 'visible'
    const active = mediaPlaying || Date.now() - lastActivity < IDLE_AFTER_MS
    if (visible && active) addActiveSeconds(TICK_SECONDS)
  }, TICK_SECONDS * 1000)
}
