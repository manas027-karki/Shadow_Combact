import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Fighter, strike, winner, Brain } from '../src/combat.ts'

function pair(move = 'punch') {
  const a = new Fighter(),
    b = new Fighter()
  a.control({ walk: 0, move }, true)
  return [a, b]
}
test('attacks respect startup, range, height and hit only once', () => {
  const [a, b] = pair()
  assert.equal(strike(a, b, 80, 0), undefined)
  a.tick(0.12)
  for (const [d, y] of [
    [180, 0],
    [90, 140],
  ])
    assert.equal(strike(a, b, d, y), undefined)
  strike(a, b, 80, 0)
  strike(a, b, 80, 0)
  assert.equal(b.hp, 92)
  assert.equal(a.power, 24)
})
test('a held block absorbs damage and costs stamina', () => {
  const [a, b] = pair('kick')
  b.control({ walk: 0, guard: true }, true)
  a.tick(0.24)
  assert.equal(strike(a, b, 115, 0), 'BLOCK')
  assert.equal(b.hp, 99)
  assert.ok(b.stamina < 100)
})
test('low stamina breaks guard', () => {
  const [a, b] = pair()
  b.stamina = 3
  b.control({ walk: 0, guard: true }, true)
  a.tick(0.1)
  assert.equal(strike(a, b, 96, 0), 'GUARD BREAK')
  assert.ok(b.stun > 0)
})
test('dodge and crouch evade punches', () => {
  for (const cmd of [{ move: 'dodge' }, { low: true }]) {
    const [a, b] = pair()
    b.control({ walk: 0, ...cmd }, true)
    a.tick(0.1)
    assert.equal(strike(a, b, 85, 0), undefined)
  }
})
test('special requires full meter and stamina, spends both', () => {
  const a = new Fighter(),
    cmd = { walk: 0, move: 'special' }
  assert.equal(a.control(cmd, true), undefined)
  a.power = 100
  a.stamina = 35
  assert.equal(a.control(cmd, true), undefined)
  a.stamina = 50
  assert.equal(a.control(cmd, true), 'special')
  assert.equal(a.power, 0)
  assert.equal(a.stamina, 10)
})
test('AI approaches from a distance', () => {
  for (const level of [0, 1, 2])
    assert.equal(new Brain().think(0.01, level, new Fighter(), new Fighter(), 400).walk, 1)
})
test('round scoring covers timeout, KO and draw', () => {
  assert.equal(winner(34, 10), 0)
  assert.equal(winner(0, 80), 1)
  assert.equal(winner(15, 15), -1)
})

test('V2 perfect parry stuns the attacker and enables a counter', () => {
  const [a, b] = pair()
  a.tick(0.11)
  b.control({ walk: 0, guard: true, parry: true }, true)
  assert.equal(strike(a, b, 100, 0), 'PERFECT PARRY')
  assert.equal(b.hp, 100)
  assert.ok(a.stun > 0)
  assert.ok(b.counter > 0)
})
test('V2 a late incoming hit is blocked normally', () => {
  const [a, b] = pair('kick')
  b.control({ walk: 0, guard: true, parry: true }, true)
  b.tick(0.23)
  a.tick(0.23)
  assert.equal(strike(a, b, 110, 0), 'BLOCK')
})
test('V2 two confirmed punches unlock the cyclone finisher', () => {
  const a = new Fighter(),
    b = new Fighter()
  for (const type of ['punch', 'cross']) {
    assert.equal(a.control({ walk: 0, move: 'punch' }, true), type)
    a.tick(0.12)
    strike(a, b, 95, 0)
    a.tick(0.08)
  }
  assert.equal(a.control({ walk: 0, move: 'kick' }, true), 'roundhouse')
})
test('V2 eclipse requires low health and can only be used once', () => {
  const a = new Fighter(),
    cmd = { walk: 0, move: 'ultimate' }
  a.power = 100
  assert.equal(a.control(cmd, true), undefined)
  a.hp = 35
  assert.equal(a.control(cmd, true), 'ultimate')
  a.tick(2)
  a.power = 100
  assert.equal(a.control(cmd, true), undefined)
})

test('V3 speed and force differ for heavy and agile fighters', () => {
  const tank = new Fighter(3),
    ninja = new Fighter(4)
  assert.ok(tank.speed(1) < ninja.speed(1))
  assert.ok(tank.profile.force > ninja.profile.force)
})
test('V3 six unique specials register damage', () => {
  const names = new Set()
  for (let id = 0; id < 6; id++) {
    const a = new Fighter(id),
      b = new Fighter()
    a.power = 100
    a.control({ walk: 0, move: 'special' }, true)
    a.tick(0.33)
    names.add(strike(a, b, 100, 0))
    assert.equal(b.hp, 100 - a.profile.damage)
    if (id === 4) assert.equal(a.stamina, 90)
    if (id === 5) assert.equal(b.stamina, 65)
  }
  assert.equal(names.size, 6)
})
test('V3 Raiden breaks a full guard and Akira strikes from a distance', () => {
  for (const id of [2, 3]) {
    const a = new Fighter(id),
      b = new Fighter()
    b.guard = id === 3
    a.power = 100
    a.control({ walk: 0, move: 'special' }, true)
    a.tick(0.34)
    assert.equal(strike(a, b, id === 2 ? 275 : 105, 0), id === 2 ? 'BLADE STORM' : 'GUARD BREAK')
  }
})
test('V3 AI notices repetition and forgets distant moves', () => {
  const ai = new Brain()
  for (let i = 0; i < 3; i++) ai.observe('punch')
  assert.ok(ai.repeated('punch'))
  for (let i = 0; i < 6; i++) ai.observe('kick')
  assert.ok(!ai.repeated('punch'))
})

import { fresh, restore, duel, buy, level, reward, Hazard, chapters, badges } from '../src/story.ts'

test('V4 the first purchase spends exactly 75 and cannot overdraw', () => {
  const p = fresh()
  assert.ok(buy(p, 0))
  assert.equal(p.coins, 0)
  assert.equal(buy(p, 1), false)
  assert.equal(duel(p, 0)[0].hp, 108)
})
test('V4 a maxed upgrade charges no extra coins', () => {
  const p = fresh()
  p.coins = 5000
  for (let i = 0; i < 4; i++) assert.ok(buy(p, 2))
  const before = p.coins
  assert.equal(buy(p, 2), false)
  assert.equal(p.coins, before)
})
test('V4 story upgrades never change the base roster', () => {
  const p = fresh()
  p.ranks = [1, 1, 1, 1]
  const [hero] = duel(p, 0)
  assert.ok(hero.profile.force > new Fighter().profile.force)
  assert.equal(hero.power, 15)
  assert.equal(new Fighter().profile.regen, 24)
  assert.equal(new Fighter().profile.force, 1)
})
test('V4 losses, replays and locked chapters do not skip the story', () => {
  const p = fresh()
  assert.throws(() => reward(p, 2, true))
  assert.equal(reward(p, 0, false).coins, 20)
  assert.equal(p.cleared, 0)
  assert.equal(reward(p, 0, true).first, true)
  assert.equal(reward(p, 0, true).coins, 55)
  assert.equal(p.cleared, 1)
})
test('V4 complete campaign gives final badge and caps at level ten', () => {
  const p = fresh()
  chapters.forEach((ch, i) => {
    const result = reward(p, i, true)
    assert.equal(result.coins, ch.rival >= 6 ? 210 : 125)
    assert.equal(p.cleared, i + 1)
  })
  assert.ok(badges(p)[4][1])
  for (let i = 0; i < 10; i++) reward(p, 7, true)
  assert.equal(level(p), 10)
})
test('V4 saves round trip and damaged fields get safe defaults', () => {
  const p = fresh()
  buy(p, 3)
  reward(p, 0, true)
  assert.deepEqual(restore(JSON.stringify(p)), p)
  assert.deepEqual(restore('broken'), fresh())
  assert.equal(restore('{"hero":99}').hero, 0)
})
test('V4 every chapter has a distinct opponent for each playable hero', () => {
  for (let hero = 0; hero < 6; hero++)
    chapters.forEach((_, i) => {
      const [a, b] = duel({ ...fresh(), hero }, i)
      assert.notEqual(a.profile.name, b.profile.name)
    })
})
test('V4 the ground pulse is avoidable and only applies once', () => {
  const h = new Hazard(6),
    a = new Fighter(),
    b = new Fighter()
  assert.equal(h.tick(5, 6, a, b, 100, 0), 'warning')
  assert.equal(h.tick(1, 6, a, b, 100, 60), 'EVADED')
  h.tick(6, 6, a, b, 100, 0)
  h.tick(1, 6, a, b, 100, 0)
  h.tick(0.1, 6, a, b, 100, 0)
  assert.equal(a.hp, 90)
})
test('V4 bolt target stays where the warning appeared', () => {
  const h = new Hazard(7),
    a = new Fighter(),
    b = new Fighter()
  h.tick(5, 7, a, b, 100, 0)
  assert.equal(h.tick(1, 7, a, b, 240, 0), 'EVADED')
  assert.equal(a.hp, 100)
})
test('V4 Omen alternates attacks and speeds up at half health', () => {
  const h = new Hazard(8),
    a = new Fighter(),
    b = new Fighter()
  b.hp = 70
  a.guard = true
  h.tick(5, 8, a, b, 100, 0)
  assert.equal(h.bolt, false)
  assert.equal(h.tick(1, 8, a, b, 100, 0), 'BLOCK')
  assert.equal(h.remaining, 4.6)
  h.tick(4, 8, a, b, 100, 0)
  assert.equal(h.bolt, true)
  assert.equal(a.hp, 98)
})

import { Contacts } from '../src/touch.ts'

test('Touch: lifting a punch keeps the movement finger held', () => {
  const contacts = new Contacts()
  assert.equal(contacts.set(7, 'KeyD').down, 'KeyD')
  assert.equal(contacts.set(9, 'KeyF').down, 'KeyF')
  assert.equal(contacts.set(9).up, 'KeyF')
  assert(contacts.has('KeyD'))
  assert(!contacts.has('KeyF'))
})
test('Touch: only the last contact releases a shared button', () => {
  const contacts = new Contacts()
  contacts.set(2, 'KeyH')
  assert.equal(contacts.set(4, 'KeyH').down, undefined)
  assert.equal(contacts.set(2).up, undefined)
  assert(contacts.has('KeyH'))
  assert.equal(contacts.set(4).up, 'KeyH')
  assert(!contacts.has('KeyH'))
})
test('Touch: sliding switches directions and repeat movement does not double tap', () => {
  const contacts = new Contacts()
  contacts.set(1, 'KeyA')
  assert.deepEqual(contacts.set(1, 'KeyD'), { up: 'KeyA', down: 'KeyD' })
  assert.deepEqual(contacts.set(1, 'KeyD'), {})
  assert(!contacts.has('KeyA'))
})
test('Touch: pausing or cancelling clears every held action and tolerates late releases', () => {
  const contacts = new Contacts()
  contacts.set(1, 'KeyS')
  contacts.set(2, 'KeyG')
  contacts.reset()
  assert(!contacts.has('KeyS') && !contacts.has('KeyG'))
  assert.deepEqual(contacts.set(1), {})
  assert.equal(contacts.set(1, 'KeyS').down, 'KeyS')
})
