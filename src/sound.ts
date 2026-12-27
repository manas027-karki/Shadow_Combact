// Short synthesized effects. No network requests or audio samples.
let ctx: AudioContext | undefined
export function unlock() {
  if (!window.AudioContext) return
  ctx ??= new AudioContext()
  void ctx.resume()
}
export function effect(name: 'hit' | 'guard' | 'swing' | 'bell' | 'power' | 'click', on: boolean) {
  if (!ctx || !on) return
  const [from, to, duration] = {
    hit: [185, 32, 0.16],
    guard: [920, 180, 0.09],
    swing: [260, 48, 0.09],
    bell: [730, 720, 0.47],
    power: [88, 520, 0.33],
    click: [490, 310, 0.06],
  }[name]
  const t = ctx.currentTime,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = name === 'hit' || name === 'swing' ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + duration)
  gain.gain.setValueAtTime(name === 'hit' ? 0.36 : 0.11, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(t + duration)
}
