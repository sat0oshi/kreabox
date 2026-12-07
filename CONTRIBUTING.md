# Contributing to KREABOX

First: thank you. Whether you fix a typo, translate a menu, test on Linux or add a whole new divine power, it helps.

Issues, discussions and pull requests are welcome **in English or French**.

## Ways to help (no code needed)

- **Play and report bugs.** Use the [bug report form](https://github.com/sat0oshi/kreabox/issues/new/choose) and attach your exported world (`☰ Menu` → `Exporter en fichier`) whenever you can: it makes the bug reproducible in one click.
- **Test the AI on your hardware.** Which GPU, which model, how long per reflection, did it behave? Post it in [Discussions](https://github.com/sat0oshi/kreabox/discussions).
- **The God-off.** Same seed, same goal, different local models. Which one builds the best world? Share screenshots and numbers.
- **Translate.** The interface is in French. English comes first, any language is welcome after that.
- **Share.** A clip on social media, a post on a forum, a star. Visibility brings contributors.

## Run the project

You need [Node.js](https://nodejs.org) 20+.

```bash
git clone https://github.com/sat0oshi/kreabox.git
cd kreabox
npm install
npm start          # Electron desktop app
npm run web        # same game in your browser, http://localhost:8080 (no AI)
```

For the AI, install [Ollama](https://ollama.com/download), then:

```bash
npm run setup-ai   # pulls qwen3.5:9b
npm run start:ai
```

Before opening a PR:

```bash
npm run check      # syntax check of every game file
npm test           # AI validator tests
```

There is no build step. Edit a file, then refresh (`F5` with `npm run web`) or restart `npm start`, and you see the change. The browser version is the fastest way to iterate on gameplay and visuals.

## Project map

```
main.cjs              Electron main process: window, saves, AI engine discovery
brain-service.cjs     The only code that talks to the model (prompts, JSON schema, validation)
owned-ai.cjs          Starts/stops a private Ollama process for the portable build
preload.cjs           Safe bridge between the game page and the main process
app/
  index.html          Page, styles, UI markup
  core.js             The original engine: grid, tiles, units, rendering loop, audio (big, help welcome)
  catalog.js          Eras, peoples, buildings, balancing values. Good place for tweaks
  simulation.js       Seeded simulation: biomes, weather, clans, hazards
  living.js           Ecology, conflicts, migrations, world stories
  projects.js         Construction sites and civic goals
  world-stories.js    Village plans, expeditions, story chains
  boats.js            Shipyards, boats, fishing, crossings
  horizons.js         Pathfinding destinations, material flows, cultures
  consolidation.js    Fixes for long-running worlds (deadlocks, refunds)
  brain.js            Kingdom Brain (AI role #1)
  god-brain.js        AI God (AI role #2)
  adventures.js       Challenges and powers (V2)
  possession.js       Take control of a creature
  render.js, living-view.js, world-polish.js, visual-fx.js   Drawing
  ui.js, adventure-view.js                                   Panels and menus
  assets/             Sprites (see CREDITS.md for licenses)
test/                 Node tests (node:test)
scripts/              setup-ai, web server, syntax check
packaging/windows/    Launchers shipped in the Windows ZIP
docs/                 Documentation, media, French release notes
```

The code is dense (many files were written with AI assistants and some lines are long). Readable refactors are very welcome, as long as they change one thing at a time and keep the game behaving the same.

## Add a new power for the AI God

Every power the AI can use goes through four places in `app/god-brain.js`. As an example, imagine a `rain` power that waters dry land.

1. **Offer it** in `godOptions()`. Only offer it when it makes sense right now:

   ```js
   if (p.care && r.land > 80 && r.food < 10) add(r, 'rain', 'light', { x: r.spot.x, y: r.spot.y, radius: 6 });
   ```

2. **Attach it to a permission family** in `godAllowed()` (`terrain`, `life`, `build`, `care` or `destruction`), so players can switch it off:

   ```js
   rain: 'care',
   ```

3. **Apply it** in `godApply(o)`. Check every parameter again (the world kept moving while the model was thinking) and return `true` only if something really happened.

4. **Label it** in `GOD_ACTION_LABELS`, so the panel can show `✓ Faire pleuvoir · région 4`.

If the power destroys something, add it to the destructive list in `validateDecision()` in `brain-service.cjs` and add a test in `test/brain-validate.test.cjs`.

The model never sees your code. It only sees the action in `availableOrders`, so a clear `action` / `value` pair is all it needs. If it misuses the power, adjust when you offer it rather than adding paragraphs to the prompt.

## Ground rules

- **100% offline.** No analytics, no CDN, no cloud API in the game. The renderer blocks network requests on purpose.
- **The model only picks from a list.** Never let model output become code, file paths, or free-form commands.
- **Deterministic simulation.** Gameplay randomness uses the world seed. Visual effects must not consume simulation randomness.
- **Saves stay compatible.** If you change the save format, load old worlds gracefully.
- **Assets need a license.** Only add art or sounds you made yourself or that are CC0/MIT/CC-BY, and record the source in `CREDITS.md`.
- **Don't reuse the KARIM character** outside this project (see [its license](app/assets/karim/LICENSE.md)).

## Pull requests

- One topic per PR. Small PRs get merged fast.
- Describe what you changed and how you tested it. A screenshot or GIF for anything visual.
- Run `npm run check` and `npm test`.

By contributing, you agree that your contribution is licensed under the [MIT license](LICENSE).

## Code of conduct

Be kind. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
