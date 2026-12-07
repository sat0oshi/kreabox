# How the AI works

KREABOX has two AI roles. Both talk to the same local model and take turns.

| Role | File | What it controls | Rhythm |
|---|---|---|---|
| **AI God** (Dieu IA) | `app/god-brain.js` | The whole world: terrain, peoples, animals, free buildings, food, healing, a few disasters | One reflection, then ~12 s real-time pause |
| **Kingdom Brain** (Cerveau du royaume) | `app/brain.js` | One kingdom, with its real resources: priorities, construction orders, research | One reflection every ~30 s |

The model runs in Ollama. The Electron main process (`main.cjs`) starts or finds the Ollama server, and `brain-service.cjs` is the only code that talks to it. The game window itself has no network access at all: every `http(s)` request from the renderer is blocked.

## The loop

```
engine ── snapshot + allowed actions ──▶ model ── JSON answer ──▶ validator ──▶ engine
   ▲                                                                              │
   └──────────────────────────── results (✓ / ×) ◀────────────────────────────────┘
```

### 1. Snapshot

`godSnapshot()` builds a small JSON object (capped at 24,000 characters):

- the player's goal, in their own words;
- the current phase: *create the land*, *settle the first inhabitants*, then *let the world evolve*;
- the world split into 20 numbered **regions** (a 5×4 grid), with land tiles, food plants, population and animals;
- up to 12 villages with population, food and region;
- the last 4 decisions and their results;
- diagnostics about real blockers (missing stone or gold for the next era, unreachable sites…);
- `availableOrders`: every action that is possible **right now**, each with an index.

### 2. Model call

`brain-service.cjs` sends it to `/api/chat` with:

- a system prompt describing the rules (in French for now);
- `format`: a JSON schema. For the AI God, `orders` must be an array of at most 3 integers, and each integer must be one of the offered indexes (`enum`). Ollama's structured output makes the model physically unable to answer anything else;
- `temperature: 0`, `num_predict: 550`, `think: false`, context 8,192 tokens (god) or 4,096 (kingdom).

### 3. Validation

`validateDecision()` (covered by `test/brain-validate.test.cjs`) rejects:

- orders that are not in `availableOrders`;
- duplicates, or two priorities for the same village;
- more than 3 orders;
- more than one destructive action (`kill`, `remove`, `water`, `meteor`) per turn.

If the answer is invalid, the model gets one retry with the error message. If it fails again, nothing is applied and the simulation continues.

### 4. Application and feedback

The game applies each order only if it is still possible at that moment (the world kept moving while the model was thinking). The panel shows ✓ for applied orders and × for refused ones, and those results go into the next snapshot's memory.

## Safety rails in the game itself

- Destructive powers are only offered after several reflections, once the world has enough inhabitants.
- Removing a building leaves a ruin. KARIM can never be removed by the AI.
- The player picks which families of powers the AI God may use, and can pause or stop it at any time.
- After loading a save, the AI God stays off until the player turns it back on.

## Engine discovery

When the game starts with `--with-ai`, `main.cjs` looks for an engine in this order:

1. `IA/runtime/ollama(.exe)` + `IA/models/` next to the portable build (the "everything included" ZIP);
2. `ai/runtime/` + `ai/models/` inside the source folder;
3. an Ollama server already running at `KREABOX_OLLAMA_URL` (default `http://127.0.0.1:11434`).

In cases 1 and 2, the game starts its own Ollama on a free port bound to `127.0.0.1` with cloud features disabled, and kills it when the game closes. In case 3 it uses your server and leaves it running.

The model name defaults to `qwen3.5:9b` and can be changed with `KREABOX_MODEL`.

## Ideas to push it further

- English prompts, or prompts in the player's language.
- Let the god plan over several turns ("story arcs") with a longer memory.
- A benchmark mode: same seed, same goal, N turns, and a score (population, eras reached, diversity, survival).
- Let the Kingdom Brains of rival kingdoms negotiate with each other.
