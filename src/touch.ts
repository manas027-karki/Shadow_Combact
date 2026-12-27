// Each contact owns its action until it lifts, slides off the direction pad or is cancelled.
export class Contacts {
  private owners = new Map<number, string>()
  has(key: string) {
    for (const value of this.owners.values()) if (value === key) return true
    return false
  }
  set(id: number, key?: string) {
    const old = this.owners.get(id)
    if (old === key) return {}
    this.owners.delete(id)
    const up = old && !this.has(old) ? old : undefined
    const down = key && !this.has(key) ? key : undefined
    if (key) this.owners.set(id, key)
    return { up, down }
  }
  reset() {
    this.owners.clear()
  }
}

export function connectPad(press: (code: string) => void) {
  const pad = document.querySelector<HTMLElement>('#pad')!
  const directions = document.querySelector<HTMLElement>('#directions')!
  const buttons = Array.from(pad.querySelectorAll<HTMLButtonElement>('button'))
  const contacts = new Contacts()
  const sliding = new Set<number>()
  const buttonFor = (key: string) => buttons.find((b) => b.dataset.key === key)!
  function update(id: number, code?: string) {
    const { up, down } = contacts.set(id, code)
    if (up) buttonFor(up).classList.remove('held')
    if (down) {
      buttonFor(down).classList.add('held')
      press(down)
    }
  }
  function release(e: PointerEvent) {
    sliding.delete(e.pointerId)
    update(e.pointerId)
  }
  pad.addEventListener('pointerdown', (e) => {
    const button = (e.target as Element).closest('button')
    if (!button || e.button !== 0) return
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    if (directions.contains(button)) sliding.add(e.pointerId)
    update(e.pointerId, button.dataset.key)
  })
  pad.addEventListener('pointermove', (e) => {
    if (!sliding.has(e.pointerId)) return
    const button = document.elementFromPoint(e.clientX, e.clientY)?.closest('button')
    update(e.pointerId, button && directions.contains(button) ? button.dataset.key : undefined)
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    pad.addEventListener(type, release)
  pad.addEventListener('contextmenu', (e) => e.preventDefault())
  const specialButton = buttonFor('KeyR')
  const ultimateButton = buttonFor('KeyT')
  return {
    has: (key: string) => contacts.has(key),
    reset() {
      contacts.reset()
      sliding.clear()
      buttons.forEach((b) => b.classList.remove('held'))
    },
    ready(special: boolean, ultimate: boolean) {
      specialButton.classList.toggle('ready', special)
      ultimateButton.classList.toggle('ready', ultimate)
    },
  }
}
