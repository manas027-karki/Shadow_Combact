import Phaser from 'phaser'
import '@fontsource/barlow-condensed/latin-900-italic.css'
import '@fontsource/barlow/latin-700.css'
import { Brain, Fighter, clamp, strike, winner, type Command, type Move } from './combat'
import { landscape, drawFighter } from './art'
import { effect, unlock } from './sound'

const $ = (s: string) => document.querySelector<HTMLElement>(s)!
const home = $('#home'),
  modal = $('#modal'),
  tools = $('#tools'),
  keys = $('#keys')
const levels = ['Easy', 'Normal', 'Hard']
const colors = ['#38ebd2', '#ff593e']
const names = ['KAI', 'REN']
const prefs = { level: 1, sound: true, wins: 0, losses: 0, best: 0, run: 0 }
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('shadowCombat.v1') || '{}'))
} catch {}
function save() {
  try {
    localStorage.setItem('shadowCombat.v1', JSON.stringify(prefs))
  } catch {}
}
type Phase = 'menu' | 'intro' | 'live' | 'over' | 'result'
type Body = Phaser.Physics.Arcade.Body
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string }
class Arena extends Phaser.Scene {
  phase: Phase = 'menu'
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
  create() {
    for (const name of ['menu', 'stage', 'actors']) {
      const tex = this.textures.createCanvas(name, 1200, 675)!
      if (name === 'actors') this.surface = tex.context
      else landscape(tex.context, name === 'menu')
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
    $('#start').onclick = () => this.startMatch()
    $('#back').onclick = () => this.menu()
    $('#help').onclick = () => this.dialog('help')
    $('#pause').onclick = () => this.dialog('pause')
    const audio = () => ($('#sound').innerText = prefs.sound ? 'Sound on' : 'Sound off')
    audio()
    $('#sound').onclick = () => {
      prefs.sound = !prefs.sound
      audio()
      save()
    }
    window.addEventListener('pointerdown', () => {
      unlock()
      effect('click', prefs.sound)
    })
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
      if (e.repeat) return
      unlock()
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.paused) this.closeDialog()
        else if (this.phase !== 'menu' && this.phase !== 'result') this.dialog('pause')
        return
      }
      if (e.code === 'Enter') {
        e.preventDefault()
        if (this.paused || this.phase === 'result') $('#resume').click()
        else if (this.phase === 'menu') this.startMatch()
        return
      }
      if (this.paused || this.phase !== 'live') return
      this.held.add(e.code)
      if (e.code === 'KeyH') this.freshGuard = true
      if (e.code === 'KeyA' || e.code === 'KeyD') {
        const now = performance.now()
        if (now - this.lastTap[e.code] < 245) {
          this.queue = e.code === 'KeyD' ? 'dash' : 'dodge'
          this.buffer = 0.16
          this.lastTap[e.code] = -1000
        } else this.lastTap[e.code] = now
      }
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.jump = true
      const m: Record<string, Move> = {
        KeyF: 'punch',
        KeyG: 'kick',
        KeyR: 'special',
        KeyT: 'ultimate',
        Space: 'dodge',
      }
      if (m[e.code]) {
        this.queue = m[e.code]
        this.buffer = 0.26
      }
    })
    window.addEventListener('keyup', (e) => this.held.delete(e.code))
    window.addEventListener('blur', () => {
      if (!this.paused && this.phase !== 'menu' && this.phase !== 'result') this.dialog('pause')
    })
    this.menu()
  }
  lastTap = { KeyA: -1000, KeyD: -1000 }
  freshGuard = false
  freeze = 0
  clearInput() {
    this.lastTap = { KeyA: -1000, KeyD: -1000 }
    this.freshGuard = false
    this.freeze = 0
    this.held.clear()
    this.queue = undefined
    this.jump = false
  }
  menu() {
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
    home.hidden = modal.hidden = $('#help').hidden = true
    keys.hidden = tools.hidden = $('#pause').hidden = false
    tools.classList.add('playing')
    this.bg.setTexture('stage')
    this.paused = false
    this.pts = [0, 0]
    this.round()
  }
  round() {
    this.clearInput()
    this.remaining = 60
    this.wait = 2.15
    this.phase = 'intro'
    this.physics.world.pause()
    this.fighters = [new Fighter(), new Fighter()]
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
    const help = kind === 'help',
      end = kind === 'result'
    keys.hidden = !(help || kind === 'pause')
    $('#label').textContent = help
      ? 'Ember Pass'
      : end
        ? 'Match complete'
        : 'Round ' + (this.pts[0] + this.pts[1] + 1)
    $('h2').textContent = help
      ? 'How to fight'
      : end
        ? this.pts[0] > 1
          ? 'Victory'
          : 'Defeat'
        : 'Paused'
    $('p').innerHTML = help
      ? 'A / D move &nbsp; • &nbsp; W jump &nbsp; • &nbsp; S duck under punches<br>F punch &nbsp; • &nbsp; G kick &nbsp; • &nbsp; Hold H to block &nbsp; • &nbsp; Space to dodge<br><br>F F F triple strike &nbsp; • &nbsp; F F G cyclone &nbsp; • &nbsp; S + F uppercut &nbsp; • &nbsp; S + G sweep<br>Double-tap D to dash or A to evade. Press H just before impact to parry.<br>At full power use R (40 stamina) or T below 36 HP (30 stamina, once per round).'
      : end
        ? 'Kai &nbsp; ' +
          this.pts[0] +
          ' &nbsp; — &nbsp; ' +
          this.pts[1] +
          ' &nbsp; Ren &nbsp; • &nbsp; ' +
          levels[prefs.level]
        : 'Take a breath. Press Esc to resume.'
    $('#resume').textContent = help ? 'Got it' : end ? 'Rematch' : 'Resume'
    $('#resume').onclick = () => (end ? this.startMatch() : this.closeDialog())
    $('#back').hidden = help
  }
  closeDialog() {
    modal.hidden = true
    tools.hidden = this.paused = false
    keys.hidden = this.phase === 'menu'
    if (this.phase === 'live') this.physics.world.resume()
  }
  endRound() {
    const w = winner(this.fighters[0].hp, this.fighters[1].hp)
    if (w >= 0) this.pts[w]++
    this.caption = w < 0 ? 'DRAW' : names[w] + ' WINS'
    this.phase = 'over'
    this.wait = 2
    this.physics.world.pause()
    effect('bell', prefs.sound)
    if (this.pts.includes(2)) {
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
    const down = (...codes: string[]) => codes.some((code) => this.held.has(code))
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
    const commands = [this.command(), this.ai.think(dt, prefs.level, b, a, dist)]
    this.fighters.forEach((f, i) => {
      const body = this.bodies[i],
        cmd = commands[i],
        dir = i ? -1 : 1
      const ground = body.bottom >= 549
      f.tick(dt)
      const attack = f.control(cmd, ground)
      if (attack) {
        if (!i) this.queue = undefined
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
      effect(parried ? 'bell' : msg === 'BLOCK' ? 'guard' : 'hit', prefs.sound)
      if (parried) this.bodies[i].setVelocityX(0)
      if (msg === 'RISING FIST') body.setVelocityY(-480)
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
      } else this.round()
    }
    this.paint(dt)
  }
  paint(dt: number) {
    const c = this.surface
    c.clearRect(0, 0, 1200, 675)
    for (let i = 0; i < 48; i++) {
      const t = this.elapsed
      c.save()
      c.translate(
        1200 - ((i * 87 + t * (40 + i)) % 1220),
        ((i * 137 + t * 35) % 630) + Math.sin(i + t * 1.7) * 19,
      )
      c.rotate(i + t)
      c.fillStyle = i % 3 ? '#ffae53aa' : '#f32b19ce'
      c.fillRect(0, 0, (i % 8) + 3, 3)
      c.restore()
    }
    if (this.phase === 'menu') return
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
    const shade = c.createLinearGradient(0, 0, 0, 163)
    shade.addColorStop(0, '#090812fa')
    shade.addColorStop(1, '#09081200')
    c.fillStyle = shade
    c.fillRect(0, 0, 1200, 163)
    this.fighters.forEach((f, i) => {
      const x = i ? 1150 : 50,
        dir = i ? -1 : 1,
        align = i ? 'right' : 'left'
      text(i ? 'REN   /   CPU' : 'KAI   /   YOU', x, 47, 31, '#fff4de', align)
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
      c.fillRect(x, 58, 4.7 * f.hp * dir, 24)
      c.fillStyle = '#ffe59d'
      c.fillRect(x, 87, 2.85 * f.stamina * dir, 9)
      text(f.hp + ' HP', x + dir * 164, 43, 16, '#fff', align)
      text('STAMINA ' + Math.floor(f.stamina), x, 117, 14, '#ffe6bd', align)
      if (i === 0 && f.hp <= 35 && !f.usedUltimate && f.power === 100 && f.stamina >= 30) {
        text('[T] ECLIPSE', 600, 143, 25, '#fff1ac')
      }
      const ready = f.power === 100 && f.stamina >= 40
      text(
        ready ? (i ? 'SPECIAL READY' : '[R] SPECIAL READY') : 'SPECIAL  ' + f.power + '%',
        x,
        586,
        17,
        ready ? '#fff186' : colors[i],
        align,
      )
      c.fillStyle = '#403043'
      c.fillRect(x, 596, 310 * dir, 7)
      c.fillStyle = ready ? '#fff186' : colors[i]
      c.fillRect(x, 596, 3.1 * f.power * dir, 7)
    })
    text(String(Math.ceil(this.remaining)), 600, 75, 69)
    text('ROUND ' + (this.pts[0] + this.pts[1] + 1), 600, 103, 16)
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
            ? 'ROUND ' + (this.pts[0] + this.pts[1] + 1)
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
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 2060 } } },
})
