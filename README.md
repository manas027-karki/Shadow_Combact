# Shadow Combat V3 • Rivalries

A single-player desktop fighting game made with TypeScript, Phaser 3, Arcade Physics and Vite. Six fighters, six arenas and five CPU difficulties. Win two rounds to take the match. Each round lasts 60 seconds. More health wins on timeout and a draw repeats the round.

## Play immediately

Extract the ZIP into a new folder and double-click Play.html. The offline build includes all assets and works without a server. You need a keyboard. Sound starts after your first interaction.

## Upgrade an existing project

1. Open the existing folder containing package.json in VS Code. Save or commit any work you want to keep. If using Git, run `git switch -c version-3` from the branch containing your current game.
2. Copy src, tests, index.html and Play.html from the extracted V3 folder into that project. Replace matching files. Include the new src/roster.ts. If you modified any of the original files, merge your changes with V3 in VS Code. The dependency list is unchanged.
3. For the original project you may also copy README.md, package.json and package-lock.json to update the docs and version number. Keep the existing .git folder.
4. Run `npm run dev` and open the Local URL. If dependencies are missing, run `npm ci` first. Stop with Ctrl+C.

## Fresh VS Code setup

Install Node.js 24 LTS and restart VS Code. Open the extracted folder where you can see package.json. Choose Terminal → New Terminal and run each command separately.

```sh
npm ci
npm run dev
```

The first install requires internet. Open the Local address printed by Vite. If PowerShell blocks npm.ps1, select Command Prompt as the terminal. If npm cannot find package.json, open the correct directory.

## Select a fighter

Choose the CPU difficulty, then Choose Fighters. Click the arrows on either player card, or use Left/Right for your fighter and A/D for the CPU. Choosing the other fighter swaps sides. Click an arena preview or shuffle the matchup. Press Enter to start. The game remembers your picks and records in browser storage when available. Different local addresses or offline copies can have separate records.

| Fighter | Special with R | Advantage |
| --- | --- | --- |
| Kai | Shadow Dash | Balanced damage and forward movement |
| Ren | Inferno Kick | Launches the opponent on a clean hit |
| Akira | Blade Storm | Longest base reach |
| Raiden | Thunder Smash | Breaks a full guard unless parried |
| Yoru | Mirage | Recovers 30 stamina on a clean hit |
| Kuro | Nightfall | Drains 35 enemy stamina on a clean hit |

The selection card compares walking speed, normal strike power and stamina recovery. Stage choice changes scenery and weather. Storm Temple includes a brief lightning flash. All stages use the same playable space.

## Controls

| Input | Move |
| --- | --- |
| A / D or left / right | Walk |
| Double-tap D / A | Dash forward / dodge back |
| Space | Dodge |
| W / S | Jump / duck |
| F / G | Punch / kick |
| F F F / F F G | Triple strike / cyclone kick |
| Hold S then F / G | Uppercut / sweep |
| In the air press F / G | Diving punch / flying kick |
| Hold H | Block |
| Press H within 150 ms before impact | Perfect parry with at least 10 stamina and no parry cooldown |
| R | Fighter special at full power and 40 stamina |
| T | Eclipse at full power, 35 HP or less and 30 stamina, once per round |
| Esc or P | Pause or resume |

Get close and tap F as each punch lands. Both punches must connect before the finisher. A parry stuns the attacker for 0.48 seconds. Release H and hit back within 0.55 seconds for 6 bonus damage. Releasing guard and resting restores stamina. The CPU on Hard and above can respond to moves repeated at least three times within the last six attacks. Expert and Nightmare opponents also attempt timed parries.

## Source guide

- src/roster.ts defines character stats, special attacks and stage names.
- src/combat.ts controls attacks, stamina, damage and CPU decisions.
- src/art.ts draws backgrounds, weather and animated fighters.
- src/main.ts handles input, selection, physics, scoring, storage and HUD.
- src/sound.ts generates effects using Web Audio. index.html defines the screens and styles.
- npm test runs the combat tests. npm run build type-checks and creates dist. npm run preview serves that build. npm run offline refreshes Play.html after source changes.
- Third-party license texts for Phaser and Barlow are under licenses.
