<div align="center">

<img src="docs/media/banner.jpg" alt="KREABOX, the god game where a local LLM plays God" width="100%">

<br>

[![License: MIT](https://img.shields.io/badge/code-MIT-f2c96e.svg)](LICENSE)
[![Runs 100% offline](https://img.shields.io/badge/AI-100%25%20local-3fb950.svg)](#-how-the-ai-plays-god)
[![Ollama](https://img.shields.io/badge/powered%20by-Ollama-black.svg)](https://ollama.com)
[![Model: Qwen3.5 9B](https://img.shields.io/badge/model-Qwen3.5%209B-6f42c1.svg)](https://huggingface.co/Qwen/Qwen3.5-9B)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)](CONTRIBUTING.md)

**[▶ Play in your browser](https://sat0oshi.github.io/kreabox/)** · **[⬇ Download for Windows](https://github.com/sat0oshi/kreabox/releases)** · **[🤝 Contribute](CONTRIBUTING.md)** · **[🇫🇷 Version française](README.fr.md)**

</div>

---

**KREABOX** is a pixel-art god game in the spirit of WorldBox, with one twist: **you can hand the divine powers to an AI**.

A local language model (Qwen3.5 9B, running on your own GPU through Ollama) starts from an empty ocean. It raises islands, settles humans, elves and dwarves, feeds starving villages, drops the occasional meteorite, then watches what happens and adapts. Peoples grow from the Stone Age to the future, build boats, wage wars and pray to their god.

No cloud. No account. No API key. Unplug your internet cable and it still works.

<div align="center">
<img src="docs/media/ai-god-demo.gif" alt="The AI God reshaping the world in real time" width="90%">
<br>
<sub>Real gameplay. On the right, the AI explains each decision. ✓ = applied by the engine, × = refused.</sub>
</div>

## 🎮 Try it in 30 seconds

| | How | AI God |
|---|---|---|
| 🌐 **Browser** | Open **[sat0oshi.github.io/kreabox](https://sat0oshi.github.io/kreabox/)** | ❌ (sandbox only) |
| 🪟 **Windows** | Download the portable ZIP from [Releases](https://github.com/sat0oshi/kreabox/releases), extract, double-click `Play.cmd` | ✅ with [Ollama](#add-the-ai) |
| 🛠️ **From source** | See [Run from source](#%EF%B8%8F-run-from-source) | ✅ with Ollama |

> 🇫🇷 **Heads up:** the in-game interface is in French for now. An English translation is the #1 thing we need help with, see [Contributing](#-help-wanted).

## ✨ What's inside

- **An AI God** that creates a whole world from nothing, or takes over the one you're playing. You choose its powers (terrain, peoples, free buildings, food and healing, disasters) and give it a goal in plain words: *"Create several peaceful islands. Grow the forests and the trade."*
- **A Kingdom Brain**: a second AI role that runs one kingdom like a ruler. It sets priorities (food, building, research, care), pays for construction and sends workers. The other kingdoms keep playing on their own.
- **10 peoples** with their own architecture: humans, elves, dwarves, orcs, sylvans, sun nomads, crystalians, drakeids, marsh folk and automatons.
- **8 eras**, from the Stone Age to the future. Nothing is instant: villagers gather materials and build every house, mill, temple and shipyard.
- **Living ecology**: herds, packs, hunger, ageing, migration, reproduction, 16 biomes that drift between prairie, savanna and forest.
- **Boats, wars, sieges, trade, beliefs, quests**, and a world chronicle that writes itself.
- **Possession**: take control of any creature with WASD.
- **KARIM**, the resident god. He listens to prayers, blesses the faithful, and if you attack him… eight seconds of divine wrath.
- **Saves everything** locally, with export/import of worlds as `.json` files.

<table>
<tr>
<td width="50%"><img src="docs/media/eight-eras.jpg" alt="Villages across eight eras"><br><sub>Villages from the Stone Age to the future, side by side.</sub></td>
<td width="50%"><img src="docs/media/villages-closeup.jpg" alt="Close-up of villages, boats and construction sites"><br><sub>Boats, construction sites, blessings, ruins to explore.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/media/ai-god-panel.jpg" alt="The AI God panel with applied and refused actions"><br><sub>The AI God panel: its reasoning, and what the engine actually applied.</sub></td>
<td width="50%"><img src="docs/media/karim-poses.jpg" alt="KARIM, the god of the world"><br><sub>KARIM: rest, prayer, blessing, divine power, wrath, punishment.</sub></td>
</tr>
</table>

<div align="center">
<img src="docs/media/timelapse.gif" alt="Timelapse of a world evolving" width="80%">
<br><sub>A world running at 10x.</sub>
</div>

## 🧠 How the AI plays God

The model never writes code and never touches the game state directly. It picks from a menu.

```mermaid
flowchart LR
    A[🌍 Game engine] -->|"snapshot: regions, villages,<br>food, blockers, last results<br>+ list of allowed actions"| B[🤖 Local LLM<br>Qwen3.5 9B via Ollama]
    B -->|"JSON: reason + up to 3<br>action indexes"| C{🛡️ Validator}
    C -->|✓ allowed & still possible| D[Applied in the world]
    C -->|× invalid| E[Refused, logged]
    D --> A
    E --> A
```

1. Every ~12 seconds, the engine builds a compact snapshot of the world and a list of **actions that are possible right now** ("create land in region 6", "settle elves in region 2", "grow food in region 19"…).
2. The model answers with a strict JSON schema: a short reason, a lesson learned, and at most 3 picks from that list.
3. The validator rejects anything not on the list, duplicates, or more than one destructive action per turn. Invalid answers get one retry, then the world simply carries on.
4. Results (✓ / ×) are fed back into the next snapshot, so the AI sees what worked and adapts.

That design is why a 9B model running on a gaming laptop can steer a whole civilisation without breaking anything. The full details, prompts included, are in [docs/how-the-ai-works.md](docs/how-the-ai-works.md).

## 🛠️ Run from source

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/sat0oshi/kreabox.git
cd kreabox
npm install
npm start            # desktop game, no AI
npm run web          # or play in the browser at http://localhost:8080
```

### Add the AI

1. Install [Ollama](https://ollama.com/download).
2. Download the model and launch:

```bash
npm run setup-ai     # checks Ollama and pulls qwen3.5:9b (~6.5 GB)
npm run start:ai
```

3. In the game, click **Dieu IA** (AI God) on the left, then **Créer un monde automatique** (create an automatic world). Sit back.

**Smaller GPU?** Try another model. Any Ollama model with JSON output can play, some play better than others:

```bash
KREABOX_MODEL=qwen3.5:4b npm run setup-ai
KREABOX_MODEL=qwen3.5:4b npm run start:ai
```

(On Windows PowerShell: `$env:KREABOX_MODEL="qwen3.5:4b"; npm run start:ai`.) Ollama running on another port or machine: set `KREABOX_OLLAMA_URL`.

### Requirements

| | Without AI | With AI (Qwen3.5 9B) |
|---|---|---|
| OS | Windows, Linux, macOS (browser: anywhere) | Windows tested. Linux/macOS should work through Ollama, [help us confirm](https://github.com/sat0oshi/kreabox/issues) |
| GPU | Any | ~8 GB VRAM recommended (it runs on CPU too, slowly) |
| Disk | ~20 MB | + ~6.5 GB for the model |

## 🤝 Help wanted

KREABOX was built by one person, [Karim Chisu](https://karimchisu.com), an AI filmmaker, mostly by pairing with AI coding assistants. It works, it's fun, and there is a lot left to do. Every kind of contribution counts, code or not.

**Good first contributions**

- 🌍 **Translate the interface to English** (and Spanish, Portuguese, German…). The biggest unlock for the project.
- 🐧 **Test on Linux and macOS** with the AI and report what breaks.
- 🏆 **The God-off**: run the same world seed with different local models (Qwen, Llama, Gemma, Mistral, Phi…) and compare. Which model makes the best god? Post your results in [Discussions](https://github.com/sat0oshi/kreabox/discussions).
- 🐛 **Report bugs** with your exported world file attached. It makes them easy to reproduce.

**Bigger ideas**

- New divine powers for the AI (each one is a few lines, see [CONTRIBUTING.md](CONTRIBUTING.md#add-a-new-power-for-the-ai-god)).
- English system prompts, and AI that answers in the player's language.
- The AI God in the browser version (WebGPU or a local Ollama bridge).
- Splitting `core.js` (225 KB) into readable modules.
- Mod support: let players swap the god character, peoples and sprites.

The full list lives in [ROADMAP.md](ROADMAP.md). Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started. Issues and PRs in English or French are both welcome.

## 💛 Share it

If KREABOX made you smile:

- ⭐ **Star the repo**: it's the best way to help other people find it.
- 🎬 **Post a clip** of your AI God at work and tag it `#KREABOX`.
- 🗺️ **Share your best AI-made worlds** (menu → export) in [Discussions › Show and tell](https://github.com/sat0oshi/kreabox/discussions).

## 📜 License and credits

- **Code**: [MIT](LICENSE). Fork it, mod it, ship it.
- **The KARIM character** (name, likeness, sprites, portrait) is © Karim Chisu and is **not** covered by the MIT license. You can redistribute it unmodified as part of KREABOX and its forks. See [app/assets/karim/LICENSE.md](app/assets/karim/LICENSE.md).
- **Third-party assets**: [PixelFX](https://github.com/patch-gg/pixelfx) (MIT), [Kenney Medieval RTS](https://kenney.nl/assets/medieval-rts) (CC0), [Pixel Art Atlas](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m) (CC0). Details in [CREDITS.md](CREDITS.md).
- **AI**: [Qwen3.5 9B](https://huggingface.co/Qwen/Qwen3.5-9B) (Apache 2.0) through [Ollama](https://github.com/ollama/ollama) (MIT). Neither is bundled in this repository.
- Inspired by [WorldBox](https://www.superworldbox.com/). KREABOX is an independent fan-made project, not affiliated with WorldBox or its developers.

<div align="center">
<br>
Made on the Côte d'Azur by <a href="https://karimchisu.com"><b>Karim Chisu</b></a> · <a href="https://www.youtube.com/@Sat0oshi">YouTube</a>
</div>
