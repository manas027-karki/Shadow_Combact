import { roster } from './roster.ts'
// V4. Durations are in seconds, distances in arena pixels.
type Style = 'punch' | 'kick' | 'power' | 'dash'
function move(
  style: Style,
  wind: number,
  active: number,
  duration: number,
  reach: number,
  damage: number,
  cost: number,
  name: string,
) {
  return { style, wind, active, duration, reach, damage, cost, name }
}
export const moves = {
  punch: move('punch', 0.09, 0.11, 0.32, 122, 8, 7, 'JAB'),
  cross: move('punch', 0.09, 0.1, 0.32, 131, 9, 8, 'CROSS'),
  flurry: move('punch', 0.12, 0.12, 0.54, 148, 16, 14, 'TRIPLE STRIKE'),
  roundhouse: move('kick', 0.15, 0.14, 0.63, 176, 21, 20, 'CYCLONE'),
  kick: move('kick', 0.21, 0.12, 0.55, 157, 15, 17, 'KICK'),
  sweep: move('kick', 0.19, 0.14, 0.62, 154, 13, 17, 'SWEEP'),
  uppercut: move('punch', 0.15, 0.14, 0.54, 119, 15, 16, 'RISING FIST'),
  airPunch: move('punch', 0.08, 0.19, 0.39, 131, 11, 10, 'DIVING FIST'),
  airKick: move('kick', 0.12, 0.21, 0.47, 173, 17, 18, 'FLYING KICK'),
  special: move('power', 0.3, 0.17, 0.82, 219, 27, 40, 'SHADOW DASH'),
  ultimate: move('power', 0.42, 0.22, 1.08, 252, 35, 30, 'ECLIPSE'),
  dodge: move('dash', 0, 0.22, 0.36, 0, 0, 16, 'EVADE'),
  dash: move('dash', 0, 0.16, 0.26, 0, 0, 12, 'DASH'),
}
export type Move = keyof typeof moves
export type Command = {
  walk: number
  guard?: boolean
  low?: boolean
  jump?: boolean
  move?: Move
  parry?: boolean
}
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export class Fighter {
  profile: (typeof roster)[number]
  constructor(id = 0) {
    this.profile = roster[id]
  }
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
  parry = 0
  lock = 0
  counter = 0
  fall = 0
  usedUltimate = false
  follow = 0
  sequence = 0
  action?: { type: Move; time: number; spent: boolean }
  tick(dt: number) {
    for (const k of [
      'delay',
      'stun',
      'flash',
      'chain',
      'parry',
      'lock',
      'counter',
      'fall',
      'follow',
    ] as const)
      this[k] = Math.max(0, this[k] - dt)
    if (!this.follow) this.sequence = 0
    this.push *= Math.exp(-10 * dt)
    if (this.action) {
      this.action.time += dt
      if (this.action.time >= moves[this.action.type].duration) this.action = undefined
    }
    if (!this.delay && !this.guard && !this.action)
      this.stamina = Math.min(100, this.stamina + this.profile.regen * dt)
  }
  control(cmd: Command, ground: boolean) {
    this.guard = this.low = false
    if (this.stun) return
    // A confirmed jab or cross can cancel into its follow-up.
    const link =
      this.action?.spent &&
      this.action.time >= 0.18 &&
      this.sequence > 0 &&
      (cmd.move === 'punch' || (this.sequence === 2 && cmd.move === 'kick'))
    if (this.action && !link) return
    this.guard = !!cmd.guard && ground && this.stamina > 1 && !this.action
    if (this.guard && cmd.parry && !this.lock && this.stamina >= 10) {
      this.parry = 0.15
      this.lock = 0.65
    }
    if (!this.guard) this.parry = 0
    this.low = !!cmd.low && ground && !this.guard
    let m = cmd.move
    if (!m || this.guard) return
    if (!ground) {
      if (m === 'punch') m = 'airPunch'
      else if (m === 'kick') m = 'airKick'
      else return
    } else if (this.low && m === 'punch') m = 'uppercut'
    else if (this.low && m === 'kick') m = 'sweep'
    else if (m === 'punch' && this.sequence === 1) m = 'cross'
    else if (m === 'punch' && this.sequence === 2) m = 'flurry'
    else if (m === 'kick' && this.sequence === 2) m = 'roundhouse'
    if (this.stamina < moves[m].cost) return
    if (moves[m].style === 'power' && this.power < 100) return
    if (m === 'ultimate' && (this.hp > 35 || this.usedUltimate)) return
    this.low = false
    this.action = { type: m, time: 0, spent: false }
    this.sequence = this.follow = 0
    this.stamina -= moves[m].cost
    this.delay = 0.45
    if (moves[m].style === 'power') this.power = 0
    if (m === 'ultimate') this.usedUltimate = true
    return m
  }
  speed(walk: number) {
    if (this.stun) return this.push
    if (this.action) {
      const { type, time } = this.action
      if (type === 'dodge' && time < 0.22) return -560
      if (type === 'dash' && time < 0.16) return 830
      if (
        moves[type].style === 'power' &&
        time > moves[type].wind - 0.13 &&
        time < moves[type].wind + 0.06
      )
        return type === 'special' ? this.profile.lunge : 610
      if (type === 'airKick' || type === 'airPunch') return 245
      if (['cross', 'flurry', 'roundhouse'].includes(type) && time < 0.13) return 260
      return time < 0.1 ? 75 : 0
    }
    return this.guard || this.low ? 0 : walk * this.profile.speed
  }
}
export function strike(a: Fighter, b: Fighter, distance: number, dy: number) {
  const hit = a.action
  if (!hit || hit.spent || a.stun) return
  const k = hit.type,
    m = moves[k]
  if (
    m.style === 'dash' ||
    hit.time < m.wind ||
    hit.time > m.wind + m.active ||
    distance > (k === 'special' ? a.profile.reach : m.reach)
  )
    return
  if (
    Math.abs(dy) >
    (k === 'sweep' ? 25 : k === 'uppercut' ? 155 : k === 'airKick' || k === 'airPunch' ? 134 : 89)
  )
    return
  if (b.action?.type === 'dodge' && b.action.time < 0.22) return
  if (b.low && ['punch', 'cross', 'flurry'].includes(k) && dy <= 10) return
  hit.spent = true
  if (b.guard && b.parry > 0) {
    b.parry = 0
    b.counter = 0.55
    b.power = Math.min(100, b.power + 25)
    a.stun = 0.48
    a.action = undefined
    a.chain = a.follow = a.sequence = 0
    a.push = -90
    return 'PERFECT PARRY'
  }
  const special = k === 'special'
  const base = special
    ? a.profile.damage
    : k === 'ultimate'
      ? m.damage
      : Math.round(m.damage * a.profile.force)
  const guardCost = special && a.profile.name === 'Raiden' ? 105 : base * 1.45
  const broken = b.guard && b.stamina < guardCost
  if (b.guard) {
    b.stamina = Math.max(0, b.stamina - guardCost)
    b.delay = 0.45
  }
  const blocked = b.guard && !broken
  const counter = a.counter > 0 && !blocked
  const damage = blocked ? 1 : base + (counter ? 6 : 0)
  b.hp = Math.max(0, b.hp - damage)
  b.flash = 0.1
  b.push = blocked ? -150 : m.style === 'power' ? -870 : k === 'punch' || k === 'cross' ? -160 : -360
  if (!blocked) {
    if (special && a.profile.name === 'Yoru') a.stamina = Math.min(100, a.stamina + 30)
    if (special && a.profile.name === 'Kuro') {
      b.stamina = Math.max(0, b.stamina - 35)
      b.delay = 0.8
    }
    b.stun = broken ? 0.8 : k === 'sweep' ? 0.62 : k === 'punch' || k === 'cross' ? 0.28 : 0.37
    if (k === 'sweep') b.fall = 0.55
    b.action = undefined
    b.guard = false
    b.chain = b.follow = b.sequence = b.counter = 0
    a.streak = a.chain ? a.streak + 1 : 1
    a.chain = 0.88
    a.counter = 0
    if (k === 'punch' || k === 'cross') {
      a.sequence = k === 'punch' ? 1 : 2
      a.follow = 0.62
    }
  }
  a.power = Math.min(100, a.power + (m.style === 'power' ? 0 : blocked ? 6 : 24))
  b.power = Math.min(100, b.power + (blocked ? 5 : 18))
  return broken
    ? 'GUARD BREAK'
    : blocked
      ? 'BLOCK'
      : counter
        ? 'COUNTER +6'
        : k === 'flurry' || k === 'roundhouse'
          ? '3 HIT • ' + m.name
          : m.style === 'power' || k === 'uppercut' || k === 'sweep' || k === 'airKick'
            ? special
              ? a.profile.special.toUpperCase()
              : m.name
            : a.streak > 1
              ? a.streak + ' HIT COMBO'
              : '−' + damage
}
export function winner(player: number, cpu: number) {
  return player === cpu ? -1 : player > cpu ? 0 : 1
}

// Observe only committed moves. Repeated attacks influence the next few decisions.
export class Brain {
  wait = 0
  command: Command = { walk: 1 }
  history: Move[] = []
  observe(move: Move) {
    if (moves[move].style === 'dash') return
    this.history.push(move)
    if (this.history.length > 6) this.history.shift()
  }
  repeated(move: Move) {
    return this.history.filter((x) => x === move).length >= 3
  }
  think(dt: number, level: number, me: Fighter, other: Fighter, d: number): Command {
    this.wait -= dt
    if (this.wait > 0) return this.command
    this.wait = [0.44, 0.28, 0.18, 0.14, 0.108][level] * (0.85 + Math.random() * 0.4)
    const r = Math.random(),
      attack = other.action
    const threat = attack && !attack.spent && moves[attack.type].style !== 'dash' && d < 190
    const predict = level >= 2 && attack && this.repeated(attack.type)
    let cmd: Command = { walk: 0 }
    if (me.stun || (me.action && !me.sequence)) return (this.command = cmd)
    if (d > 330) cmd = { walk: 1, jump: r < 0.08, move: r > 0.75 ? 'dash' : undefined }
    else if (me.stamina < 15) cmd = { walk: -1 }
    else if (threat && r < [0.12, 0.32, 0.46, 0.58, 0.69][level] + (predict ? 0.2 : 0)) {
      const timing = moves[attack.type].wind - attack.time
      if (predict && attack.type === 'punch' && r < 0.35) cmd.low = true
      else if (r < 0.14) cmd.move = 'dodge'
      else {
        cmd.guard = true
        cmd.parry = level >= 3 && timing < 0.133 && timing > -0.04 && Math.random() < 0.48
      }
    } else if (
      me.power === 100 &&
      d < 267 &&
      me.hp <= 35 &&
      !me.usedUltimate &&
      me.stamina >= 30 &&
      level >= 2
    )
      cmd.move = 'ultimate'
    else if (me.power === 100 && me.stamina >= 40 && d < me.profile.reach + me.profile.lunge * 0.11)
      cmd.move = 'special'
    else if (d > 150) cmd.walk = 1
    else if (
      level >= 2 &&
      attack &&
      attack.time > moves[attack.type].wind + moves[attack.type].active
    ) {
      cmd.move = d < 115 ? 'punch' : 'kick'
    } else if (r < [0.48, 0.66, 0.81, 0.88, 0.95][level] || me.counter || me.sequence) {
      cmd.move =
        me.sequence === 1
          ? 'punch'
          : d > 112 || Math.random() < (me.profile.name === 'Ren' ? 0.65 : 0.37)
            ? 'kick'
            : 'punch'
      cmd.low = !me.sequence && level > 0 && (other.low || Math.random() < 0.18)
      if (level >= 2 && other.guard && me.stamina >= 20) cmd.move = 'kick'
    } else cmd = { walk: d > 105 ? 1 : 0, guard: d < 105 && r > 0.88 }
    this.command = { walk: cmd.walk, guard: cmd.guard, low: cmd.low }
    return cmd
  }
}
