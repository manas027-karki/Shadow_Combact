// Timings are seconds. An attack may connect once during its active window.
export const moves = {
  punch: { wind: 0.09, active: 0.1, duration: 0.34, reach: 117, damage: 9, cost: 9 },
  kick: { wind: 0.21, active: 0.12, duration: 0.59, reach: 157, damage: 16, cost: 19 },
  special: { wind: 0.32, active: 0.17, duration: 0.86, reach: 220, damage: 28, cost: 40 },
  dodge: { wind: 0, active: 0.24, duration: 0.39, reach: 0, damage: 0, cost: 18 },
}
export type Move = keyof typeof moves
export type Command = { walk: number; guard?: boolean; low?: boolean; jump?: boolean; move?: Move }
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export class Fighter {
  hp = 100
  stamina = 100
  power = 0
  stun = 0
  delay = 0
  flash = 0
  push = 0
  low = false
  guard = false
  streak = 0
  chain = 0
  step = 0
  action?: { type: Move; time: number; spent: boolean }
  tick(dt: number) {
    for (const k of ['delay', 'stun', 'flash', 'chain'] as const) this[k] = Math.max(0, this[k] - dt)
    this.push *= Math.exp(-10 * dt)
    if (this.action) {
      this.action.time += dt
      if (this.action.time >= moves[this.action.type].duration) this.action = undefined
    }
    if (!this.delay && !this.guard && !this.action) this.stamina = Math.min(100, this.stamina + 24 * dt)
  }
  control(cmd: Command, ground: boolean) {
    this.guard = this.low = false
    if (this.stun || this.action) return
    this.guard = !!cmd.guard && ground && this.stamina > 1
    this.low = !!cmd.low && ground && !this.guard
    const m = cmd.move
    if (
      !this.guard &&
      m &&
      this.stamina >= moves[m].cost &&
      (m !== 'special' || this.power >= 100) &&
      (ground || m === 'punch' || m === 'kick')
    ) {
      this.low = false
      this.action = { type: m, time: 0, spent: false }
      this.stamina -= moves[m].cost
      this.delay = 0.45
      if (m === 'special') this.power = 0
      return m
    }
  }
  speed(walk: number) {
    if (this.stun) return this.push
    if (this.action) {
      const { type, time } = this.action
      if (type === 'dodge' && time < 0.24) return -510
      if (type === 'special' && time > 0.23 && time < 0.38) return 480
      return time < 0.1 ? 60 : 0
    }
    return this.guard || this.low ? 0 : walk * 280
  }
}
export function strike(a: Fighter, b: Fighter, distance: number, dy: number) {
  const hit = a.action
  if (!hit || hit.spent || hit.type === 'dodge' || a.stun) return
  const m = moves[hit.type]
  if (hit.time < m.wind || hit.time > m.wind + m.active || distance > m.reach || Math.abs(dy) > 89)
    return
  if (b.action?.type === 'dodge' && b.action.time < 0.24) return
  if (b.low && hit.type === 'punch' && dy <= 10) return
  hit.spent = true
  const broken = b.guard && b.stamina < m.damage * 1.45
  if (b.guard) {
    b.stamina = Math.max(0, b.stamina - m.damage * 1.45)
    b.delay = 0.45
  }
  const blocked = b.guard && !broken
  const damage = blocked ? 1 : m.damage
  b.hp = Math.max(0, b.hp - damage)
  b.flash = 0.11
  b.push = blocked ? -150 : hit.type === 'special' ? -840 : -320
  if (!blocked) {
    b.stun = broken ? 0.8 : hit.type === 'punch' ? 0.24 : 0.36
    b.action = undefined
    b.guard = false
    b.chain = 0
    a.streak = a.chain ? a.streak + 1 : 1
    a.chain = 0.88
  }
  a.power = Math.min(100, a.power + (hit.type === 'special' ? 0 : blocked ? 6 : 24))
  b.power = Math.min(100, b.power + (blocked ? 5 : 18))
  return broken
    ? 'GUARD BREAK'
    : blocked
      ? 'BLOCK'
      : a.streak > 1
        ? a.streak + ' HIT COMBO'
        : '−' + damage
}
export function winner(player: number, cpu: number) {
  return player === cpu ? -1 : player > cpu ? 0 : 1
}

// Reconsider decisions at intervals. The opponent commits to each attack.
export class Brain {
  wait = 0
  mode: 'approach' | 'retreat' | 'guard' | 'attack' | 'idle' = 'approach'
  command: Command = { walk: 1 }
  think(dt: number, level: number, me: Fighter, other: Fighter, d: number): Command {
    this.wait -= dt
    if (this.wait > 0) return this.command
    this.wait = [0.42, 0.26, 0.15][level] * (0.85 + Math.random() * 0.5)
    const r = Math.random()
    let cmd: Command = { walk: 0 }
    if (d > 150) {
      this.mode = 'approach'
      cmd = { walk: 1, jump: d > 315 && r < 0.09 }
    } else if (me.stamina < 13 || r < 0.08) {
      this.mode = 'retreat'
      cmd = { walk: -1 }
    } else if (other.action && r < [0.18, 0.45, 0.72][level]) {
      this.mode = 'guard'
      cmd = r < 0.15 ? { walk: 0, move: 'dodge' } : { walk: 0, guard: true }
    } else if (r < [0.45, 0.65, 0.84][level] && !me.action) {
      this.mode = 'attack'
      cmd.move =
        me.power === 100 && me.stamina >= 40
          ? 'special'
          : d > 112 || Math.random() < 0.4
            ? 'kick'
            : 'punch'
    } else {
      this.mode = 'idle'
      cmd = { walk: d > 105 ? 1 : 0, guard: d < 105 && r > 0.87 }
    }
    this.command = { walk: cmd.walk, guard: cmd.guard }
    return cmd
  }
}
