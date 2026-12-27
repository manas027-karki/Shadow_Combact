# Shadow Combat V4 • The Hollow Crown

A single-player desktop fighting game made with TypeScript, Phaser 3, Arcade Physics and Vite. Six fighters, six arenas and five CPU difficulties. Win two rounds to take the match. Each round lasts 60 seconds. More health wins on timeout and a draw repeats the round.


## The Hollow Crown

Choose Story Mode to travel through eight chapters with six selectable fighters. Select a chapter on the left and switch your fighter with the arrows at the bottom. You can change fighters between matches. Your progress, coins, level and purchases are shared across the roster. If the chosen fighter is the chapter rival, Kai takes the rival's place. The story has its own difficulty curve. The difficulty buttons on the title screen apply to Quick Fight.

- You start with 75 coins. Open Upgrade Shop to spend them before your first match. All currency is earned inside the game.
- Winning a new chapter gives 125 coins and 120 XP. First boss victories give 210 coins and 180 XP. Winning a replay gives 55 coins and 50 XP. A completed defeat gives 20 coins and 25 XP. Leaving mid-match gives no currency.
- Every 120 XP grants a level and 3 additional starting HP, up to level 10. The four upgrade ranks cost 75, 135, 205 and 290 coins per item. Each rank grants 8 extra HP, 8% more base strike damage, 4 more stamina per second or 15 extra starting power, depending on the item.
- Defeat Goro in chapter 3 by jumping when the orange bar is about three-quarters full. Leave Vesper's violet target zone in chapter 6. Omen uses both attacks in chapter 8 and speeds up at half health. Holding H reduces hazard damage to 2.
- Achievements are displayed in the shop. Clear the first chapter, land a three-hit combo, parry five times, win a round at full health and defeat the final boss.
- Story saves are automatic after purchases and completed matches. Use the same browser, browser profile and address or offline file path to continue. Browser storage can be cleared and does not sync across devices. Leaving a match discards the current round.
- Quick Fight keeps the six original fighters, five difficulty levels and independent win record. Campaign bonuses and boss hazards only apply to Story Mode.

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

## Select a fighter in Quick Fight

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

- src/story.ts contains campaign data, rewards, upgrade rules and boss hazards.
- src/campaign.ts manages chapter selection, the shop and local saves.

- src/roster.ts defines character stats, special attacks and stage names.
- src/combat.ts controls attacks, stamina, damage and CPU decisions.
- src/art.ts draws backgrounds, weather and animated fighters.
- src/main.ts handles input, selection, physics, scoring, storage and HUD.
- src/sound.ts generates effects using Web Audio. index.html defines the screens and styles.
- npm test runs the combat and progression tests. npm run build type-checks and creates dist. npm run preview serves that build. npm run offline refreshes Play.html after source changes.
- Third-party license texts for Phaser and Barlow are under licenses.
