let ctx: AudioContext | null = null

// One soft sine note with a quick attack and a smooth fade-out.
function note(audio: AudioContext, freq: number, start: number, duration: number) {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.25, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

// Two-note rising chime (E5 then A5) played when a task is deleted or completed.
export function playDeleteSound() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    note(ctx, 659.25, now, 0.22)
    note(ctx, 880, now + 0.12, 0.32)
  } catch {
    // Audio unavailable (blocked or unsupported): the delete still works silently.
  }
}
