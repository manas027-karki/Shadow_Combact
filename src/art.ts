import { Fighter, moves, clamp } from './combat'
type C = CanvasRenderingContext2D
const ink = '#100f19',
  red = '#ff4129',
  jade = '#38ebd2'
function path(c: C, col: string, d: string) {
  c.fillStyle = col
  c.fill(new Path2D(d))
}
function disk(c: C, col: string, x: number, y: number, r: number) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fill()
}
function line(c: C, col: string, w: number, ...p: number[]) {
  c.beginPath()
  c.strokeStyle = col
  c.lineWidth = w
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.stroke()
}
export function landscape(c: C, menu: boolean) {
  let seed = 2321
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = c.createLinearGradient(0, 0, 0, 610)
  ;['#922135', '#ef4932', '#ff9450', '#ffcb80', '#ef7647'].forEach((s, i) => sky.addColorStop(i / 4, s))
  c.fillStyle = sky
  c.fillRect(0, 0, 1200, 675)
  const sx = menu ? 863 : 600
  c.shadowColor = '#ffb849'
  c.shadowBlur = 55
  disk(c, '#ffedb4', sx, menu ? 269 : 271, menu ? 199 : 112)
  c.shadowBlur = 0
  for (let i = 0; i < 64; i++) {
    let x = rand() * 1250,
      y = rand() * 315,
      w = rand() * 300
    path(c, '#ffda8f32', `M${x} ${y} l${w} -5 l-60 4 l99 1 Z`)
  }
  for (let i = 0; i < 13; i++) {
    c.save()
    c.translate(sx - 175 + rand() * 180, 123 + rand() * 115)
    c.scale(0.38 + rand() * 0.7, 0.6)
    path(c, '#402032', 'M-12 -6 Q-4 -6 0 0 Q4 -6 14 -8 Q4 -3 0 4 Z')
    c.restore()
  }
  function pine(x: number, y: number, h: number, col: string) {
    line(c, col, h * 0.028, x, y, x, y - h)
    for (let i = 0; i < 20; i++) {
      let t = i / 22,
        w = (0.04 + t * 0.18) * h * (0.55 + rand() * 0.6),
        a = y - h + h * t
      path(c, col, `M${x} ${a - 6} l${w} ${w * 0.7} l${-w} ${-w * 0.23} l${-w * 0.9} ${w * 0.16} Z`)
    }
  }
  ;['#d56044', '#a63c3a', '#6c2734', '#391929'].forEach((col, i) => {
    let y = 0
    for (let x = 0; x <= 1210; x += 4) {
      y = y * 0.92 + rand() * 13 - 6
      const a =
        282 +
        i * 67 +
        Math.sin(x / 111 + i * 9) * 37 +
        Math.cos(x / 53 + i) * 16 +
        y -
        Math.abs(x - 600) * 0.1
      c.fillStyle = col
      c.fillRect(x, a, 5, 675 - a)
      if (i > 1 && rand() < 0.52) pine(x, a + 8, rand() * (i === 3 ? 75 : 31), col)
    }
    for (let j = 0; j < 13; j++) {
      let y = 315 + i * 58 + rand() * 70
      path(c, '#ffa77928', `M${rand() * 1200 - 260} ${y} l550 -11 l-200 10 l340 0 Z`)
    }
  })
  // Tiered temple
  c.save()
  c.translate(948, 400)
  line(c, '#381829', 4, 0, 0, 0, -211)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(0, -151 + i * 42)
    c.scale(0.69 + i * 0.14, 1)
    path(c, '#391929', 'M-34 52V7H-54L-60 1L-81 -14Q-37 0 0 -34Q33 -2 81 -14L65 2L49 6H34V52Z')
    for (let j = -2; j <= 2; j++) {
      c.fillStyle = '#ff9652'
      c.fillRect(j * 12 - 2, 12, 4, 9)
    }
    c.restore()
  }
  c.restore()
  // Shrine gate and bridge
  for (const x of [78, 279]) {
    line(c, '#241320', 21, x, 552, x + (x === 78 ? 16 : -16), 196)
    line(c, '#100f19', 33, x, 552, x, 475)
  }
  path(
    c,
    '#221122',
    'M0 167 Q177 202 354 167 L332 193 Q180 221 26 193 Z M32 233 H326 V247 H32 Z M169 195 H189 V247 H169 Z',
  )
  for (let x = 0; x < 1240; x += 108) {
    c.fillStyle = '#1b111d'
    c.fillRect(x, 471, 13, 90)
    disk(c, '#1b111d', x + 6, 470, 10)
  }
  for (const y of [482, 508]) line(c, '#1b111d', 9, 0, y, 1200, y)
  c.fillStyle = ink
  c.fillRect(0, 550, 1200, 126)
  for (let i = 0; i < 230; i++) {
    const x = rand() * 1200,
      y = 550 + rand() * 68
    line(c, '#51223366', rand() * 3, x, y, x + rand() * 110, y)
  }
  line(c, '#ee5535', 3, 0, 550, 1200, 550)
  for (let i = 0; i < 29000; i++) {
    c.fillStyle = rand() < 0.5 ? '#1c0f1d10' : '#ffefb316'
    c.fillRect(rand() * 1200, rand() * 670, 1.5, 1.5)
  }
  if (menu) {
    const g = c.createLinearGradient(0, 0, 805, 0)
    g.addColorStop(0, '#0d0d16')
    g.addColorStop(0.53, '#100e19f5')
    g.addColorStop(1, '#130b1a00')
    c.fillStyle = g
    c.fillRect(0, 0, 1200, 675)
    portrait(c)
  }
}
function portrait(c: C) {
  // Original ink portrait, layered scarf, lacquered armour and sword
  path(
    c,
    ink,
    'M838 221 Q799 144 859 129 Q844 90 873 65 Q861 105 900 125 Q970 156 1010 97 Q1003 146 957 158 Q1062 121 1122 167 Q1042 136 986 178 Q1081 144 1145 197 Q1050 158 982 204 Q923 245 876 202 Z',
  )
  path(c, '#441127', 'M863 179 Q919 109 1010 163 Q939 143 899 182 Z')
  path(c, red, 'M821 169 L851 153 L891 190 L848 214 Z')
  path(
    c,
    ink,
    'M732 251 Q738 156 845 172 Q937 181 923 301 L950 364 L1068 421 L1210 625 V680 H557 L639 477 L766 383 L752 335 L725 310 L730 279 L693 314 L727 251 L699 277Z',
  )
  path(
    c,
    '#2b1d2b',
    'M737 242 Q760 164 853 183 L806 195 L860 190 L773 225 L787 208 Z M777 250 L881 203 L810 246 L899 223 L837 253 Z',
  )
  path(c, '#ff642a', 'M720 248 Q808 229 920 247 L925 272 Q820 244 729 267 Z')
  path(c, '#b62229', 'M730 257 L863 242 L789 254 L920 258 L926 274 L808 261 L727 270 Z')
  path(
    c,
    red,
    'M912 254 Q990 215 1055 260 T1220 218 V285 Q1144 325 1053 282 T913 269 M918 270 Q991 246 1039 312 Q1084 370 1215 306 Q1104 403 1027 329 Q984 273 918 280',
  )
  path(c, '#ffecac', 'M738 274 L795 287 L752 287 Z')
  path(c, red, 'M750 276 L768 281 L756 287 Z')
  path(c, '#352333', 'M727 304 L823 278 L771 309 L803 305 L744 330 Z M742 338 L855 296 L766 354 Z')
  path(c, '#ae1c29', 'M741 354 L932 319 L976 379 L911 428 L799 454 L750 400 Z')
  path(
    c,
    red,
    'M730 350 L933 313 L954 341 L801 368 L884 367 L749 392 Z M759 407 L963 351 L896 390 L780 430 Z',
  )
  path(c, ink, 'M823 483 L890 403 L1029 370 L1111 421 L1204 572 V681 H731 Z')
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(i * 20, i * 51)
    path(c, '#30202e', 'M856 459 L907 406 L1027 381 L1106 421 L1116 456 L1024 427 L911 450 L862 480 Z')
    path(c, '#160f1b', 'M866 456 L914 416 L1025 393 L1105 426 L1111 448 L1025 418 L902 447 Z')
    line(c, '#ca4332', 3, 892, 422, 1025, 383, 1088, 412)
    for (let j = 0; j < 5; j++) disk(c, '#753038', 934 + j * 17, 423 - j * 4, 4)
    c.restore()
  }
  path(c, '#37202d', 'M775 434 L719 530 L801 456 L739 623 L860 446 L799 491 L857 411 Z')
  path(c, ink, 'M659 456 L617 571 L534 632 L510 680 H784 L724 581 L756 491 Z')
  // Diagonal sword grip
  c.save()
  c.translate(699, 577)
  c.rotate(0.63)
  c.fillStyle = ink
  c.fillRect(-245, -19, 600, 39)
  c.fillStyle = '#f69753'
  c.fillRect(-246, -20, 9, 41)
  for (let i = -227; i < -20; i += 24) path(c, '#904034', `M${i} 0 l11 -11 l11 11 l-11 11Z`)
  c.fillStyle = ink
  c.fillRect(-13, -75, 23, 150)
  line(c, '#e96b36', 4, -13, -76, -13, 75)
  line(c, '#fff4ae', 6, 15, -16, 342, -16)
  c.restore()
  path(c, ink, 'M568 518 L587 481 L609 477 L674 517 L679 545 L645 594 L590 574 Z')
  for (let i = 0; i < 4; i++)
    line(
      c,
      '#512535',
      5,
      580 + i * 19,
      507 + i * 12,
      594 + i * 19,
      486 + i * 12,
      606 + i * 19,
      489 + i * 12,
    )
}

export function drawFighter(
  c: C,
  f: Fighter,
  x: number,
  y: number,
  dir: number,
  time: number,
  air: boolean,
) {
  const color = dir === 1 ? jade : red
  c.save()
  c.translate(x, 550)
  c.scale(1, 0.09)
  disk(c, '#0008', 0, 0, 90)
  c.restore()
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  if (f.hp <= 0) {
    c.translate(33, -18)
    c.rotate(-1.4)
    c.scale(0.65, 0.65)
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const a = f.action,
    k = a?.type,
    t = a?.time || 0
  const s = k
    ? clamp(1 - Math.abs(t - moves[k].wind - 0.04) / (t < moves[k].wind ? 0.16 : 0.24), 0, 1)
    : 0
  const kick = k === 'kick' ? s : 0,
    punch = k === 'punch' ? s : 0,
    special = k === 'special' ? s : 0
  const evade = k === 'dodge',
    stagger = !!f.stun,
    guard = f.guard
  const h = -87 + (f.low ? 50 : evade ? 27 : air ? -8 : Math.sin(time * 4) * 3) + Math.sin(f.step) * 5
  const lean = stagger ? -33 : evade ? -21 : 14 + 20 * punch - 29 * kick + 24 * special
  const neck = h - 67 + (f.low ? 15 : 0) + kick * 20
  const walk = air ? 0 : Math.sin(f.step)
  if (evade) c.globalAlpha = 0.58
  const base = f.flash && f.hp > 0 ? '#fff7cf' : ink
  function limb(
    x: number,
    y: number,
    u: number,
    v: number,
    r: number,
    b: number,
    w: number,
    foot = false,
  ) {
    line(c, base, w, x, y, u, v)
    line(c, base, w * 0.78, u, v, r, b)
    line(c, '#382839', 3, x - 4, y, u - 5, v - 5)
    line(c, color, 5, r + (u - r) * 0.26, b + (v - b) * 0.26, r + (u - r) * 0.36, b + (v - b) * 0.36)
    if (foot) line(c, base, 15, r - 4, b, r + 15, b - 1)
    else disk(c, base, r, b, 13)
  }
  limb(
    -7,
    h,
    -47 + walk * 18,
    h + 37,
    -57 + walk * 30,
    air ? -48 : -8 - Math.max(0, walk) * 19,
    34,
    true,
  )
  limb(
    6,
    h,
    44 - walk * 19 + kick * 28,
    h + 32 - kick * 39,
    45 - walk * 30 + kick * 84,
    (-8 - Math.max(0, -walk) * 20) * (1 - kick) - kick * 99 - (air ? 33 : 0),
    34,
    true,
  )
  const ty = neck + 3
  const fx = guard ? lean + 35 : lean + 48 + punch * 22 + special * 27
  const fy = guard ? ty - 21 : ty - 8 + punch * 8 + special * 12
  limb(lean, ty + 4, lean + 28 + punch * 9, ty + 37 - punch * 35 - special * 31, fx, fy, 22)
  // Animated scarf
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    c.moveTo(lean, ty - 4)
    for (let j = 1; j < 21; j++)
      c.lineTo(lean - j * 6, ty + Math.sin(j * 0.35 - time * 6 + i) * j * 0.6 + j * (i + 0.35))
    c.lineTo(lean - 86, ty + 12 + i * 18)
    c.lineTo(lean, ty + 12)
    c.fillStyle = color
    c.fill()
  }
  line(c, base, 50, 0, h, lean, ty + 10)
  line(c, base, 25, -23, h + 12, 0, h - 13, 21, h + 10)
  line(c, '#493042', 5, lean + 17, ty + 7, 1, h - 14)
  line(c, color, 8, -20, h - 6, 21, h - 4)
  line(c, base, 34, lean + 3, ty - 14, lean + 7, ty - 28)
  if (dir === 1) disk(c, base, lean - 10, ty - 45, 12)
  else path(c, base, `M${lean - 9} ${ty - 24} l-15 -29 l20 13 l-1 -17 l20 25Z`)
  line(c, color, 6, lean - 15, ty - 30, lean + 23, ty - 27)
  line(c, '#fff7be', 3, lean + 10, ty - 20, lean + 22, ty - 22)
  line(c, color, 9, lean - 15, ty - 3, lean + 15, ty - 1)
  limb(
    lean - 11,
    ty + 12,
    guard ? lean + 9 : lean - 35,
    ty + 49,
    guard ? lean + 28 : lean + 1,
    guard ? ty - 14 : ty + 14,
    25,
  )
  if (guard) {
    c.beginPath()
    c.arc(lean, ty + 10, 54, -0.93, 1.04)
    c.strokeStyle = color
    c.lineWidth = 4
    c.stroke()
  }
  if (k === 'special') {
    c.shadowColor = color
    c.shadowBlur = 25
    line(c, color, 18, fx, fy, fx + special * 85, fy)
    disk(c, color, fx + special * 85, fy, 18 + special * 19)
    disk(c, 'white', fx + special * 85, fy, 9 + special * 12)
  }
  if ((kick || punch) && s > 0.55) {
    c.globalAlpha = s * 0.7
    const r = kick ? 145 : 115
    path(c, color, `M${r} ${kick ? -90 : -140} q-25 -40 -80 -42 q62 -6 80 42Z`)
  }
  c.restore()
}
