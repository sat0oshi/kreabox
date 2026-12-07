# Credits

## Game

Design, code and the KARIM character: **[Karim Chisu](https://karimchisu.com)**, with the help of AI coding assistants.

## Third-party assets

| Asset | Author | License | Where | Notes |
|---|---|---|---|---|
| [PixelFX](https://github.com/patch-gg/pixelfx) v0.3.1 | Patch and Hugo Duprez; `act.js` by Rehan Remade | MIT | `app/assets/pixelfx/`, `third-party/pixelfx/` | 11 effects pre-rendered at 18 fps on a transparent background (blessing, heal, hit-spark, healing-bloom, small-explosion, confetti, portal, zap-hit, frost-nova, energy-core, campfire). Effect code unchanged. Regenerate with `third-party/pixelfx/tools/render.mjs`. Gallery fonts are not distributed. |
| [Medieval RTS](https://kenney.nl/assets/medieval-rts) | Kenney | CC0 | `app/assets/kenney/` | 15 original PNGs, unmodified (mirror used: [meehow/medievalRTS](https://github.com/meehow/medievalRTS)). SHA-256 of each file in `app/assets/visual-provenance.json`. |
| [Pixel Art Atlas 1.4M](https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m) | Angais | CC0 1.0 | `app/assets/atlas/` | 50+ 16×16 sprites (creatures, peoples, boats, inventions). Row IDs in `app/assets/atlas/provenance.json`. |

The full license texts are in each asset folder.

## AI (not bundled in this repository)

| Component | License |
|---|---|
| [Qwen3.5 9B](https://huggingface.co/Qwen/Qwen3.5-9B) by the Qwen team | Apache 2.0 |
| [Ollama](https://github.com/ollama/ollama) | MIT |

The Windows "everything included" build ships both, with their licenses.

## Runtime

[Electron](https://www.electronjs.org/) (MIT).

## Inspiration

[WorldBox](https://www.superworldbox.com/). KREABOX is an independent project, not affiliated with WorldBox.
