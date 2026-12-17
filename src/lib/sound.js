// Efectos generados con WebAudio: sin archivos.
let ctx
function tone(freq, at, length, type = 'triangle', volume = 0.15) {
  ctx ||= new AudioContext()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const start = ctx.currentTime + at
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + length)
}
export const sfx = {
  tick: () => tone(880, 0, 0.08, 'square', 0.06),
  end: () => { tone(220, 0, 0.5, 'sawtooth'); tone(165, 0.15, 0.6, 'sawtooth') },
  versus: () => { tone(196, 0, 0.18); tone(294, 0.1, 0.18); tone(392, 0.2, 0.35) },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3)),
}
