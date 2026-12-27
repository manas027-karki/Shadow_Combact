# Shadow Combat • Ember Pass

A single-player, keyboard-controlled browser fighter set on a mountain bridge. You play Kai (teal, on the left) against Ren (red, on the right).

## Play immediately

Extract the ZIP. Double-click **Play.html** in the ShadowCombat folder. This standalone build contains the game, fonts and graphics. It works offline in a modern desktop browser. For source edits use the development server below.

## Run the source in VS Code

1. Install Node.js 24 LTS from https://nodejs.org/ with npm, then restart VS Code.
2. Choose File → Open Folder and select the extracted ShadowCombat folder containing package.json.
3. Open Terminal → New Terminal. On Windows, choose Command Prompt from the terminal dropdown if PowerShell blocks npm.ps1.
4. Run these commands one line at a time.

```sh
node -v
npm -v
npm ci
npm run dev
```

The first install needs internet. Open the Local URL printed by Vite, usually http://localhost:5173/. Leave the terminal running. Save an edit in src to see the game reload. Press Ctrl+C to stop the server. Next time, just run npm run dev. If npm reports it cannot find package.json, open the inner project folder.

## Fight

Choose Easy, Normal or Hard and press Start Fight. Each round lasts 60 seconds. Knock out your opponent or lead on health at the bell. Ties replay the round. The first fighter with two round wins takes the match.

| Key | Action |
| --- | --- |
| A / D or left / right | Move |
| W or up | Jump |
| S or down | Duck under a standing punch |
| F | Quick punch |
| G | Longer kick |
| Hold H | Block |
| Space | Dodge backwards |
| R | Special attack |
| Esc or P | Pause or resume |
| Enter | Start, resume or rematch |

Tap each attack separately. Try closing the gap with D, landing a quick punch, then following with G. Consecutive hits within 0.88 seconds build a combo. Blocking still costs 1 HP per strike and drains stamina. A broken guard leaves you stunned. Release H and stop attacking to refill stamina. Hitting and taking hits build the special meter. At 100% power and 40 or more stamina, press R within range for a lunging strike. A miss spends the charge.

Wins, losses, best streak, difficulty and sound preferences stay in browser storage when permitted. The offline file and development server can have separate records. No account or backend is required.

## Modify and test

- src/combat.ts contains attack timing, damage, stamina, hit detection and the CPU decision logic.
- src/art.ts draws the original scenery, portrait and fighters on canvas.
- src/main.ts manages Phaser Arcade Physics, keyboard input, rounds, HUD and browser storage.
- src/sound.ts synthesizes effects with Web Audio.
- index.html contains the menu, overlays and styles.
- npm test runs seven combat tests using the Node test runner.
- npm run build type-checks and creates the web build in dist. Run npm run preview to serve that build locally.
- npm run offline rebuilds Play.html from the current source. Changes in VS Code only reach the standalone copy after this command. Open Play.html, not index.html, when running without Vite.

The game uses Phaser 3, TypeScript, Vite, Barlow and Barlow Condensed. Bundled third-party license texts are in licenses. This edition supports one human player on desktop with a physical keyboard.
