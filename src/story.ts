import { Fighter } from './combat.ts'
import { bosses } from './roster.ts'

export const chapters = [
  {
    title: 'The last lantern',
    stage: 0,
    rival: 1,
    level: 0,
    story:
      'At dusk, every lantern in the valley goes dark except yours. A courier bars the bridge. Win the duel to learn who stole the light.',
    tip: 'Land two punches, then tap G for a cyclone kick.',
  },
  {
    title: 'A stolen map',
    stage: 3,
    rival: 4,
    level: 0,
    story:
      'The courier saw a crown of black iron in the hills. A thief has taken the only map to its forge. Follow the footprints through the bamboo.',
    tip: 'Use a sweep with S + G to knock down a fast rival.',
  },
  {
    title: 'The stone gate',
    stage: 2,
    rival: 6,
    level: 1,
    story:
      'Goro stands beside a gate cut into the ice. He guards the first of three seals. Each strike of his hammer shakes the ridge.',
    tip: 'Jump when the orange bar is three-quarters full, or hold H to reduce damage.',
  },
  {
    title: 'A city of mirrors',
    stage: 1,
    rival: 5,
    level: 1,
    story:
      'Behind the gate, a thousand signs glow with the valley’s stolen light. Defeat the collector before the last train leaves for the temple.',
    tip: 'Release H between hits to recover stamina.',
  },
  {
    title: 'The broken oath',
    stage: 0,
    rival: 2,
    level: 1,
    story:
      'A former keeper of the crown offers a warning. The last bearer became its prisoner. Prove that you can break the cycle.',
    tip: 'Double-tap D to close the gap after a missed attack.',
  },
  {
    title: 'Eye of the storm',
    stage: 4,
    rival: 7,
    level: 2,
    story:
      'Vesper holds the second seal above the temple. A bolt follows every footstep until the violet mark locks onto the ground.',
    tip: 'Move outside the violet column before lightning strikes.',
  },
  {
    title: 'Ash and iron',
    stage: 5,
    rival: 3,
    level: 2,
    story:
      'Two seals open the furnace road. The last smith refuses to let another challenger take the crown. Show him what the valley taught you.',
    tip: 'Time H just before impact to parry, then strike back.',
  },
  {
    title: 'The hollow crown',
    stage: 5,
    rival: 8,
    level: 3,
    story:
      'At the heart of the forge, Omen wears the final seal. His crown commands stone and storm. Break it before the last lantern goes out.',
    tip: 'Jump over orange pulses and leave violet zones. At half health Omen attacks faster.',
  },
]
export const upgrades = [
  {
    name: 'Iron heart',
    info: '+8 starting HP per rank',
    icon: 'M4 11 L16 5 L28 11 V21 L16 30 L4 21 Z M16 11 V24 M10 17 H22',
  },
  {
    name: 'Steel knuckles',
    info: '+8% base strike damage per rank',
    icon: 'M4 27 L23 8 L29 5 L26 11 L7 30 Z M6 17 L17 28',
  },
  {
    name: 'Second wind',
    info: '+4 stamina per second per rank',
    icon: 'M2 11 H20 Q31 11 25 5 Q21 2 19 6 M4 17 H31 M2 23 H19 Q26 23 22 29',
  },
  {
    name: 'Soul spark',
    info: '+15 starting power per rank',
    icon: 'M18 2 L5 19 H15 L12 31 L28 12 H18 Z',
  },
]
export const prices = [75, 135, 205, 290]
export const fresh = () => ({
  cleared: 0,
  hero: 0,
  coins: 75,
  xp: 0,
  ranks: [0, 0, 0, 0],
  parries: 0,
  bestCombo: 0,
  perfect: false,
})
export type Progress = ReturnType<typeof fresh>
export const level = (p: Progress) => Math.min(10, 1 + Math.floor(p.xp / 120))
export const saveKey = 'shadowCombat.story.4'
export function restore(raw: string | null) {
  const p = fresh()
  try {
    const data = JSON.parse(raw || '{}')
    const read = (x: number, max = 10000000) => (Number.isSafeInteger(x) && x >= 0 && x <= max ? x : 0)
    p.cleared = read(data.cleared, chapters.length)
    p.coins = data.coins === undefined ? 75 : read(data.coins)
    p.hero = read(data.hero, 5)
    p.xp = read(data.xp)
    p.ranks = p.ranks.map((_, i) => read(data.ranks?.[i], prices.length))
    p.parries = read(data.parries)
    p.bestCombo = read(data.bestCombo)
    p.perfect = data.perfect === true
  } catch {}
  return p
}
export function buy(p: Progress, i: number) {
  const price = prices[p.ranks[i]]
  if (!price || p.coins < price) return false
  p.coins -= price
  p.ranks[i]++
  return true
}
export function reward(p: Progress, index: number, won: boolean) {
  if (index > p.cleared || !chapters[index]) throw Error('Chapter is locked')
  const boss = chapters[index].rival >= 6
  const first = won && index === p.cleared
  const coins = first ? (boss ? 210 : 125) : won ? 55 : 20
  const xp = first ? (boss ? 180 : 120) : won ? 50 : 25
  const old = level(p)
  if (first) p.cleared++
  p.coins += coins
  p.xp += xp
  return { coins, xp, first, promoted: level(p) > old }
}
export function duel(p: Progress, index: number) {
  const ch = chapters[index],
    id = ch.rival
  const a = new Fighter(p.hero)
  const b = new Fighter(id === p.hero || id >= 6 ? 0 : id)
  a.hp += 3 * (level(p) - 1) + 8 * p.ranks[0]
  a.profile = {
    ...a.profile,
    force: a.profile.force * (1 + 0.08 * p.ranks[1]),
    regen: a.profile.regen + 4 * p.ranks[2],
  }
  a.power = p.ranks[3] * 15
  if (id >= 6) {
    b.profile = { ...bosses[id - 6] }
    b.hp = [115, 130, 155][id - 6]
  }
  return [a, b]
}
export function badges(p: Progress) {
  return [
    ['First light', p.cleared > 0],
    ['3-hit combo', p.bestCombo >= 3],
    ['5 parries', p.parries >= 5],
    ['Flawless round', p.perfect],
    ['Crown breaker', p.cleared === chapters.length],
  ] as const
}

// Telegraph each attack, snapshot the target, then apply damage once.
export class Hazard {
  remaining = 5.8
  x = 0
  marked = false
  count = 0
  flash = 0
  bolt = false
  constructor(id: number) {
    this.bolt = id === 7
  }
  tick(dt: number, id: number, player: Fighter, enemy: Fighter, x: number, altitude: number) {
    if (id < 6 || player.hp <= 0 || enemy.hp <= 0) return
    this.remaining -= dt
    this.flash = Math.max(0, this.flash - dt)
    if (!this.marked && this.remaining <= 1.25) {
      this.marked = true
      this.x = x
      this.bolt = id === 7 || (id === 8 && this.count % 2 === 1)
      return 'warning'
    }
    if (this.remaining > 0) return
    this.count++
    this.marked = false
    this.flash = 0.23
    this.remaining = id === 8 && enemy.hp <= 77 ? 4.6 : 6.7
    const escaped = this.bolt ? Math.abs(x - this.x) > 88 : altitude > 28
    if (escaped || (player.action?.type === 'dodge' && player.action.time < 0.22)) return 'EVADED'
    const dmg = player.guard ? 2 : this.bolt ? 13 : 10
    player.hp = Math.max(0, player.hp - dmg)
    player.flash = 0.13
    return player.guard ? 'BLOCK' : '−' + dmg
  }
}
