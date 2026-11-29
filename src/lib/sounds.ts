// A short mariachi-style flourish for right answers, synthesized in the browser
// (two trumpets in harmony over a guitarrón bass note). No audio files needed.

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

const NOTE: Record<string, number> = {
  G2: 98.0, D3: 146.83, C3: 130.81,
  B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, 'F#5': 739.99, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5,
  G4: 392.0, A4: 440.0, 'F#4': 369.99, E4: 329.63,
}

/** A bright, brassy trumpet note with a little vibrato on the held part. */
function trumpet(c: AudioContext, out: AudioNode, freq: number, start: number, dur: number, level = 0.16) {
  const gain = c.createGain()
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 1.2
  filter.frequency.setValueAtTime(900, start)
  filter.frequency.linearRampToValueAtTime(3200, start + 0.04)
  filter.frequency.linearRampToValueAtTime(2200, start + dur)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(level, start + 0.025)
  gain.gain.setValueAtTime(level * 0.85, start + Math.max(dur - 0.06, 0.03))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)

  const vibrato = c.createOscillator()
  const vibratoDepth = c.createGain()
  vibrato.frequency.value = 6
  vibratoDepth.gain.setValueAtTime(0, start)
  vibratoDepth.gain.linearRampToValueAtTime(dur > 0.25 ? freq * 0.006 : 0, start + 0.12)

  for (const detune of [-6, 6]) {
    const osc = c.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = freq
    osc.detune.value = detune
    vibrato.connect(vibratoDepth).connect(osc.frequency)
    osc.connect(filter)
    osc.start(start)
    osc.stop(start + dur + 0.02)
  }
  vibrato.start(start)
  vibrato.stop(start + dur + 0.02)
  filter.connect(gain).connect(out)
}

/** A plucked guitarrón bass note. */
function guitarron(c: AudioContext, out: AudioNode, freq: number, start: number) {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.35, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45)
  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(start + 0.5)
}

type Note = [lead: string, harmony: string, beat: number, length: number]

// Short flourishes in the style of a mariachi trumpet section (melody in thirds/sixths).
const FLOURISHES: { notes: Note[]; bass: [string, number][] }[] = [
  {
    // ta-ra-ra TAAA
    notes: [['D5', 'B4', 0, 0.09], ['E5', 'C5', 0.1, 0.09], ['F#5', 'D5', 0.2, 0.09], ['G5', 'B4', 0.32, 0.55]],
    bass: [['G2', 0.32]],
  },
  {
    // ta-TAA ta-TAAA
    notes: [['B4', 'G4', 0, 0.1], ['D5', 'B4', 0.12, 0.22], ['C5', 'A4', 0.38, 0.1], ['E5', 'C5', 0.5, 0.45]],
    bass: [['C3', 0.12], ['C3', 0.5]],
  },
  {
    // ra-ta-ta-TAAA (up the scale)
    notes: [['G5', 'E5', 0, 0.08], ['A5', 'F#5', 0.09, 0.08], ['B5', 'G5', 0.18, 0.08], ['D5', 'B4', 0.3, 0.12], ['G5', 'D5', 0.44, 0.5]],
    bass: [['D3', 0.3], ['G2', 0.44]],
  },
]

export const CELEBRATION_MS = 950
let last = -1

/** Play a brief mariachi flourish. Returns how long it lasts, in ms (0 if muted). */
export function playCorrect(): number {
  if (!soundOn) return 0
  const c = audio()
  if (!c) return 0
  let pick = Math.floor(Math.random() * FLOURISHES.length)
  if (pick === last) pick = (pick + 1) % FLOURISHES.length
  last = pick
  const f = FLOURISHES[pick]
  const master = c.createGain()
  master.gain.value = 0.55
  master.connect(c.destination)
  const t0 = c.currentTime + 0.02
  for (const [lead, harmony, beat, length] of f.notes) {
    trumpet(c, master, NOTE[lead], t0 + beat, length)
    trumpet(c, master, NOTE[harmony], t0 + beat, length, 0.11)
  }
  for (const [n, beat] of f.bass) guitarron(c, master, NOTE[n], t0 + beat)
  return CELEBRATION_MS
}
