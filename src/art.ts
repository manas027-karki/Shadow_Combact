import type { Hazard } from './story'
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

// Joint positions are local to the feet. Mirror the pose for Ren.
export function drawFighter(
  c: C,
  f: Fighter,
  x: number,
  y: number,
  dir: number,
  time: number,
  air: boolean,
) {
  const hue = f.profile.color,
    gold = '#ffdf78'
  const a = f.action,
    k = a?.type,
    t = a?.time ?? 0,
    m = k ? moves[k] : undefined
  const power = m?.style === 'power',
    dash = m?.style === 'dash'
  const accent = f.counter || f.parry || k === 'ultimate' ? gold : hue
  const impact = m ? m.wind + 0.035 : 0
  const u = m ? clamp(t < impact ? t / impact : 1 - (t - impact) / (m.duration - impact), 0, 1) : 0
  const s = Math.sin((u * Math.PI) / 2) ** 3
  const prep = m && t < m.wind ? Math.sin((Math.PI * t) / m.wind) : 0
  const kick = m?.style === 'kick' || (k === 'special' && f.profile.name === 'Ren') ? s : 0,
    punch = m?.style === 'punch' ? s : 0
  const sweep = k === 'sweep',
    upper = k === 'uppercut'
  const knocked = f.hp <= 0 ? 1 : f.fall ? Math.min(1, (0.55 - f.fall) * 10, f.fall * 7) : 0
  c.save()
  c.translate(x, 550)
  c.scale(1, 0.085)
  disk(c, '#0009', 0, 0, 92)
  c.restore()
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  if (knocked) {
    c.translate(35 * knocked, -16 * knocked)
    c.rotate(-1.42 * knocked)
    c.scale(1 - 0.3 * knocked, 1 - 0.3 * knocked)
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const body = f.flash && f.hp > 0 ? '#fff6c7' : ink
  const walk = air ? 0 : Math.sin(f.step)
  const hip =
    -90 +
    (f.low ? 48 : sweep ? 50 * s : dash ? 21 : air ? -9 : Math.sin(time * 4) * 3) +
    walk * 5 +
    prep * 9
  const lean = f.stun
    ? -29
    : dash
      ? k === 'dash'
        ? 45
        : -25
      : 14 - prep * 16 + (punch * 19 - kick * 26) + (power ? s * 22 : 0)
  const neck = hip - 66 + (f.low ? 16 : 0) + kick * 19 + (dash ? 20 : 0)
  if (dash || power || k === 'roundhouse') {
    c.save()
    c.globalAlpha = 0.46
    for (let i = 0; i < 7; i++)
      line(
        c,
        accent,
        2 + (i % 3),
        lean,
        neck + 12 * i,
        lean + (k === 'dodge' ? 1 : -1) * (85 + (i % 4) * 22),
        neck + 12 * i + 9,
      )
    c.restore()
  }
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
    line(c, body, w, x, y, u, v)
    line(c, body, w * 0.79, u, v, r, b)
    line(c, '#403043', 3, x - 4, y, u - 5, v - 5)
    line(c, accent, 5, r + (u - r) * 0.26, b + (v - b) * 0.26, r + (u - r) * 0.36, b + (v - b) * 0.36)
    if (foot) line(c, body, 15, r - 4, b, r + 15, b - 1)
    else disk(c, body, r, b, 13)
  }
  limb(
    -7,
    hip,
    -47 + walk * 18,
    hip + 37,
    -57 + walk * 30,
    air ? -48 : -8 - Math.max(0, walk) * 19,
    34,
    true,
  )
  const footX = 45 - walk * 30 + kick * (k === 'roundhouse' ? 105 : 84)
  const footY =
    (-8 - Math.max(0, -walk) * 20) * (1 - kick) -
    kick * (sweep ? 18 : k === 'roundhouse' ? 144 : k === 'airKick' ? 44 : 102) -
    (air ? 29 : 0)
  limb(6, hip, 44 - walk * 19 + kick * 28, hip + 32 - kick * (sweep ? 26 : 44), footX, footY, 34, true)
  const ty = neck + 3,
    guard = f.guard
  const fx = guard ? lean + 35 : lean + 48 + punch * (upper ? 1 : 31) + (power ? s * 27 : 0)
  const fy = guard ? ty - 21 : ty - 8 + punch * (upper ? -55 : 8) + (power ? s * 12 : 0) + prep * 22
  limb(lean, ty + 4, lean + 28 + punch * 9, ty + 37 - punch * 35 - (power ? s * 31 : 0), fx, fy, 22)
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    c.moveTo(lean, ty - 4)
    for (let j = 1; j < 21; j++)
      c.lineTo(
        lean - j * (dash ? 8 : 6),
        ty + Math.sin(j * 0.35 - time * 6 + i) * j * 0.6 + j * (i + 0.35),
      )
    c.lineTo(lean - 86, ty + 12 + i * 18)
    c.lineTo(lean, ty + 12)
    c.fillStyle = accent
    c.fill()
  }
  line(c, body, 50, 0, hip, lean, ty + 10)
  line(c, body, 25, -23, hip + 12, 0, hip - 13, 21, hip + 10)
  for (let i = 0; i < 3; i++)
    line(c, '#493042', 4, lean + 17, ty + 8 + i * 10, lean - 16, ty + 25 + i * 9)
  line(c, accent, 8, -20, hip - 6, 21, hip - 4)
  line(c, body, 34, lean + 3, ty - 14, lean + 7, ty - 28)
  c.save()
  c.translate(lean, ty)
  switch (f.profile.name) {
    case 'Goro':
      for (const sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        path(c, body, 'M8 -32 Q35 -40 38 -73 Q52 -28 12 -15 Z')
        line(c, hue, 3, 16, -26, 35, -42)
        disk(c, body, 22, 13, 24)
        line(c, hue, 5, 15, 1, 33, 4, 41, 17)
        c.restore()
      }
      line(c, hue, 5, -7, -42, 7, -42)
      break
    case 'Vesper':
      disk(c, hue, -23, -22, 17)
      path(c, body, 'M-8 -30 Q-31 -93 -91 -38 Q-46 -39 -66 -11 Q-83 21 -34 33 Q-59 3 -32 -3 L-9 -8 Z')
      path(c, hue, 'M-20 -24 L-60 -67 L-41 -27 L-69 -44 L-39 -12Z')
      line(c, hue, 4, 8, -43, 21, -59)
      break
    case 'Omen':
      path(c, body, 'M-26 -28 L-40 -73 L-11 -49 L0 -80 L16 -51 L35 -73 L23 -28Z')
      line(c, hue, 4, -34, -63, -16, -36, 0, -69, 15, -37, 29, -62)
      disk(c, '#ffd990', 0, -46, 5)
      path(c, body, 'M-6 -8 L-61 0 L-35 9 L-58 18 L-9 41 L25 36 L39 -5Z')
      line(c, hue, 3, -50, 1, -12, 9, 20, 3)
      line(c, hue, 3, -43, 17, -15, 25, 17, 17)
      break
    case 'Kai':
      disk(c, body, -10, -45, 12)
      break
    case 'Ren':
      path(c, body, 'M-9 -24 l-15 -29 l20 13 l-1 -17 l20 25Z')
      break
    case 'Akira':
      path(c, body, 'M-46 -30 L4 -62 L53 -30 Z')
      line(c, hue, 3, -46, -30, 53, -30)
      line(c, body, 8, -70, -30, -17, 28)
      line(c, hue, 4, -65, -21, -56, -28)
      break
    case 'Raiden':
      path(c, body, 'M-26 -24 L-36 -64 L-9 -43 H17 L34 -61 L24 -20Z')
      disk(c, body, -18, 12, 26)
      line(c, hue, 5, -40, 8, -26, -6, -4, 2)
      break
    case 'Yoru':
      path(c, body, 'M-17 -29 Q-65 -89 -79 -7 Q-57 -52 -28 -19Z')
      disk(c, hue, -19, -33, 6)
      line(c, hue, 4, -27, -31, -31, -17)
      break
    case 'Kuro':
      path(c, body, 'M-37 6 L-28 -44 L4 -55 L26 -30 L18 -7 Z')
      line(c, hue, 3, -32, 0, -19, -37, 4, -49, 24, -30)
      break
  }
  c.restore()
  line(c, accent, 6, lean - 15, ty - 30, lean + 23, ty - 27)
  line(c, '#fff7be', 3, lean + 10, ty - 20, lean + 22, ty - 22)
  line(c, accent, 9, lean - 15, ty - 3, lean + 15, ty - 1)
  const alt = k === 'cross' || k === 'flurry' ? s : 0
  limb(
    lean - 11,
    ty + 12,
    guard ? lean + 9 : lean - 35 + alt * 73,
    ty + 49 - alt * 46,
    guard ? lean + 28 : lean + 1 + alt * 92,
    guard ? ty - 14 : ty + 14 - alt * 23,
    25,
  )
  if (guard || f.counter) {
    c.beginPath()
    c.arc(lean, ty + 10, 54, -0.93, 1.04)
    c.strokeStyle = accent
    c.lineWidth = f.parry ? 9 : 4
    c.stroke()
  }
  if (power) {
    c.shadowColor = accent
    c.shadowBlur = 25
    const end = fx + s * (k === 'ultimate' ? 119 : f.profile.reach - 125)
    if (k === 'special') {
      for (let j = 0; j < 3; j++) {
        const y = fy + j * 16 - 16
        if (f.profile.name === 'Akira') line(c, '#fffcc5', 4, fx, y + 46, end, y - 70)
        if (f.profile.name === 'Raiden')
          line(c, '#fff', 4, fx, y, end + 20, y - 72, end - 6, y - 77, end + 39, y - 145)
        if (f.profile.name === 'Ren') path(c, '#ff9929', `M${end} ${y} q-28 -12 -4 -91 q0 24 28 45Z`)
        if (f.profile.name === 'Yoru') disk(c, '#ca74ff52', fx - 79 * j, y, 34)
        if (f.profile.name === 'Kuro') line(c, hue, 3, fx, y - 26, end + 23, y + 16)
      }
    }
    line(c, accent, 18, fx, fy, end, fy)
    disk(c, accent, end, fy, 18 + s * (k === 'ultimate' ? 42 : 19))
    disk(c, 'white', end, fy, 9 + s * 12)
  }
  if ((kick || punch) && s > 0.5) {
    c.globalAlpha = s * 0.77
    const px = kick ? footX : fx,
      py = kick ? footY : fy
    path(c, accent, `M${px + 14} ${py} q-25 -40 -80 -42 q62 -6 80 42Z`)
  }
  c.restore()
}

export function paintStage(c: C, n: number) {
  if (!n || n === 4) {
    landscape(c, false)
    if (n === 4) {
      const img = c.getImageData(0, 0, 1200, 675)
      for (let j = 0; j < img.data.length; j += 4) {
        const v = (img.data[j] + img.data[j + 1]) / 2
        img.data[j] = 0.61 * v
        img.data[j + 1] = 0.58 * v
        img.data[j + 2] = 1.13 * v + 19
      }
      c.putImageData(img, 0, 0)
      path(c, '#eceaff', 'M712 0 L592 146 L642 132 L512 311 L670 111 L614 132 L733 0')
    }
    return
  }
  let seed = 172
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const city = n === 1,
    ice = n === 2,
    forest = n === 3
  const palette = city
    ? ['#1f134e', '#9b388b', '#ff8176']
    : ice
      ? ['#124275', '#6cd0e6', '#e3f3ed']
      : forest
        ? ['#082138', '#149285', '#fff6b0']
        : ['#361128', '#e13937', '#ffb642']
  const g = c.createLinearGradient(0, 0, 0, 530)
  palette.forEach((col, i) => g.addColorStop(i / 2, col))
  c.fillStyle = g
  c.fillRect(0, 0, 1200, 675)
  for (let i = 0; i < 125; i++) disk(c, '#ffffff91', 1200 * r(), 325 * r(), r() * 1.45)
  c.shadowColor = palette[2]
  c.shadowBlur = 38
  disk(c, city ? '#ffbc87' : '#fff9d9', city ? 700 : 578, 227, city ? 115 : 86)
  c.shadowBlur = 0
  if (city) {
    for (let i = 0; i < 7; i++) line(c, '#a73e88', 2 + i * 1.2, 585, 236 + i * 14, 815, 236 + i * 14)
    for (let j = 0; j < 3; j++) {
      for (let x = -6; x < 1200; ) {
        const w = 35 + r() * 85,
          y = 165 + 80 * j + 130 * r() + 105 * Math.sin(x * 0.00262)
        const col = ['#703574', '#412357', '#231638'][j]
        c.fillStyle = col
        c.fillRect(x, y, w, 550 - y)
        line(c, col, 3, x + w * 0.4, y, x + w * 0.4, y - 28)
        const light = r() < 0.5 ? '#38e9ff' : '#ff479c'
        line(c, light, 2, x, y, x + w, y)
        for (let a = x + 7; a < x + w - 7; a += 12)
          for (let h = y + 12; h < 535; h += 17) {
            c.fillStyle = r() < 0.46 ? light + '80' : '#10092144'
            c.fillRect(a, h, 6, 8)
          }
        x += w + 3
      }
    }
    for (const x of [81, 1089]) {
      c.fillStyle = '#14102a'
      c.fillRect(x - 8, 216, 48, 329)
      for (let i = 0; i < 4; i++)
        line(c, '#5dfafa', 5, x, 236 + i * 32, x + 26, 226 + i * 32, x + 13, 242 + i * 32)
    }
    line(c, '#211638', 14, 0, 459, 1200, 459)
    line(c, '#ff438f', 4, 0, 451, 1200, 451)
  } else if (forest) {
    for (let j = 0; j < 3; j++) {
      const col = ['#258d8280', '#0c585fb0', '#103340'][j]
      for (let i = 0; i < 24; i++) {
        const x = r() * 1200,
          drift = r() * 240 - 120
        if (j === 2 && x > 200 && x < 1000) continue
        c.save()
        c.translate(x, 555)
        c.rotate(drift / 555)
        for (let y = 0; y > -700; y -= 95) {
          line(c, col, 8 + 6 * j, 0, y, 0, y - 92)
          line(c, col, 4, -9 - j * 4, y - 3, 9 + j * 4, y - 3)
          if (r() > 0.46) {
            const d = r() > 0.5 ? 1 : -1
            line(c, col, 3, 0, y, d * 85, y - 66)
            for (let a = 1; a < 6; a++) {
              c.save()
              c.translate(d * 16 * a, y - 12 * a)
              c.rotate(r() * 1.9)
              path(c, col, 'M0 0 Q26 -24 58 -9 Q26 0 0 0')
              c.restore()
            }
          }
        }
        c.restore()
      }
    }
  } else {
    for (let j = 0; j < 3; j++)
      for (let x = -160; x < 1240; x += 160) {
        const y = 123 + r() * 190 + j * 103,
          col = ice ? ['#65a5ce', '#4579ae', '#285280'][j] : ['#a23742', '#742339', '#451832'][j]
        path(c, col, `M${x} ${y} l-320 430 h640Z`)
        path(c, ice ? '#bce4ff' : '#ff7029', `M${x} ${y} l-73 99 l55 -42 l11 18 l15 -29 l68 57 Z`)
        path(c, '#090c392a', `M${x} ${y} l-45 275 l320 96 Z`)
      }
    if (!ice) {
      path(c, '#4b152b', 'M200 550 L540 238 L649 238 L1040 550Z')
      path(c, '#ff9433', 'M540 238 L649 238 L760 327 L653 274 L702 392 L561 271 L419 352 Z')
      for (let i = 0; i < 5; i++)
        line(c, '#ff6530', 6, 560 + i * 16, 241, 440 + i * 74, 375, 330 + i * 123, 550)
    } else
      for (let i = 0; i < 135; i++) {
        const x = r() * 1200,
          h = 24 + r() * 84 + Math.abs(600 - x) * 0.16
        for (let k = 0; k < 4; k++)
          path(c, '#16335a', `M${x} ${550 - h + k * h * 0.17} l${-h * 0.19} ${h * 0.56} h${h * 0.38}Z`)
      }
  }
  c.fillStyle = ink
  c.fillRect(0, 550, 1200, 125)
  for (let i = 0; i < 160; i++) {
    const x = r() * 1200,
      y = 550 + r() * 64
    line(c, palette[1] + '38', r() * 4, x, y, x + r() * 119, y)
  }
  line(c, palette[2], 4, 0, 550, 1200, 550)
}
export function weather(c: C, n: number, t: number) {
  if (n === 4 && t % 7 < 0.12) {
    c.fillStyle = '#ffffff30'
    c.fillRect(0, 0, 1200, 550)
  }
  for (let i = 0; i < 78; i++) {
    const x = (i * 113 + Math.sin(t + i * 3.7) * 31 + 1245) % 1245
    const y = (i * 271 + t * (37 + i * 0.59)) % 552
    if (n === 4 || n === 1) {
      const h = (i * 183 + t * 760) % 556
      line(c, '#d5f2ff5c', 1.5, x, h, x - 7, h + 24)
    } else if (n === 2 || n === 3)
      disk(c, n === 2 ? '#fffdfaaf' : '#fffc8faa', x, n === 2 ? y : 550 - y, 1 + (i % 3))
    else {
      c.save()
      c.translate(x, n === 5 ? 550 - y : y)
      c.rotate(i + t)
      c.fillStyle = i % 3 ? '#ffae53bd' : '#ff4023d9'
      c.fillRect(0, 0, (i % 8) + 3, 3)
      c.restore()
    }
  }
}

export function hazardArt(c: C, h: Hazard) {
  if (!h.marked && !h.flash) return
  c.save()
  const t = 1 - h.remaining / 1.25
  const col = h.bolt ? '#e697ff' : '#ff9d44'
  if (h.bolt) {
    c.fillStyle = h.marked ? '#b559ff63' : '#f4c0ffce'
    c.fillRect(h.x - 88, 0, 176, 550)
    for (const x of [h.x - 88, h.x + 88]) line(c, col, 4, x, 0, x, 550)
    if (h.flash)
      line(c, '#fff', 12, h.x, 0, h.x - 50, 211, h.x + 38, 181, h.x - 29, 356, h.x + 47, 323, h.x, 550)
  } else {
    line(c, col, h.marked ? 9 : 46, 0, 536, 1200, 536)
    for (let i = 0; i < 1200; i += 42) path(c, '#ffda8c', `M${i} 532 l12 -18 l12 18 Z`)
  }
  if (h.marked) {
    c.fillStyle = '#0e0d19eb'
    c.fillRect(412, 162, 376, 58)
    c.fillStyle = col
    c.fillRect(412, 215, 376 * clamp(t, 0, 1), 5)
    c.textAlign = 'center'
    c.font = 'italic 900 28px "Barlow Condensed"'
    c.fillText(h.bolt ? 'LIGHTNING   /   MOVE OUT' : 'TREMOR   /   JUMP AT 75%', 600, 199)
  }
  c.restore()
}
