/* Sound helpers. Everything is synthesized with the Web Audio API, so no audio files are needed. */

let ctx = null
let muted = false

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  // Browsers require a user gesture before audio can start
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setMuted(value) { muted = value }

// Call from a click handler so the browser allows audio afterwards
export function unlockAudio() { getCtx() }

function beep(c, { freq, type = 'sine', start = 0, duration = 0.1, volume = 0.1 }) {
  const t = c.currentTime + start
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export function playTick() {
  if (muted) return
  const c = getCtx()
  if (!c) return
  beep(c, { freq: 900, type: 'square', duration: 0.04, volume: 0.06 })
}

// Short rising arpeggio (C5 E5 G5 C6)
export function playWin() {
  if (muted) return
  const c = getCtx()
  if (!c) return
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, i) => {
    beep(c, { freq, type: 'triangle', start: i * 0.12, duration: i === notes.length - 1 ? 0.6 : 0.2, volume: 0.15 })
  })
}
