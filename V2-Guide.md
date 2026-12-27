# Shadow Combat V2 upgrade

This update is for the original Shadow Combat V1 project. Copy the contents of this archive into the folder containing package.json. It replaces the four files in src, tests/combat.mjs, index.html and Play.html. Keep your existing package files, licenses and offline.mjs. Git users should commit their previous work and switch to a new branch first.

Run npm ci once in a fresh clone, then npm run dev. Use npm test with Node 24 to run the included tests. Rebuild the standalone copy after edits with npm run offline.

## Move list

| Keys | Move |
| --- | --- |
| A / D | Walk |
| Double-tap D | Forward dash |
| Double-tap A or Space | Evade |
| S | Duck |
| W | Jump |
| F or G | Punch or kick |
| F, F, F | Triple strike |
| F, F, G | Cyclone kick |
| Hold S and press F | Uppercut |
| Hold S and press G | Sweep |
| Press F or G in the air | Diving punch or flying kick |
| Hold H | Block |
| Press H up to 150 ms before impact | Perfect parry |
| R | Shadow Dash at full power with 40 stamina |
| T | Eclipse at full power, 35 HP or less and 30 stamina. Once per round |
| Esc | Pause |

For a combo, get close, land the first punch and tap again as it hits. Your first two punches must connect without being blocked. Tap G after the second hit. A successful parry stuns your rival for 0.48 seconds. Release H and hit back within 0.55 seconds for 6 extra damage. A new parry window can start every 0.65 seconds.

This update retains single-player matches, the Ember Pass stage, the original roster and the same browser storage key. It adds moves, combat effects and animation changes. It does not include multiplayer or story mode.
