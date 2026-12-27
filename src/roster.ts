function hero(
  name: string,
  color: string,
  style: string,
  speed: number,
  force: number,
  regen: number,
  special: string,
  damage: number,
  reach: number,
  lunge: number,
  perk: string,
) {
  return { name, color, style, speed, force, regen, special, damage, reach, lunge, perk }
}
export const roster = [
  hero('Kai', '#38ebd2', 'All-rounder', 280, 1, 24, 'Shadow Dash', 27, 219, 610, 'Balanced rush'),
  hero('Ren', '#ff583b', 'Kickboxer', 291, 1.04, 21, 'Inferno Kick', 29, 180, 720, 'Launches foes'),
  hero('Akira', '#ffcb47', 'Samurai', 260, 1.08, 22, 'Blade Storm', 25, 285, 220, 'Long reach'),
  hero(
    'Raiden',
    '#94c2ff',
    'Heavyweight',
    229,
    1.2,
    19,
    'Thunder Smash',
    32,
    172,
    315,
    'Crushes guards',
  ),
  hero('Yoru', '#d089ff', 'Ninja', 334, 0.89, 27, 'Mirage', 21, 196, 970, 'Restores stamina'),
  hero('Kuro', '#f980b0', 'Assassin', 309, 0.96, 25, 'Nightfall', 23, 209, 560, 'Drains stamina'),
]
export const stages = [
  'Ember Pass',
  'Neon City',
  'Frost Ridge',
  'Bamboo Grove',
  'Storm Temple',
  'Volcano Keep',
]

// Campaign bosses use these profiles in addition to their arena hazards.
export const bosses = [
  hero('Goro', '#ffb248', 'Gatekeeper', 236, 1.08, 22, 'Fault Line', 26, 190, 405, 'Ground pulse'),
  hero(
    'Vesper',
    '#aa8cff',
    'Stormcaller',
    292,
    1.02,
    26,
    'Sky Splitter',
    26,
    245,
    480,
    'Lightning strikes',
  ),
  hero(
    'Omen',
    '#ff365d',
    'Hollow King',
    294,
    1.09,
    27,
    'Crimson Sun',
    29,
    235,
    490,
    'Alternating hazards',
  ),
]
