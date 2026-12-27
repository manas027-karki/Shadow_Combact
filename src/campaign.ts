import {
  buy,
  chapters,
  upgrades,
  level,
  prices,
  badges,
  restore,
  saveKey,
  duel,
  fresh,
  reward,
} from './story.ts'
import { stages } from './roster.ts'
const el = (id: string) => document.getElementById(id)!
const number = (i: number) => String(i + 1).padStart(2, '0')
export class Campaign {
  state = fresh()
  selected = 0
  shopping = false
  result = ''
  constructor() {
    try {
      this.state = restore(localStorage.getItem(saveKey))
    } catch {
      el('warning').hidden = false
    }
    this.selected = Math.min(this.state.cleared, chapters.length - 1)
  }
  save() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(this.state))
    } catch {
      el('warning').hidden = false
    }
  }
  get chapter() {
    return chapters[this.selected]
  }
  get boss() {
    return this.chapter.rival >= 6
  }
  get pair() {
    return duel(this.state, this.selected)
  }
  connect(refresh: () => void) {
    el('prev').onclick = () => {
      this.state.hero = (this.state.hero + 5) % 6
      this.save()
      refresh()
    }
    el('next').onclick = () => {
      this.state.hero = (this.state.hero + 1) % 6
      this.save()
      refresh()
    }
    el('forge').onclick = () => {
      this.shopping = !this.shopping
      this.render()
    }
    chapters.forEach((ch, i) => {
      const b = document.createElement('button')
      b.onclick = () => {
        this.selected = i
        refresh()
      }
      el('route').append(b)
    })
  }
  finish(win: boolean) {
    const { coins, xp, first, promoted } = reward(this.state, this.selected, win)
    this.save()
    const bonus =
      first && this.selected === chapters.length - 1
        ? 'The crown shatters. Every lantern in the valley burns again.'
        : first
          ? 'Chapter ' + number(this.selected + 1) + ' unlocked'
          : win
            ? 'Replay complete'
            : 'Visit the shop or try again'
    this.result =
      '+' +
      coins +
      ' coins &nbsp; • &nbsp; +' +
      xp +
      ' XP' +
      (promoted ? ' &nbsp; • &nbsp; Level ' + level(this.state) : '') +
      '<br>' +
      bonus
  }
  render(receipt = '') {
    const p = this.state,
      c = this.chapter,
      lv = level(p)
    el('map').hidden = this.shopping
    el('shop').hidden = !this.shopping
    el('forge').textContent = this.shopping ? '‹ Chapters' : 'Upgrade shop'
    el('rank').innerHTML =
      `LV ${lv} &nbsp; • &nbsp; ${lv === 10 ? 'MAX' : (p.xp % 120) + ' / 120 XP'}<i style="--w:${lv === 10 ? 100 : (p.xp % 120) / 1.2}%"></i>`
    el('gold').textContent = '◆ ' + p.coins + ' coins'
    if (this.shopping) {
      el('items').innerHTML = upgrades
        .map((u, i) => {
          const rank = p.ranks[i],
            cost = prices[rank]
          return `<section><svg viewBox="0 0 32 32"><path d="${u.icon}"/></svg><b>${u.name}</b>
        <span>${u.info}</span><small>Rank ${rank} / 4</small><i style="--w:${rank * 25}%"></i>
        <button ${!cost || cost > p.coins ? 'disabled' : ''}>${cost ? 'Buy • ' + cost + ' coins' : 'Max rank'}</button></section>`
        })
        .join('')
      el('items')
        .querySelectorAll('button')
        .forEach(
          (b, i) =>
            (b.onclick = () => {
              if (buy(p, i)) {
                this.save()
                this.render(upgrades[i].name + ' upgraded to rank ' + p.ranks[i])
              }
            }),
        )
      el('receipt').textContent =
        receipt || 'First clears earn extra coins. Replay any cleared chapter to earn more.'
      el('badges').innerHTML = badges(p)
        .map(
          ([name, earned]) =>
            `<span class="${earned ? 'earned' : ''}">${earned ? '✓ ' : ''}${name}</span>`,
        )
        .join('')
      return
    }
    el('route')
      .querySelectorAll('button')
      .forEach((button, i) => {
        const ch = chapters[i],
          boss = ch.rival >= 6,
          done = i < p.cleared
        button.disabled = i > p.cleared
        button.setAttribute('aria-pressed', String(i === this.selected))
        button.className = done ? 'cleared' : boss ? 'boss' : ''
        button.innerHTML = `<em>${number(i)}</em><span>${ch.title}<small>${boss ? 'Boss • ' : ''}${done ? 'Cleared' : button.disabled ? 'Locked' : 'Available'}</small></span>`
      })
    const [a, b] = this.pair
    el('hero').innerHTML =
      `<small>Fighter • ${a.hp} HP</small><b style="color:${a.profile.color}">${a.profile.name}</b><small>${a.profile.special}</small>`
    el('foe').innerHTML = `<b>${b.profile.name}</b><small>${b.profile.style} • ${b.hp} HP</small>`
    el('place').textContent =
      (this.boss ? 'Boss ' : 'Chapter ') + number(this.selected) + '  /  ' + stages[c.stage]
    el('chapter').textContent = c.title
    el('blurb').textContent = c.story
    el('tip').textContent = document.querySelector('main.compact')
      ? c.tip
          .replace('S + G', '↓ + Kick')
          .replace(/\bG\b/g, 'Kick')
          .replace(/\bH\b/g, 'Block')
          .replace(/\bD\b/g, '→')
      : c.tip
    const replay = this.selected < p.cleared
    el('battle').textContent =
      (replay ? 'Replay' : 'Fight') + '   +' + (replay ? 55 : this.boss ? 210 : 125) + ' coins'
  }
}
