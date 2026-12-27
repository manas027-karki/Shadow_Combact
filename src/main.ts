import Phaser from 'phaser'
import './mobile.css'
import { connectPad } from './touch'
import { Campaign } from './campaign'
import { Hazard, chapters } from './story'
import { hazardArt } from './art'
import '@fontsource/barlow-condensed/latin-900-italic.css'
import '@fontsource/barlow/latin-700.css'
import { Brain, Fighter, clamp, strike, winner, type Command, type Move } from './combat'
import { roster, stages } from './roster'
import { landscape, drawFighter, paintStage, weather } from './art'
import { effect, unlock } from './sound'

const $ = (s: string) => document.querySelector<HTMLElement>(s)!
const main = $('main')
const compact = matchMedia(
  '(any-pointer: coarse), (max-width: 960px), (max-height: 520px), (orientation: portrait)',
)
const orientation = matchMedia('(orientation: portrait)')
const home = $('#home'),
  modal = $('#modal'),
  tools = $('#tools'),
  keys = $('#keys')
const levels = ['Easy', 'Normal', 'Hard', 'Expert', 'Nightmare']
const colors = ['#38ebd2', '#ff593e']
const names = ['KAI', 'REN']
const prefs = { pick: [0, 1], stage: 0, level: 1, sound: true, wins: 0, losses: 0, best: 0, run: 0 }
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('shadowCombat.v1') || '{}'))
} catch {}
function save() {
  try {
    localStorage.setItem('shadowCombat.v1', JSON.stringify(prefs))
  } catch {}
}
type Phase = 'map' | 'select' | 'menu' | 'intro' | 'live' | 'over' | 'result'
type Body = Phaser.Physics.Arcade.Body
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string }
class Arena extends Phaser.Scene {
  private current: Phase = 'menu'
  get phase() {
    return this.current
  }
  set phase(value: Phase) {
    this.current = value
    const fighting = value === 'live' || value === 'intro' || value === 'over'
    main.dataset.view = fighting ? 'fight' : value
    $('#pad').hidden = !fighting
    $('#matchInfo').hidden = !fighting
  }
  pad = connectPad((code) => this.press(code))
  paused = false
  fighters = [new Fighter(), new Fighter()]
  bodies: Body[] = []
  ai = new Brain()
  pts = [0, 0]
  remaining = 60
  elapsed = 0
  wait = 0
  caption = ''
  held = new Set<string>()
  queue?: Move
  buffer = 0
  jump = false
  bg!: Phaser.GameObjects.Image
  surface!: CanvasRenderingContext2D
  sparks: Particle[] = []
  notes: { x: number; y: number; text: string; life: number }[] = []
  campaign = new Campaign()
  story = false
  hazard = new Hazard(0)
  maxHp = [100, 100]
  roundNumber = 1
  get arenaId() {
    return this.story ? this.campaign.chapter.stage : prefs.stage
  }
  get difficulty() {
    return this.story ? this.campaign.chapter.level : prefs.level
  }
  openMap() {
    this.story = true
    this.clearInput()
    this.paused = false
    this.phase = 'map'
    this.physics.world.pause()
    home.hidden = modal.hidden = tools.hidden = keys.hidden = $('#setup').hidden = true
    $('#campaign').hidden = false
    this.bg.setTexture(stages[this.arenaId])
    this.fighters = this.campaign.pair
    this.campaign.render()
    const route = $('#route')
    const selected = route.querySelector<HTMLElement>('[aria-pressed=true]')
    if (selected) {
      const active = selected.getBoundingClientRect(),
        list = route.getBoundingClientRect()
      if (active.bottom > list.bottom) route.scrollTop += active.bottom - list.bottom
      else if (active.top < list.top) route.scrollTop -= list.top - active.top
    }
  }
  create() {
    for (const name of ['menu', ...stages, 'actors']) {
      const tex = this.textures.createCanvas(name, 1200, 675)!
      if (name === 'actors') this.surface = tex.context
      else if (name === 'menu') landscape(tex.context, true)
      else {
        const n = stages.indexOf(name)
        paintStage(tex.context, n)
        const button = document.createElement('button')
        button.innerHTML = '<span>' + name + '</span>'
        const thumb = document.createElement('canvas')
        thumb.width = 300
        thumb.height = 169
        thumb.getContext('2d')!.drawImage(tex.context.canvas, 0, 0, 300, 169)
        button.style.backgroundImage = 'url(' + thumb.toDataURL() + ')'
        button.onclick = () => {
          prefs.stage = n
          this.select()
        }
        $('#stages').append(button)
      }
      tex.refresh()
    }
    this.bg = this.add.image(0, 0, 'menu').setOrigin(0)
    this.add.image(0, 0, 'actors').setOrigin(0)
    this.physics.world.setBounds(0, -300, 1200, 850)
    for (let i = 0; i < 2; i++) {
      const box = this.add.rectangle(0, 0, 78, 166).setVisible(false)
      this.physics.add.existing(box)
      const body = box.body as Body
      body.setCollideWorldBounds(true)
      this.bodies.push(body)
    }
    this.physics.add.collider(this.bodies[0].gameObject, this.bodies[1].gameObject)
    this.physics.world.pause()
    const choose = (i: number) => {
      prefs.level = i
      save()
      document
        .querySelectorAll('#levels button')
        .forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    }
    choose(prefs.level)
    document
      .querySelectorAll<HTMLButtonElement>('#levels button')
      .forEach((b, i) => (b.onclick = () => choose(i)))
    const full = $('#expand')
    full.hidden = !document.fullscreenEnabled
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        full.hidden = true
      }
    }
    document.addEventListener('fullscreenchange', () => {
      full.textContent = document.fullscreenElement ? 'Exit full' : 'Full screen'
    })
    this.campaign.connect(() => this.openMap())
    $('#story').onclick = () => this.openMap()
    $('#leave').onclick = () => this.menu()
    $('#battle').onclick = () => this.startMatch()
    $('#start').onclick = () => this.select()
    $('#cancel').onclick = () => this.menu()
    $('#go').onclick = () => this.startMatch()
    $('#random').onclick = () => {
      const a = Math.floor(Math.random() * roster.length)
      prefs.pick = [a, (a + 1 + Math.floor(Math.random() * (roster.length - 1))) % roster.length]
      prefs.stage = Math.floor(Math.random() * stages.length)
      this.select()
    }
    $('#back').onclick = () => (this.story ? this.openMap() : this.menu())
    $('#help').onclick = () => this.dialog('help')
    $('#pause').onclick = () => this.dialog('pause')
    const audio = () => ($('#sound').innerText = prefs.sound ? 'Sound on' : 'Sound off')
    audio()
    $('#sound').onclick = () => {
      prefs.sound = !prefs.sound
      audio()
      save()
    }
    // Touch browsers may only grant Web Audio activation on release.
    window.addEventListener('pointerup', unlock, { once: true })
    window.addEventListener('pointerdown', (e) => {
      if ($('#pad').contains(e.target as Node)) return
      unlock()
      effect('click', prefs.sound)
    })
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
      if (e.repeat) return
      if (this.phase === 'map') {
        if (e.code === 'Escape') {
          if (this.campaign.shopping) $('#forge').click()
          else this.menu()
        }
        if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement) && !this.campaign.shopping)
          this.startMatch()
        if (!this.campaign.shopping && e.code === 'ArrowLeft') $('#prev').click()
        if (!this.campaign.shopping && e.code === 'ArrowRight') $('#next').click()
        return
      }
      if (e.code === 'Enter' && e.target instanceof HTMLButtonElement && this.phase !== 'live') return
      if (!this.paused && this.phase === 'select') {
        if (e.code === 'Escape') this.menu()
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight')
          this.cycle(0, e.code === 'ArrowLeft' ? -1 : 1)
        if (e.code === 'KeyA' || e.code === 'KeyD') this.cycle(1, e.code === 'KeyA' ? -1 : 1)
        if (e.code === 'Enter') {
          e.preventDefault()
          this.startMatch()
        }
        return
      }
      unlock()
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.paused) this.closeDialog()
        else if (this.phase !== 'menu' && this.phase !== 'result') this.dialog('pause')
        return
      }
      if (e.code === 'Enter') {
        e.preventDefault()
        if (this.paused || this.phase === 'result') $('#resume').click()
        else if (this.phase === 'menu') this.select()
        return
      }
      if (this.paused || this.phase !== 'live') return
      this.held.add(e.code)
      this.press(e.code)
    })
    window.addEventListener('keyup', (e) => this.held.delete(e.code))
    const interrupt = () => {
      if (!this.paused && ['intro', 'live', 'over'].includes(this.phase)) this.dialog('pause')
    }
    window.addEventListener('blur', interrupt)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) interrupt()
    })
    orientation.addEventListener('change', interrupt)
    const layout = () => {
      interrupt()
      main.classList.toggle('compact', compact.matches)
      if (this.phase === 'map') this.campaign.render()
    }
    compact.addEventListener('change', layout)
    layout()
    this.menu()
  }
  press(code: string) {
    if (this.paused || this.phase !== 'live') return
    if (code === 'KeyH') this.freshGuard = true
    if (code === 'KeyA' || code === 'KeyD') {
      const now = performance.now()
      if (now - this.lastTap[code] < 245) {
        this.queue = code === 'KeyD' ? 'dash' : 'dodge'
        this.buffer = 0.16
        this.lastTap[code] = -1000
      } else this.lastTap[code] = now
    }
    if (code === 'KeyW' || code === 'ArrowUp') this.jump = true
    const m: Record<string, Move> = {
      KeyF: 'punch',
      KeyG: 'kick',
      KeyR: 'special',
      KeyT: 'ultimate',
      Space: 'dodge',
    }
    if (m[code]) {
      this.queue = m[code]
      this.buffer = 0.26
    }
  }
  lastTap = { KeyA: -1000, KeyD: -1000 }
  freshGuard = false
  freeze = 0
  clearInput() {
    this.lastTap = { KeyA: -1000, KeyD: -1000 }
    this.freshGuard = false
    this.freeze = 0
    this.held.clear()
    this.pad.reset()
    this.buffer = 0
    this.queue = undefined
    this.jump = false
  }
  cycle(side: number, dir: number) {
    const id = prefs.pick[side]
    prefs.pick[side] = (id + dir + roster.length) % roster.length
    if (prefs.pick[side] === prefs.pick[1 - side]) prefs.pick[1 - side] = id
    this.select()
  }
  select() {
    this.phase = 'select'
    home.hidden = tools.hidden = modal.hidden = keys.hidden = true
    $('#setup').hidden = false
    this.bg.setTexture(stages[this.arenaId])
    this.fighters = prefs.pick.map((id) => new Fighter(id))
    document
      .querySelectorAll('#stages button')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === prefs.stage)))
    this.fighters.forEach((fighter, i) => {
      const h = fighter.profile,
        panel = $(i ? '#cpu' : '#you')
      names[i] = h.name.toUpperCase()
      colors[i] = h.color
      const who = i ? 'CPU' : 'You'
      panel.style.setProperty('--tint', h.color)
      panel.innerHTML = `<small>${who} / 0${prefs.pick[i] + 1}</small>
      <header><button aria-label="Previous ${who}">‹</button><strong>${h.name}</strong><button aria-label="Next ${who}">›</button></header>
      <b>${h.style}</b>
      <label>Speed<i style="--amount:${h.speed / 3.4}%"></i></label>
      <label>Power<i style="--amount:${h.force * 80}%"></i></label>
      <label>Regen<i style="--amount:${h.regen * 3.5}%"></i></label>
      <em>${h.special}</em><b>${h.perk}</b>`
      panel.querySelectorAll('button').forEach((b, j) => (b.onclick = () => this.cycle(i, j ? 1 : -1)))
    })
    save()
  }
  menu() {
    this.story = false
    this.campaign.shopping = false
    $('#campaign').hidden = true
    $('#story').textContent =
      this.campaign.state.cleared === 8
        ? 'Story • Cleared'
        : this.campaign.state.cleared
          ? 'Continue story'
          : 'Story mode'
    $('#setup').hidden = true
    this.clearInput()
    this.phase = 'menu'
    this.paused = false
    this.bg.setTexture('menu')
    this.physics.world.pause()
    home.hidden = tools.hidden = $('#help').hidden = false
    modal.hidden = keys.hidden = $('#pause').hidden = true
    tools.classList.remove('playing')
    $('#record').textContent =
      prefs.wins + ' wins   /   ' + prefs.losses + ' losses   •   Best streak ' + prefs.best
  }
  startMatch() {
    $('#campaign').hidden = true
    this.roundNumber = 1
    home.hidden = modal.hidden = $('#help').hidden = true
    keys.hidden = tools.hidden = $('#pause').hidden = false
    tools.classList.add('playing')
    $('#setup').hidden = true
    this.bg.setTexture(stages[this.arenaId])
    this.paused = false
    $('#matchInfo').textContent =
      (this.story ? this.campaign.chapter.title : 'Quick fight') + '  /  ' + stages[this.arenaId]
    const preview = $('#stages').children[this.arenaId] as HTMLElement
    main.style.setProperty('--scene', preview.style.backgroundImage)
    this.pts = [0, 0]
    this.round()
  }
  round() {
    this.clearInput()
    this.remaining = 60
    this.wait = 2.15
    this.phase = 'intro'
    this.physics.world.pause()
    this.fighters = prefs.pick.map((id) => new Fighter(id))
    if (this.story) this.fighters = this.campaign.pair
    this.hazard = new Hazard(this.story ? this.campaign.chapter.rival : 0)
    this.fighters.forEach((f, i) => {
      names[i] = f.profile.name.toUpperCase()
      colors[i] = f.profile.color
      this.maxHp[i] = f.hp
    })
    this.ai = new Brain()
    this.sparks = []
    this.notes = []
    this.bodies.forEach((b, i) => b.reset(i ? 840 : 360, 467))
  }
  dialog(kind: 'pause' | 'help' | 'result') {
    this.clearInput()
    this.paused = kind !== 'result'
    this.physics.world.pause()
    tools.hidden = true
    modal.hidden = false
    $('#pad').hidden = true
    const help = kind === 'help',
      end = kind === 'result'
    keys.hidden = !(help || kind === 'pause')
    $('#label').textContent = help
      ? 'Combat guide'
      : end
        ? 'Match complete'
        : 'Round ' + this.roundNumber
    $('h2').textContent = help
      ? 'How to fight'
      : end
        ? this.pts[0] > 1
          ? 'Victory'
          : 'Defeat'
        : 'Paused'
    $('p').innerHTML = help
      ? compact.matches
        ? '<b>Left thumb</b> &nbsp; Hold ← or → to walk. Tap ↑ to jump or hold ↓ to duck. Double-tap → to dash or ← to dodge.<br><br><b>Right thumb</b> &nbsp; Hold Block to guard or tap just before impact to parry. Land two punches, then tap Punch or Kick. Hold ↓ and attack for an uppercut or sweep.<br><br><b>Full power</b> &nbsp; Special needs 40 stamina. Eclipse needs 30 stamina and 35 HP or less, once per round. The buttons light up when ready.'
        : 'A / D move &nbsp; • &nbsp; W jump &nbsp; • &nbsp; S duck under punches<br>F punch &nbsp; • &nbsp; G kick &nbsp; • &nbsp; Hold H to block &nbsp; • &nbsp; Space to dodge<br><br>F F F triple strike &nbsp; • &nbsp; F F G cyclone &nbsp; • &nbsp; S + F uppercut &nbsp; • &nbsp; S + G sweep<br>Double-tap D to dash or A to evade. Press H just before impact to parry.<br>At full power use R (40 stamina) or T below 36 HP (30 stamina, once per round).'
      : end
        ? names[0] +
          ' &nbsp; ' +
          this.pts[0] +
          ' &nbsp; — &nbsp; ' +
          this.pts[1] +
          ' &nbsp; ' +
          names[1] +
          ' &nbsp; • &nbsp; ' +
          levels[this.difficulty]
        : compact.matches
          ? 'Tap Resume when you’re ready.'
          : 'Take a breath. Press Esc to resume.'
    $('#resume').textContent = help ? 'Got it' : end ? 'Rematch' : 'Resume'
    $('#resume').onclick = () => (end ? this.startMatch() : this.closeDialog())
    $('#back').hidden = help
    $('#back').textContent = this.story ? 'Chapters' : 'Main menu'
    if (end && this.story) {
      const victory = this.pts[0] === 2
      const last = this.campaign.selected === chapters.length - 1
      $('#label').textContent = this.campaign.chapter.title
      if (victory && last) $('h2').textContent = 'Crown broken'
      $('p').innerHTML += '<br>' + this.campaign.result
      $('#resume').textContent = victory ? (last ? 'Return to chapters' : 'Next chapter') : 'Retry'
      $('#resume').onclick = () => {
        if (!victory) {
          this.startMatch()
          return
        }
        if (!last) this.campaign.selected++
        this.openMap()
      }
    }
  }
  closeDialog() {
    modal.hidden = true
    $('#pad').hidden = this.phase === 'menu'
    tools.hidden = this.paused = false
    keys.hidden = this.phase === 'menu'
    if (this.phase === 'live') this.physics.world.resume()
  }
  endRound() {
    const w = winner(this.fighters[0].hp, this.fighters[1].hp)
    if (w >= 0) this.pts[w]++
    this.caption = w < 0 ? 'DRAW' : names[w] + ' WINS'
    this.phase = 'over'
    this.clearInput()
    this.wait = 2
    this.physics.world.pause()
    effect('bell', prefs.sound)
    if (this.story && w === 0 && this.fighters[0].hp === this.maxHp[0])
      this.campaign.state.perfect = true
    if (this.story) this.campaign.save()
    if (this.pts.includes(2)) {
      if (this.story) {
        this.campaign.finish(this.pts[0] === 2)
        return
      }
      if (this.pts[0] === 2) {
        prefs.wins++
        prefs.run++
        prefs.best = Math.max(prefs.best, prefs.run)
      } else {
        prefs.losses++
        prefs.run = 0
      }
      save()
    }
  }
  command(): Command {
    const down = (...codes: string[]) => codes.some((code) => this.held.has(code) || this.pad.has(code))
    return {
      walk: Number(down('KeyD', 'ArrowRight')) - Number(down('KeyA', 'ArrowLeft')),
      jump: this.jump,
      low: down('KeyS', 'ArrowDown'),
      guard: down('KeyH') || this.freshGuard,
      parry: this.freshGuard,
      move: this.queue,
    }
  }
  fight(dt: number) {
    this.remaining = Math.max(0, this.remaining - dt)
    const [p, e] = this.bodies
    // Keep the duel side-on even if a jump clears the opponent.
    if (e.center.x - p.center.x < 76) {
      const mid = clamp((p.center.x + e.center.x) / 2, 78, 1122)
      p.x = mid - 77
      e.x = mid - 1
      p.updateCenter()
      e.updateCenter()
    }
    const dist = e.center.x - p.center.x
    const [a, b] = this.fighters
    const commands = [this.command(), this.ai.think(dt, this.difficulty, b, a, dist)]
    this.fighters.forEach((f, i) => {
      const body = this.bodies[i],
        cmd = commands[i],
        dir = i ? -1 : 1
      const ground = body.bottom >= 549
      f.tick(dt)
      const attack = f.control(cmd, ground)
      if (attack) {
        if (!i) {
          this.queue = undefined
          this.ai.observe(attack)
        }
        effect(attack === 'special' || attack === 'ultimate' ? 'power' : 'swing', prefs.sound)
      }
      if (cmd.jump && ground && !f.guard && !f.action && !f.stun && !f.low) body.setVelocityY(-806)
      body.setVelocityX(f.speed(cmd.walk) * dir)
      if (ground && !f.action && !f.stun && body.velocity.x) f.step += dt * 13
      else f.step = 0
    })
    this.jump = this.freshGuard = false
    if ((this.buffer -= dt) <= 0) this.queue = undefined
    // Earlier active attack gets priority on the same frame.
    const first = (a.action?.time || 0) >= (b.action?.time || 0) ? 0 : 1
    for (const i of [first, 1 - first]) {
      const body = this.bodies[1 - i]
      const msg = strike(
        this.fighters[i],
        this.fighters[1 - i],
        dist,
        this.bodies[i].bottom - body.bottom,
      )
      if (!msg) continue
      const x = body.center.x,
        y = body.bottom - 126
      this.notes.push({ x: clamp(x, 110, 1090), y: y - 78, text: msg, life: 0.58 })
      if (this.fighters[1 - i].stun) body.setVelocityX(i ? -300 : 300)
      const parried = msg === 'PERFECT PARRY'
      if (this.story) {
        const stats = this.campaign.state
        if (parried && i === 1) stats.parries++
        if (i === 0) stats.bestCombo = Math.max(stats.bestCombo, a.streak)
      }
      effect(parried ? 'bell' : msg === 'BLOCK' ? 'guard' : 'hit', prefs.sound)
      if (parried) this.bodies[i].setVelocityX(0)
      if (msg === 'RISING FIST' || msg === 'INFERNO KICK') body.setVelocityY(-480)
      this.freeze = parried ? 0.092 : msg === 'BLOCK' ? 0.02 : msg === 'ECLIPSE' ? 0.135 : 0.052
      this.physics.world.pause()
      if (msg !== 'BLOCK') this.cameras.main.shake(85, 0.004)
      for (let j = 0; j < 22; j++)
        this.sparks.push({
          x,
          y,
          vx: Math.random() * 800 - 400,
          vy: Math.random() * 740 - 450,
          life: 0.14 + Math.random() * 0.19,
          color: parried ? '#ffdd67' : j % 2 ? colors[i] : '#fff7c1',
        })
    }
    if (this.story && this.campaign.boss) {
      const event = this.hazard.tick(dt, this.campaign.chapter.rival, a, b, p.center.x, 550 - p.bottom)
      if (event === 'warning') effect('power', prefs.sound)
      else if (event) {
        this.notes.push({ x: clamp(p.center.x, 100, 1100), y: p.bottom - 204, text: event, life: 0.56 })
        effect(event === 'EVADED' ? 'swing' : 'hit', prefs.sound)
      }
    }
    if (!a.hp || !b.hp || !this.remaining) this.endRound()
  }
  update(_: number, delta: number) {
    if (this.paused) return
    const dt = Math.min(delta / 1000, 0.05)
    if (this.phase === 'live' && this.freeze > 0) {
      this.freeze = Math.max(0, this.freeze - dt)
      if (!this.freeze) this.physics.world.resume()
      return
    }
    this.elapsed += dt
    if (this.phase === 'live') this.fight(dt)
    else if (this.phase === 'intro' && (this.wait -= dt) <= 0) {
      this.phase = 'live'
      this.physics.world.resume()
      effect('bell', prefs.sound)
    } else if (this.phase === 'over' && (this.wait -= dt) <= 0) {
      if (this.pts.includes(2)) {
        this.phase = 'result'
        this.dialog('result')
      } else {
        this.roundNumber++
        this.round()
      }
    }
    this.paint(dt)
  }
  paint(dt: number) {
    const c = this.surface
    c.clearRect(0, 0, 1200, 675)
    weather(c, this.phase === 'menu' ? 0 : this.arenaId, this.elapsed)
    if (this.phase === 'menu') return
    if (this.phase === 'map') {
      c.save()
      c.translate(1003, 432)
      c.scale(1.54, 1.54)
      drawFighter(c, this.fighters[1], 0, 0, -1, this.elapsed, false)
      c.restore()
      return
    }
    if (this.phase === 'select') {
      this.fighters.forEach((f, i) => {
        c.save()
        const shift = compact.matches && !orientation.matches ? 72 : 0
        c.translate(i ? 827 - shift : 373 + shift, 413)
        c.scale(1.49, 1.49)
        drawFighter(c, f, 0, 0, i ? -1 : 1, this.elapsed, false)
        c.restore()
      })
      return
    }
    if (this.story && this.campaign.boss) hazardArt(c, this.hazard)
    this.bodies.forEach((b, i) =>
      drawFighter(c, this.fighters[i], b.center.x, b.bottom, i ? -1 : 1, this.elapsed, b.bottom < 547),
    )
    this.sparks = this.sparks.filter((p) => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += dt * 900
      c.strokeStyle = p.color
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(p.x, p.y)
      c.lineTo(p.x + p.vx * 0.034, p.y + p.vy * 0.034)
      c.stroke()
      return (p.life -= dt) > 0
    })
    const text = (
      s: string,
      x: number,
      y: number,
      size: number,
      color = '#fff3d4',
      align: CanvasTextAlign = 'center',
    ) => {
      c.font =
        size > 22
          ? 'italic 900 ' + size + 'px "Barlow Condensed",sans-serif'
          : '700 ' + size + 'px Barlow,sans-serif'
      c.textAlign = align
      c.fillStyle = color
      c.fillText(s, x, y)
    }
    const touch = compact.matches
    const shade = c.createLinearGradient(0, 0, 0, 163)
    shade.addColorStop(0, '#090812fa')
    shade.addColorStop(1, '#09081200')
    c.fillStyle = shade
    c.fillRect(0, 0, 1200, 163)
    this.fighters.forEach((f, i) => {
      const x = i ? 1150 : 50,
        dir = i ? -1 : 1,
        align = i ? 'right' : 'left'
      text(
        names[i] +
          (i ? (this.story && this.campaign.boss ? '   /   BOSS' : '   /   CPU') : '   /   YOU'),
        x,
        47,
        touch ? 37 : 31,
        '#fff4de',
        align,
      )
      for (let n = 0; n < 2; n++) {
        c.save()
        c.translate(x + dir * (426 + n * 26), 37)
        c.rotate(0.785)
        c.fillStyle = n < this.pts[i] ? '#ffdb72' : '#ffffff3a'
        c.fillRect(-7, -7, 14, 14)
        c.restore()
      }
      c.fillStyle = '#160f1e'
      c.fillRect(x, 58, 470 * dir, 24)
      c.fillRect(x, 87, 285 * dir, 9)
      c.fillStyle = colors[i]
      c.fillRect(x, 58, ((470 * f.hp) / this.maxHp[i]) * dir, 24)
      c.fillStyle = '#ffe59d'
      c.fillRect(x, 87, 2.85 * f.stamina * dir, 9)
      text(f.hp + ' HP', x + dir * (touch ? 285 : 216), 43, touch ? 29 : 16, '#fff', align)
      const eclipse = f.hp <= 35 && !f.usedUltimate && f.power === 100 && f.stamina >= 30
      const ready = f.power === 100 && f.stamina >= 40
      if (touch) {
        if (!i) this.pad.ready(ready, eclipse)
        c.fillStyle = '#18131fde'
        c.fillRect(x, 101, dir * 470, 35)
        text('STA ' + Math.floor(f.stamina), x + dir * 8, 128, 28, '#ffe6bd', align)
        text('POWER ' + f.power + '%', x + dir * 313, 128, 28, ready ? '#fff186' : '#ffffff', align)
      } else {
        text('STAMINA ' + Math.floor(f.stamina), x, 117, 14, '#ffe6bd', align)
        if (!i && eclipse) text('[T] ECLIPSE', 600, 143, 25, '#fff1ac')
        text(
          (i ? '' : '[R] ') +
            f.profile.special.toUpperCase() +
            (ready ? ' READY' : '  ' + f.power + '%'),
          x,
          586,
          17,
          ready ? '#fff186' : colors[i],
          align,
        )
      }
      const barY = touch ? 137 : 596
      c.fillStyle = '#403043'
      c.fillRect(x, barY, (touch ? 470 : 310) * dir, 7)
      c.fillStyle = ready ? '#fff186' : colors[i]
      c.fillRect(x, barY, (touch ? 4.7 : 3.1) * f.power * dir, 7)
    })
    text(String(Math.ceil(this.remaining)), 600, 75, 69)
    text('ROUND ' + this.roundNumber, 600, touch ? 111 : 103, touch ? 26 : 16)
    this.notes = this.notes.filter((p) => {
      p.y -= dt * 65
      c.lineWidth = 5
      c.strokeStyle = '#190e1c'
      c.font = 'italic 900 30px "Barlow Condensed"'
      c.strokeText(p.text, p.x, p.y)
      text(p.text, p.x, p.y, 30)
      return (p.life -= dt) > 0
    })
    if (this.phase === 'intro' || this.phase === 'over') {
      c.fillStyle = '#110e1bec'
      c.fillRect(0, 228, 1200, 119)
      text(
        this.phase === 'over'
          ? this.caption
          : this.wait > 0.72
            ? 'ROUND ' + this.roundNumber
            : 'FIGHT!',
        600,
        314,
        82,
      )
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'arena',
  width: 1200,
  height: 675,
  scene: Arena,
  banner: false,
  audio: { noAudio: true },
  // All input comes from DOM buttons and the shared keyboard handler.
  input: { touch: false, mouse: false, keyboard: false },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 2060 } } },
})
