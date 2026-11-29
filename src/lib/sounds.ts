// Answer sounds, synthesized in the browser (no audio files):
// a cash-register "cha-ching" for right answers and a buzzer for wrong ones.

const KEY = 'spnish-spanking:sound'
let ctx: AudioContext | null = null
let soundOn = readPref()
const listeners = new Set<() => void>()

function readPref(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function isSoundOn(): boolean {
  return soundOn
}

export function setSoundOn(on: boolean) {
  soundOn = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l())
}

export function onSoundChange(l: () => void): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}

function audio(): AudioContext | null {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buf
}

/** The "cha": the drawer's mechanical clunk, a short filtered noise burst. */
function clunk(c: AudioContext, out: AudioNode, start: number) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 0.12)
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 2600
  band.Q.value = 0.9
  const gain = c.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.5, start + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09)
  src.connect(band).connect(gain).connect(out)
  src.start(start)
  src.stop(start + 0.12)
}

/** The "ching": a small bell, a few inharmonic partials ringing out. */
function bell(c: AudioContext, out: AudioNode, start: number) {
  const partials: [ratio: number, level: number, decay: number][] = [
    [1, 0.32, 0.9],
    [2.76, 0.16, 0.55],
    [5.4, 0.08, 0.35],
    [8.93, 0.04, 0.2],
  ]
  const base = 1975 // about B6
  for (const [ratio, level, decay] of partials) {
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = base * ratio
    const gain = c.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(level, start + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay)
    osc.connect(gain).connect(out)
    osc.start(start)
    osc.stop(start + decay + 0.02)
  }
}

export const CELEBRATION_MS = 600

/** Cash-register "cha-ching" for a right answer. Returns its length in ms (0 if muted). */
export function playCorrect(): number {
  if (!soundOn) return 0
  const c = audio()
  if (!c) return 0
  const master = c.createGain()
  master.gain.value = 0.6
  master.connect(c.destination)
  const t0 = c.currentTime + 0.01
  clunk(c, master, t0) // cha
  clunk(c, master, t0 + 0.07)
  bell(c, master, t0 + 0.13) // ching
  bell(c, master, t0 + 0.2)
  return CELEBRATION_MS
}

/** A short two-step buzzer for a wrong answer. Returns its length in ms (0 if muted). */
export function playWrong(): number {
  if (!soundOn) return 0
  const c = audio()
  if (!c) return 0
  const master = c.createGain()
  master.gain.value = 0.5
  master.connect(c.destination)
  const t0 = c.currentTime + 0.01
  const steps: [freq: number, at: number, len: number][] = [
    [190, 0, 0.16],
    [140, 0.18, 0.28],
  ]
  for (const [freq, at, len] of steps) {
    const filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1200
    const gain = c.createGain()
    gain.gain.setValueAtTime(0.0001, t0 + at)
    gain.gain.exponentialRampToValueAtTime(0.22, t0 + at + 0.012)
    gain.gain.setValueAtTime(0.22, t0 + at + len - 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len)
    for (const detune of [0, 14]) {
      const osc = c.createOscillator()
      osc.type = 'square'
      osc.frequency.value = freq
      osc.detune.value = detune // slight beating gives it a buzzy edge
      osc.connect(filter)
      osc.start(t0 + at)
      osc.stop(t0 + at + len + 0.02)
    }
    filter.connect(gain).connect(master)
  }
  return 480
}
