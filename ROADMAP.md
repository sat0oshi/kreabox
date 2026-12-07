# Roadmap

Ideas, ordered roughly from "you can do it this weekend" to "big project". Pick one, say so in the matching issue (or open one), and go.

Labels used on issues: `good first issue`, `help wanted`, `ai`, `translation`, `gameplay`, `art`, `refactor`, `platform`.

## 🟢 Good first issues

- [ ] **Translate the main menu and title screen to English** (`translation`). Start small: the title screen, then the left toolbar.
- [ ] **Set up an i18n system** (`translation`, `refactor`): a `locales/en.json` + `locales/fr.json` and a tiny `t('key')` helper, with a language switch in the menu.
- [ ] **Test on Linux** with `npm start` and `npm run start:ai`, report what works (`platform`).
- [ ] **Test on macOS** (Apple Silicon and Intel) (`platform`).
- [ ] **Write a "first 10 minutes" guide** for new players, with screenshots (`docs`).
- [ ] **Add more tests** for `validateDecision()` edge cases (`ai`).
- [ ] **Show the model name and average thinking time** in the AI God panel (`ai`, `ui`).

## 🟡 Help wanted

- [ ] **English system prompts**, and make the AI answer in the player's language (`ai`, `translation`).
- [ ] **The God-off benchmark**: a headless mode that runs a seed for N turns with a given model and prints a score (population, eras reached, biome diversity, deaths, refused orders) (`ai`).
- [ ] **New AI God powers**: rain, migrations, festivals, plagues the god must cure, sacred animals… (`ai`, `gameplay`). See [CONTRIBUTING.md](CONTRIBUTING.md#add-a-new-power-for-the-ai-god).
- [ ] **Kingdom Brain for every kingdom**, so rival AIs compete, trade and negotiate (`ai`, `gameplay`).
- [ ] **Longer AI memory and "story arcs"**: let the god plan a storyline over several turns (`ai`).
- [ ] **GitHub Actions build** of the Windows portable ZIP on each release tag (`platform`).
- [ ] **Linux AppImage / macOS app** builds (`platform`).
- [ ] **Swappable god character**: load the god's sprites from a folder so forks and mods can replace KARIM (`art`, `refactor`).

## 🔴 Big projects

- [ ] **Split `core.js`** (225 KB) into readable ES modules without changing behavior (`refactor`).
- [ ] **AI God in the browser** via WebGPU (WebLLM) or a bridge to a local Ollama (`ai`, `platform`).
- [ ] **Mod support**: peoples, buildings, sprites and AI powers loaded from a `mods/` folder (`gameplay`, `refactor`).
- [ ] **Multiplayer gods**: two players, or a player against the AI God, on the same world (`gameplay`).
- [ ] **Steam release** of a polished version, once the English version exists.

## Done

- [x] Local AI God and Kingdom Brain with validated JSON actions (V2.0 to V2.3).
- [x] Works with any running Ollama server and any model (`KREABOX_MODEL`).
- [x] Playable in the browser without AI.
