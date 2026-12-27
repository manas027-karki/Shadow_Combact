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
