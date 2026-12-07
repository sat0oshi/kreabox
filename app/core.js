

        /* ============================================================================
         * 1. SYNTHESIZED RETRO AUDIO ENGINE (Web Audio API)
         * ============================================================================ */
        class SoundEngine {
            constructor() {
                this.ctx = null;
                this.muted = false;
            }
            init() {
                if (!this.ctx) {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (AudioCtx) this.ctx = new AudioCtx();
                }
                if (this.ctx && this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
            }
            play(type) {
                if (this.muted) return;
                this.init();
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                if (type === 'click') {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(540, now);
                    osc.frequency.exponentialRampToValueAtTime(820, now + 0.045);
                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.linearRampToValueAtTime(0.001, now + 0.045);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.045);
                } else if (type === 'spawn') {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(280, now);
                    osc.frequency.exponentialRampToValueAtTime(660, now + 0.11);
                    gain.gain.setValueAtTime(0.07, now);
                    gain.gain.linearRampToValueAtTime(0.001, now + 0.12);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.12);
                } else if (type === 'explosion' || type === 'nuke') {
                    const duration = type === 'nuke' ? 1.5 : 0.45;
                    const bufferSize = this.ctx.sampleRate * duration;
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (worldRandom() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * (type === 'nuke' ? 0.5 : 0.15)));
                    }
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(type === 'nuke' ? 380 : 620, now);
                    filter.frequency.linearRampToValueAtTime(55, now + duration);
                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(type === 'nuke' ? 0.32 : 0.16, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    noise.start(now);
                } else if (type === 'lightning') {
                    const duration = 0.6;
                    const bufferSize = this.ctx.sampleRate * duration;
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (worldRandom() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.18));
                    }
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'bandpass';
                    filter.frequency.setValueAtTime(1300, now);
                    filter.frequency.exponentialRampToValueAtTime(160, now + duration);
                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(0.25, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    noise.start(now);
                } else if (type === 'bless') {
                    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
                        gain.gain.setValueAtTime(0.05, now + idx * 0.045);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.22);
                        osc.connect(gain);
                        gain.connect(this.ctx.destination);
                        osc.start(now + idx * 0.045);
                        osc.stop(now + idx * 0.045 + 0.22);
                    });
                }
            }
        }
        const sfx = new SoundEngine();

        /* ============================================================================
         * 2. WORLD CONSTANTS, HD BIOMES & DATA STRUCTURES
         * ============================================================================ */
        const GRID_W = 144;
        const GRID_H = 90;
        const TILE_SIZE = 12; // 12x12 pixel tiles for ultra-detailed sub-pixel art

        // Terrain IDs
        const T_DEEP_WATER = 0;
        const T_SHALLOW_WATER = 1;
        const T_SAND = 2;
        const T_DIRT_ROAD = 3; // Village roads & cobblestone paths
        const T_FARM_FIELD = 4; // Cultivated farm rows
        const T_GRASS = 5;
        const T_FOREST = 6;
        const T_SAVANNA = 7;
        const T_SNOW = 8;
        const T_MOUNTAIN = 9;
        const T_SNOW_PEAK = 10;
        const T_LAVA = 11;
        const T_WASTELAND = 12;

        // Authentic WorldBox Color Palettes (Matched to screenshots 1, 5, 6)
        const BIOME_COLORS = {
            [T_DEEP_WATER]:    ['#1d5996', '#2160a1', '#18508a', '#2566a8'],
            [T_SHALLOW_WATER]: ['#4798d6', '#52a2e0', '#3f8ec9', '#5aaae8'],
            [T_SAND]:          ['#e6cf8b', '#dec57e', '#edd693', '#d6bc74'],
            [T_DIRT_ROAD]:     ['#c29b70', '#b58d62', '#cca67a', '#a88057'],
            [T_FARM_FIELD]:    ['#8f5d38', '#7d4f2d', '#99653f', '#734726'],
            [T_GRASS]:         ['#5cb84d', '#54ad46', '#65c255', '#4ea340'],
            [T_FOREST]:        ['#378243', '#31783c', '#3e8c4b', '#2c6e36'],
            [T_SAVANNA]:       ['#b5a945', '#aba03d', '#bfb34d', '#9e9336'],
            [T_SNOW]:          ['#dce7eb', '#d2dfe3', '#e4eff2', '#c8d6db'],
            [T_MOUNTAIN]:      ['#52565c', '#4a4e54', '#5b5f66', '#42464b'],
            [T_SNOW_PEAK]:     ['#eef5f7', '#e4edf0', '#f5fafc', '#d7e2e6'],
            [T_LAVA]:          ['#ff5900', '#ff8800', '#ff3300', '#ffaa00'],
            [T_WASTELAND]:     ['#3b3530', '#302b27', '#453e38', '#292521']
        };

        // Flora / Resource Prop IDs
        const PROP_NONE = 0;
        const PROP_OAK_TREE = 1;
        const PROP_PINE_SNOW = 2;
        const PROP_PINE_GREEN = 3;
        const PROP_PALM = 4;
        const PROP_BERRY = 5;
        const PROP_WHEAT = 6;
        const PROP_STONE = 7;
        const PROP_GOLD = 8;
        const PROP_IRON = 9;
        const PROP_GEYSER = 10;
        const PROP_FLOWERS = 11;

        // World Grid State
        const terrain = new Uint8Array(GRID_W * GRID_H);
        const tileVariant = new Uint8Array(GRID_W * GRID_H);
        const props = new Uint8Array(GRID_W * GRID_H);
        const fireTimer = new Uint8Array(GRID_W * GRID_H);
        const ownerKingdom = new Int16Array(GRID_W * GRID_H).fill(-1);

        // Dynamic Entities
        let units = [];
        let buildings = [];
        let kingdoms = [];
        let particles = [];
        let clouds = [];
        let tornadoes = [];
        let lightningBolts = [];
        let projectiles = [];
        let shockwaves = [];

        // Simulation Counters
        let simSpeed = 1;
        let worldYear = 1;
        let worldMonth = 1;
        let tickCount = 0;
        let totalDeaths = 0;
        let showTerritories = false;
        let selectedUnit = null;
        let savedSnapshot = null;

        const worldLaws = {
            diplomacy: true,
            expansion: true,
            hungerAge: true,
            natureGrowth: true,
            monsterSpawn: false
        };

        /* ============================================================================
         * 3. PIXEL-ART SPRITE MATRIX ENGINE (Cached Offscreen Canvases)
         * ============================================================================ */
        const spriteCache = {};

        function createPixelSprite(key, matrix, palette, scale = 1, addOutline = true) {
            if (spriteCache[key]) return spriteCache[key];
            const h = matrix.length;
            const w = matrix[0].length;
            const pad = addOutline ? 2 : 0;
            const c = document.createElement('canvas');
            c.width = (w + pad) * scale;
            c.height = (h + pad) * scale;
            const cx = c.getContext('2d');
            const offset = addOutline ? 1 : 0;

            // Optional 1px dark pixel-art outline like Image 2 sprite sheet
            if (addOutline) {
                cx.fillStyle = '#111318';
                for (let y = 0; y < h; y++) {
                    for (let x = 0; x < w; x++) {
                        const ch = matrix[y][x];
                        if (ch !== '.' && ch !== ' ' && palette[ch]) {
                            cx.fillRect((x + offset - 1) * scale, (y + offset) * scale, scale, scale);
                            cx.fillRect((x + offset + 1) * scale, (y + offset) * scale, scale, scale);
                            cx.fillRect((x + offset) * scale, (y + offset - 1) * scale, scale, scale);
                            cx.fillRect((x + offset) * scale, (y + offset + 1) * scale, scale, scale);
                        }
                    }
                }
            }

            // Fill crisp pixel colors
            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const ch = matrix[y][x];
                    if (ch !== '.' && ch !== ' ' && palette[ch]) {
                        cx.fillStyle = palette[ch];
                        cx.fillRect((x + offset) * scale, (y + offset) * scale, scale, scale);
                    }
                }
            }
            spriteCache[key] = c;
            return c;
        }

        // Pre-compile High-Detail Flora & Building Sprites (Images 1, 5, 6)
        function initStaticSprites() {
            // 1. Lush Snow Pine Tree
            createPixelSprite('tree_pine_snow', [
                '......WW......',
                '.....WWWW.....',
                '....WGGGGW....',
                '...WWGGGGWW...',
                '....GGGGGG....',
                '...WGGDDGGW...',
                '..WWGGGGGGWW..',
                '....GGDDGG....',
                '..WWGGGGGGWW..',
                '.WWWGGDDGGWWW.',
                '..GGGGGGGGGG..',
                '.WGGDDDDDDGGW.',
                '..DDDDDDDDDD..',
                '.....TTTT.....',
                '.....TTTT.....',
                '....TTTTTT....'
            ], {
                W: '#eef5f7', G: '#4a8568', D: '#2f5c47', T: '#63412c'
            }, 1, true);

            // 2. Green Forest Pine
            createPixelSprite('tree_pine_green', [
                '......LL......',
                '.....LLLL.....',
                '....LLGGLL....',
                '...LLLGGLLL...',
                '....GGGGGG....',
                '...LGGDDGGL...',
                '..LLGGGGGGLL..',
                '....GGDDGG....',
                '..LLGGGGGGLL..',
                '.LLLGGDDGGLLL.',
                '..GGGGGGGGGG..',
                '.LGGDDDDDDGGL.',
                '..DDDDDDDDDD..',
                '.....TTTT.....',
                '.....TTTT.....',
                '....TTTTTT....'
            ], {
                L: '#5bb365', G: '#3c8c4a', D: '#276334', T: '#63412c'
            }, 1, true);

            // 3. Lush Deciduous Oak Tree
            createPixelSprite('tree_oak', [
                '....LLLLLL....',
                '..LLLLLLLLLL..',
                '.LLLLGGGGLLLL.',
                '.LLGGGGGGGGLL.',
                'LLGGGGGGGGGGLL',
                'LLGGGDDDDGGGLL',
                '.GGGGDDDDGGGG.',
                '..DDDDDDDDDD..',
                '.....TTTT.....',
                '.....TTTT.....',
                '....TTTTTT....',
                '....TTTTTT....'
            ], {
                L: '#78d656', G: '#4da83b', D: '#2f7525', T: '#6e472b'
            }, 1, true);

            // 4. Tropical Palm Tree
            createPixelSprite('tree_palm', [
                '..LLLL..LLLL..',
                '.LLGGLLLLGGLL.',
                'LL....GG....LL',
                '.....YYYY.....',
                '......TT......',
                '......TT......',
                '.....TT.......',
                '.....TT.......',
                '....TTTT......'
            ], {
                L: '#78d656', G: '#4da83b', Y: '#d9a336', T: '#8c5833'
            }, 1, true);

            // 5. Mine Entrance in Rock
            createPixelSprite('building_mine', [
                '....RRRRRRRR....',
                '..RRRRLLLLRRRR..',
                '.RRRLLLLLLLLRRR.',
                '.RRLLWWWWWWLLRR.',
                'RRLLWBBBBBBWLLRR',
                'RRLLWBBBBBBWLLRR',
                'RRRRWBBBBBBWRRRR',
                'RRRRWBBBBBBWRRRR',
                '.GGGGGGGGGGGGGG.'
            ], {
                R: '#5a6069', L: '#7c848f', W: '#8c5a32', B: '#141619', G: '#9ca3af'
            }, 1, true);

            // 6. Golden City Fountain / Statue
            createPixelSprite('building_fountain', [
                '......YY......',
                '....YYYYYY....',
                '.....YYYY.....',
                '......YY......',
                '...SSSSSSSS...',
                '..SSBBBBBBSS..',
                '.SSBBBBBBBBSS.',
                '.SSBBWWWWBBSS.',
                '..SSSSSSSSSS..',
                '...SSSSSSSS...'
            ], {
                Y: '#f8cc16', S: '#94a3b8', B: '#38bdf8', W: '#e0f2fe'
            }, 1, true);

            // 7. Village Well
            createPixelSprite('building_well', [
                '..WWWWWWWW..',
                '.WWWWWWWWWW.',
                '..T......T..',
                '..T......T..',
                '.SSSSSSSSSS.',
                '.SSBBBBBBSS.',
                '.SSSSSSSSSS.',
                '..SSSSSSSS..'
            ], {
                W: '#854d27', T: '#5c3418', S: '#94a3b8', B: '#2563eb'
            }, 1, true);

            // 8. Charred Black Ruin (Image 6 destroyed buildings)
            createPixelSprite('building_ruin', [
                '..............',
                '..DD......DD..',
                '.DDDD....DDDD.',
                '.DDBBDDDDBBDD.',
                'DDBBBBBBBBBBDD',
                'DDBBBOOOOBBBDD',
                'DDDDDOOOODDDDD'
            ], {
                D: '#262629', B: '#141417', O: '#ff5500'
            }, 1, true);
        }

        // Dynamic Kingdom-Colored Half-Timbered House & Grand Castle Generator
        function getBuildingSprite(type, roofColorKey, snowRoof = false) {
            const cacheKey = `bld_${type}_${roofColorKey}_${snowRoof ? 'snow' : 'norm'}`;
            if (spriteCache[cacheKey]) return spriteCache[cacheKey];

            const roofPalettes = {
                blue:   { R: snowRoof ? '#d8e3e8' : '#2563eb', D: snowRoof ? '#94a3b8' : '#1d4ed8', H: '#60a5fa' },
                red:    { R: snowRoof ? '#d8e3e8' : '#dc2626', D: snowRoof ? '#94a3b8' : '#991b1b', H: '#f87171' },
                green:  { R: snowRoof ? '#d8e3e8' : '#16a34a', D: snowRoof ? '#94a3b8' : '#14532d', H: '#4ade80' },
                purple: { R: snowRoof ? '#d8e3e8' : '#7c3aed', D: snowRoof ? '#94a3b8' : '#4c1d95', H: '#a78bfa' },
                gold:   { R: snowRoof ? '#d8e3e8' : '#d97706', D: snowRoof ? '#94a3b8' : '#92400e', H: '#fbbf24' }
            };
            const rp = roofPalettes[roofColorKey] || roofPalettes.blue;
            const palette = {
                R: rp.R, D: rp.D, H: rp.H,
                W: '#e5dec9', // Half-timbered beige wall
                S: '#949ba6', // Stonework
                T: '#6e472b', // Timber beams
                Y: '#fde047', // Lit window
                B: '#382212'  // Wooden door
            };

            if (type === 'house') {
                return createPixelSprite(cacheKey, [
                    '.....RRRR.....',
                    '....RRRRRR....',
                    '...RRRRRRRR...',
                    '..RRRRRRRRRR..',
                    '.DDDDDDDDDDDD.',
                    '..WWTWWWWWTW..',
                    '..WWYWWWWYWW..',
                    '..TTTTTTTTTT..',
                    '..WWWWWBBWWW..',
                    '..WWWWWBBWWW..',
                    '..SSSSSSSSSS..'
                ], palette, 1, true);
            } else if (type === 'hall') {
                // Grand Twin-Tower Castle / Town Hall (Image 1 bottom & Image 6 right)
                return createPixelSprite(cacheKey, [
                    '..RRR..........RRR..',
                    '.RRRRR........RRRRR.',
                    'DDDDDDD..RR..DDDDDDD',
                    '.SSYSS..RRRR..SSYSS.',
                    '.SSSSS.RRRRRR.SSSSS.',
                    '.SSSSSDDDDDDDDSSSSS.',
                    '.SSYSSWWWWWWWWSSYSS.',
                    '.SSSSSWYYWWYYWSSSSS.',
                    '.SSSSSTTTTTTTTSSSSS.',
                    '.SSSSSWWWBBWWWSSSSS.',
                    '.SSSSSWWWBBWWWSSSSS.',
                    '.SSSSSSSSSSSSSSSSSS.'
                ], palette, 1, true);
            } else if (type === 'windmill') {
                // Windmill Tower base (Blades rotate dynamically in renderScene!)
                return createPixelSprite(cacheKey, [
                    '....RRRR....',
                    '...RRRRRR...',
                    '..DDDDDDDD..',
                    '...WWWWWW...',
                    '...WWYYWW...',
                    '..TTTTTTTT..',
                    '..WWWWWWWW..',
                    '..WWWBBWWW..',
                    '..SSSSSSSS..'
                ], palette, 1, true);
            }
            return spriteCache['building_well'];
        }

        /* ============================================================================
         * 4. AUTHENTIC CREATURE & HERO PIXEL SPRITES (Image 2 & 4 Sprite Sheet)
         * ============================================================================ */
        const UNIT_ARCHETYPES = {
            // Civilizations (Row 1 of Image 2)
            human: {
                name: 'Humain', category: 'civ', hp: 110, dmg: 14, speed: 0.062, weapon: 'Fourche / Épée',
                palette: { H: '#6e472b', S: '#f5cba7', C: '#3b82f6', P: '#1e3a8a', W: '#94a3b8' },
                matrix: [
                    '...HHHH...',
                    '...HSSH...',
                    '...SSSS...',
                    '.W.CCCC...',
                    'WWWCCCC...',
                    '.W.CCCC...',
                    '...PPPP...',
                    '...P..P...'
                ]
            },
            elf: {
                name: 'Elfe Sylvain', category: 'civ', hp: 95, dmg: 16, speed: 0.078, ranged: true, weapon: 'Arc Elfique',
                palette: { H: '#fde047', S: '#fef08a', C: '#16a34a', P: '#14532d', W: '#a16207' },
                matrix: [
                    '...HHHH...',
                    '..HSSSSH..',
                    '...SSSS...',
                    '...CCCC.W.',
                    '...CCCC.W.',
                    '...CCCC.W.',
                    '...PPPP...',
                    '...P..P...'
                ]
            },
            dwarf: {
                name: 'Nain des Monts', category: 'civ', hp: 155, dmg: 19, speed: 0.054, weapon: 'Marteau de Guerre',
                palette: { H: '#94a3b8', S: '#f5cba7', B: '#b45309', C: '#dc2626', P: '#475569' },
                matrix: [
                    '...HHHH...',
                    '...SSSS...',
                    '..BBBBBB..',
                    'HH.BBBB...',
                    'HHCCCCCC..',
                    '..CCCCCC..',
                    '...PPPP...',
                    '...P..P...'
                ]
            },
            orc: {
                name: 'Orc Guerrier', category: 'civ', hp: 165, dmg: 22, speed: 0.066, weapon: 'Hache Brutale',
                palette: { G: '#4d7c0f', D: '#365314', A: '#991b1b', W: '#cbd5e1', P: '#451a03' },
                matrix: [
                    '...GGGG...',
                    '..GGGGGG..',
                    'WW.GGGG...',
                    'WWAGGGGGA.',
                    '..GGGGGG..',
                    '...PPPP...',
                    '...PPPP...',
                    '..PP..PP..'
                ]
            },

            // Mages, Specials & Bosses (Rows 1, 2, 8, 9 of Image 2 & 4)
            white_mage: {
                name: 'Mage Blanc', category: 'hero', hp: 180, dmg: 28, speed: 0.065, ranged: true, projColor: '#38bdf8', weapon: 'Bâton Sacré',
                palette: { B: '#38bdf8', W: '#f8fafc', S: '#f5cba7', Y: '#facc15' },
                matrix: [
                    '....BB....',
                    '...BBBB...',
                    '..BBBBBB..',
                    '...SSSS...',
                    'Y..WWWW...',
                    'W..WWWW...',
                    'W.WWWWWW..',
                    'W.WWWWWW..'
                ]
            },
            evil_mage: {
                name: 'Mage Noir', category: 'monster', hp: 220, dmg: 34, speed: 0.065, ranged: true, projColor: '#f97316', weapon: 'Bâton de Feu',
                palette: { R: '#dc2626', P: '#6b21a8', Y: '#facc15', D: '#111827' },
                matrix: [
                    '...RRRR...',
                    '..RRDDRR..',
                    '..RRYYRR..',
                    'Y.PPPPPP..',
                    'Y.PRRRRP..',
                    'Y.PPPPPP..',
                    '..PPPPPP..',
                    '..PP..PP..'
                ]
            },
            necromancer: {
                name: 'Nécromancien', category: 'undead', hp: 200, dmg: 26, speed: 0.06, ranged: true, projColor: '#a855f7', weapon: 'Sceptre Osseux',
                palette: { P: '#7e22ce', D: '#3b0764', W: '#e2e8f0', G: '#84cc16' },
                matrix: [
                    '...PPPP...',
                    '..PPWWPP..',
                    '...WWWW...',
                    'G.PPPPPP..',
                    'W.PDDDDP..',
                    'W.PPPPPP..',
                    '..PPPPPP..',
                    '..PP..PP..'
                ]
            },
            plague_doctor: {
                name: 'Docteur Peste', category: 'hero', hp: 150, dmg: 18, speed: 0.068, weapon: 'Lanterne Purificatrice',
                palette: { D: '#1e293b', W: '#e2e8f0', Y: '#facc15' },
                matrix: [
                    '..DDDDDD..',
                    '...WWWW...',
                    '...WWWWWW.',
                    'Y..DDDD...',
                    'Y..DDDD...',
                    '...DDDD...',
                    '..DDDDDD..',
                    '..DD..DD..'
                ]
            },
            demon: {
                name: 'Démon Cornu', category: 'monster', hp: 280, dmg: 32, speed: 0.075, weapon: 'Lame Infernale',
                palette: { R: '#ef4444', D: '#991b1b', Y: '#facc15', B: '#1f2937' },
                matrix: [
                    '.B......B.',
                    '..RRRRRR..',
                    '..RYYRYR..',
                    '.RRRRRRRR.',
                    '.DRRRRRRD.',
                    '..RRRRRR..',
                    '..BBBBBB..',
                    '..BB..BB..'
                ]
            },
            coldone: {
                name: 'Marcheur de Glace', category: 'monster', hp: 230, dmg: 26, speed: 0.07, weapon: 'Lance de Givre',
                palette: { C: '#38bdf8', L: '#bae6fd', D: '#0284c7' },
                matrix: [
                    '..LLLLLL..',
                    '..CCCCCC..',
                    'L.CDDDDC..',
                    'L.CCCCCC..',
                    'L.CCCCCC..',
                    '..DDDDDD..',
                    '..CC..CC..',
                    '..LL..LL..'
                ]
            },
            angel: {
                name: 'Ange Divin', category: 'hero', hp: 260, dmg: 30, speed: 0.085, ranged: true, projColor: '#fde047', weapon: 'Lumière Céleste',
                palette: { Y: '#facc15', W: '#ffffff', S: '#fde68a', B: '#bae6fd' },
                matrix: [
                    '...YYYY...',
                    '....SS....',
                    '.WW.SS.WW.',
                    'WWWWBBWWWW',
                    'WW.WWWW.WW',
                    '...WWWW...',
                    '..WWWWWW..',
                    '...W..W...'
                ]
            },
            alien: {
                name: 'Alien Blaster', category: 'monster', hp: 210, dmg: 30, speed: 0.08, ranged: true, projColor: '#a855f7', weapon: 'Blaster Plasma',
                palette: { G: '#4ade80', B: '#1e293b', S: '#38bdf8', P: '#d946ef' },
                matrix: [
                    '..GGGGGG..',
                    '.GBBGGbbG.',
                    '..GGGGGG..',
                    'PP.SSSS...',
                    'P..SSSS...',
                    '...SSSS...',
                    '...B..B...',
                    '..BB..BB..'
                ]
            },
            snowman: {
                name: 'Bonhomme de Neige', category: 'monster', hp: 120, dmg: 14, speed: 0.055, ranged: true, projColor: '#ffffff', weapon: 'Boules de Neige',
                palette: { W: '#ffffff', B: '#2563eb', O: '#f97316', D: '#1e293b' },
                matrix: [
                    '...DDDD...',
                    '...WWWW...',
                    '...WOO....',
                    '..BBBBBB..',
                    '.WWWWWWWW.',
                    '.WWWDWWWW.',
                    '.WWWWWWWW.',
                    '..WWWWWW..'
                ]
            },
            zombie: {
                name: 'Zombie Infecté', category: 'undead', hp: 110, dmg: 15, speed: 0.045, weapon: 'Morsure Virale',
                palette: { G: '#65a30d', D: '#3f6212', C: '#475569', R: '#dc2626' },
                matrix: [
                    '...GGGG...',
                    '...GRGG...',
                    'GGGGGGG...',
                    '...CCCC...',
                    '...CCCC...',
                    '...DDDD...',
                    '...D..D...',
                    '...D..D...'
                ]
            },
            skeleton: {
                name: 'Squelette', category: 'undead', hp: 85, dmg: 16, speed: 0.065, weapon: 'Épée Ancienne',
                palette: { W: '#f1f5f9', G: '#94a3b8', D: '#0f172a' },
                matrix: [
                    '...WWWW...',
                    '...WDWD...',
                    'G..WWWW...',
                    'G.WWWWWW..',
                    'G..GGGG...',
                    '...WWWW...',
                    '...W..W...',
                    '...W..W...'
                ]
            },
            slime: {
                name: 'Gentleman Slime', category: 'monster', hp: 140, dmg: 14, speed: 0.05, weapon: 'Acide Visqueux',
                palette: { G: '#4ade80', D: '#16a34a', B: '#1e293b' },
                matrix: [
                    '...BBBB...',
                    '..BBBBBB..',
                    '..GGGGGG..',
                    '.GGGGGGGG.',
                    'GGBGGBGGGG',
                    'GGGGGGGGGG',
                    'DDDDDDDDDD'
                ]
            },

            // Wildlife & Beasts (Rows 5, 6, 7 of Image 2)
            sheep: {
                name: 'Mouton', category: 'animal', hp: 40, dmg: 0, speed: 0.042, weapon: 'Pacifique',
                palette: { W: '#f8fafc', G: '#cbd5e1', D: '#334155' },
                matrix: [
                    '..WWWWWW..',
                    '.WWWWWWWW.',
                    'DDWWWWWWWW',
                    'DDGGGGGGGG',
                    '..D....D..'
                ]
            },
            cow: {
                name: 'Vache Laitière', category: 'animal', hp: 65, dmg: 0, speed: 0.04, weapon: 'Pacifique',
                palette: { W: '#f8fafc', B: '#334155', P: '#f472b6' },
                matrix: [
                    'BB.WWBBWW.',
                    'BBWWWWBBWW',
                    '.WWWWPPPWW',
                    '..B....B..'
                ]
            },
            chicken: {
                name: 'Poule', category: 'animal', hp: 25, dmg: 0, speed: 0.055, weapon: 'Bec',
                palette: { W: '#ffffff', R: '#ef4444', Y: '#facc15' },
                matrix: [
                    '.R....',
                    'YWW..W',
                    '.WWWWW',
                    '..Y.Y.'
                ]
            },
            wolf: {
                name: 'Loup Sauvage', category: 'predator', hp: 85, dmg: 14, speed: 0.088, weapon: 'Crocs Acérés',
                palette: { G: '#64748b', L: '#94a3b8', D: '#1e293b', R: '#ef4444' },
                matrix: [
                    'D.D.......',
                    'DRGGGG..GG',
                    'GGGGGGGGGG',
                    '.LLLLLLLL.',
                    '.G.G..G.G.'
                ]
            },
            bear: {
                name: 'Ours Brun', category: 'predator', hp: 220, dmg: 26, speed: 0.058, weapon: 'Griffes Lourdes',
                palette: { B: '#78350f', D: '#451a03', L: '#a16207' },
                matrix: [
                    '.B..B.....',
                    'BBBBBBBB..',
                    'LLBBBBBBBB',
                    '.BBBBBBBB.',
                    '.DDDDDDDD.',
                    '.D.D..D.D.'
                ]
            },
            fox: {
                name: 'Renard Rusé', category: 'animal', hp: 45, dmg: 6, speed: 0.08, weapon: 'Morsure',
                palette: { O: '#ea580c', W: '#ffffff', D: '#1e293b' },
                matrix: [
                    'O.O.....WW',
                    'OOOOOO.OOO',
                    'WWOOOOOOO.',
                    '.D.D..D.D.'
                ]
            },
            penguin: {
                name: 'Pingouin', category: 'animal', hp: 35, dmg: 0, speed: 0.045, weapon: 'Glissade',
                palette: { D: '#1e293b', W: '#f8fafc', Y: '#facc15' },
                matrix: [
                    '.DDDD.',
                    'YDWWDD',
                    '.WWWW.',
                    '.WWWW.',
                    '.Y..Y.'
                ]
            },
            turtle: {
                name: 'Tortue', category: 'animal', hp: 90, dmg: 0, speed: 0.025, weapon: 'Carapace',
                palette: { G: '#4ade80', B: '#854d27', D: '#3f6212' },
                matrix: [
                    '..BBBB..',
                    '.BBBBBB.',
                    'GGDDDDDD',
                    '.G....G.'
                ]
            },
            crocodile: {
                name: 'Crocodile', category: 'predator', hp: 160, dmg: 24, speed: 0.055, weapon: 'Mâchoire d\'Acier',
                palette: { G: '#15803d', L: '#4ade80', W: '#ffffff' },
                matrix: [
                    'GGGGGGGG....',
                    'WWWWGGGGGGGG',
                    'LLLLLLLLLLLL',
                    '.G..G..G..G.'
                ]
            },
            unicorn: {
                name: 'Licorne Magique', category: 'hero', hp: 190, dmg: 22, speed: 0.095, weapon: 'Corne Stellaire',
                palette: { W: '#ffffff', P: '#f472b6', C: '#38bdf8', Y: '#facc15' },
                matrix: [
                    'Y.WW......',
                    '.WWWWPP...',
                    '.WWWWWWWWC',
                    '.WWWWWWWWP',
                    '..W.W..W.W'
                ]
            },

            // Giant Flying & Boss Entities (Row 9 of Image 2 + Image 1 Santa)
            dragon: {
                name: 'Dragon Ancestral', category: 'flying', hp: 850, dmg: 45, speed: 0.11, weapon: 'Souffle Volcanique',
                palette: { R: '#dc2626', D: '#991b1b', O: '#f97316', Y: '#fde047' },
                matrix: [
                    '....DD......DD....',
                    '..DDRRDD..DDRRDD..',
                    '.DDRRRRRDDRRRRRDD.',
                    'DDRRRRRRRRRRRRRRDD',
                    '..RRRROOOOOORRRR..',
                    '....RRRRRRRRRR....',
                    '.....RYYRYYRR.....',
                    '......OOOOOO......'
                ]
            },
            crabzilla: {
                name: 'Crabzilla Titan', category: 'monster', hp: 1500, dmg: 65, speed: 0.048, weapon: 'Pinces Sismiques',
                palette: { R: '#ef4444', D: '#991b1b', O: '#fb923c', Y: '#fde047' },
                matrix: [
                    '.RR..........RR.',
                    'RRRR..RRRR..RRRR',
                    'RR..RRRRRRRR..RR',
                    '..RRRRYYYYRRRR..',
                    '.DDDDDDDDDDDDDD.',
                    'OO.DDDDDDDDDD.OO',
                    'OO..OO....OO..OO'
                ]
            },
            santa: {
                name: 'Père Noël Bombardier', category: 'flying', hp: 600, dmg: 40, speed: 0.12, weapon: 'Cadeaux Explosifs',
                palette: { R: '#dc2626', W: '#ffffff', Y: '#facc15', B: '#854d27', L: '#a16207' },
                matrix: [
                    '....WW............',
                    '...RRRR.......LL..',
                    '..WWWWWW.....BBBB.',
                    '.RRRRRRRRYYYYBBBB.',
                    'YYYYYYYYY....B..B.'
                ]
            },
            ufo: {
                name: 'OVNI Extraterrestre', category: 'flying', hp: 650, dmg: 42, speed: 0.13, weapon: 'Laser Orbital',
                palette: { C: '#38bdf8', G: '#64748b', L: '#cbd5e1', Y: '#a3e635' },
                matrix: [
                    '....CCCCCC....',
                    '...CCCCCCCC...',
                    '.GGGGGGGGGGGG.',
                    'LLLLYYYYYYLLLL',
                    '..GGGGGGGGGG..'
                ]
            }
        };

        /* ============================================================================
         * 5. TRAITS SYSTEM & PIXEL ICON PALETTE
         * ============================================================================ */
        const TRAITS_CATALOG = [
            { id: 'immortal',   name: 'Immortel',       icon: '♾️', bg: '#1e293b', border: '#facc15', desc: 'Ne meurt jamais de vieillesse et résiste à la maladie' },
            { id: 'blessed',    name: 'Béni',           icon: '✨', bg: '#3b2f13', border: '#f8cc16', desc: '+60 PV, +10 Dégâts et aura divine dorée', hpBonus: 60, dmgBonus: 10 },
            { id: 'giant',      name: 'Géant',          icon: '🗿', bg: '#1e293b', border: '#60a5fa', desc: 'Taille colossale, +80 PV et +8 Dégâts', hpBonus: 80, dmgBonus: 8 },
            { id: 'regen',      name: 'Régénération',   icon: '💚', bg: '#064e3b', border: '#34d399', desc: 'Restaure ses points de vie chaque année', regen: true },
            { id: 'pyro',       name: 'Pyromane',       icon: '🔥', bg: '#451a03', border: '#f97316', desc: 'Enflamme ses ennemis et le sol autour de lui', pyro: true },
            { id: 'energized',  name: 'Électrifié',     icon: '⚡', bg: '#172554', border: '#38bdf8', desc: 'Vitesse accrue et foudroie à sa mort', speedBonus: 0.03 },
            { id: 'kingslayer', name: 'Tueur de Rois',  icon: '👑', bg: '#3b0764', border: '#c084fc', desc: 'A terrassé un monarque au combat (+12 Dégâts)', dmgBonus: 12 },
            { id: 'dragonslayer',name: 'Tueur de Dragon',icon: '🐉', bg: '#450a0a', border: '#f87171', desc: 'Héros légendaire (+100 PV, +18 Dégâts)', hpBonus: 100, dmgBonus: 18 },
            { id: 'genius',     name: 'Génie',          icon: '🧠', bg: '#1e1b4b', border: '#818cf8', desc: 'Bâtit et récolte deux fois plus vite' },
            { id: 'acid_blood', name: 'Sang Acide',     icon: '🧪', bg: '#1a2e05', border: '#a3e635', desc: 'Projette de l\'acide corrosif quand il est blessé' },
            { id: 'plague',     name: 'Peste Violette', icon: '🦠', bg: '#3b0764', border: '#e879f9', desc: 'Contamine les unités proches et ronge les PV' },
            { id: 'madness',    name: 'Folie Furieuse', icon: '🤪', bg: '#4c0519', border: '#fb7185', desc: 'Attaque absolument tout ce qui bouge !', dmgBonus: 10 }
        ];

        /* ============================================================================
         * 6. TOOLBAR CATEGORIES & DEFINITIONS
         * ============================================================================ */
        const TOOL_CATEGORIES = {
            terrain: [
                { id: 'inspect', name: 'Inspecteur Divin', icon: '🔍', desc: 'Inspecter une unité et modifier ses traits' },
                { id: 't_deep', name: 'Océan Profond', icon: '🌊', desc: 'Creuser des abysses marins' },
                { id: 't_shallow', name: 'Lagon & Côtes', icon: '💧', desc: 'Eau peu profonde avec écume animée' },
                { id: 't_sand', name: 'Plage de Sable', icon: '🏖️', desc: 'Sable doré côtier' },
                { id: 't_grass', name: 'Prairie Verte', icon: '🌱', desc: 'Herbe fertile avec bordures fleuries' },
                { id: 't_forest', name: 'Forêt Dense', icon: '🌿', desc: 'Sol forestier sombre et riche' },
                { id: 't_snow', name: 'Toundra Neigeuse', icon: '🌨️', desc: 'Plaine enneigée' },
                { id: 't_mountain', name: 'Montagne 3D', icon: '⛰️', desc: 'Falaises rocheuses en relief' },
                { id: 't_snow_peak', name: 'Sommet Glacé', icon: '🏔️', desc: 'Haute montagne enneigée' },
                { id: 't_road', name: 'Route Pavée', icon: '🛤️', desc: 'Tracer des routes de village' },
                { id: 't_farm', name: 'Champs Agricoles', icon: '🌾', desc: 'Terre labourée pour le blé' },
                { id: 't_lava', name: 'Lave en Fusion', icon: '🌋', desc: 'Magma ardent lumineux' },
                { id: 'shovel_up', name: 'Élever Relief', icon: '🔼', desc: 'Augmente l\'altitude du sol' },
                { id: 'shovel_down', name: 'Creuser Sol', icon: '🔽', desc: 'Abaisse l\'altitude du sol' }
            ],
            civs: [
                { id: 'inspect', name: 'Inspecteur & Traits', icon: '🔍', desc: 'Cliquer sur un habitant pour voir son équipement et éditer ses traits' },
                { id: 'civ_human', name: 'Humain', icon: '🧑', desc: 'Bâtisseurs de châteaux bleus/rouges, moulins et routes' },
                { id: 'civ_elf', name: 'Elfe Sylvain', icon: '🧝', desc: 'Archers d\'élite vivant au cœur des forêts' },
                { id: 'civ_dwarf', name: 'Nain Forgeron', icon: '🧔', desc: 'Maîtres mineurs bâtissant des cités fortifiées' },
                { id: 'civ_orc', name: 'Orc de Guerre', icon: '👹', desc: 'Conquérants redoutables à la hache' },
                { id: 'div_peace', name: 'Traité de Paix', icon: '🕊️', desc: 'Impose la paix mondiale immédiate' },
                { id: 'div_war', name: 'Guerre Totale', icon: '⚔️', desc: 'Déclenche une guerre entre tous les royaumes' },
                { id: 'div_kings', name: 'Bénir les Rois', icon: '👑', desc: 'Confère Bénédiction et Géant à tous les rois' }
            ],
            creatures: [
                { id: 'mob_white_mage', name: 'Mage Blanc', icon: '🧙‍♂️', desc: 'Protège les innocents et soigne' },
                { id: 'mob_evil_mage', name: 'Mage Noir', icon: '🧛', desc: 'Pyromancien destructeur' },
                { id: 'mob_necromancer', name: 'Nécromancien', icon: '🔮', desc: 'Invoque des squelettes au combat' },
                { id: 'mob_demon', name: 'Démon Cornu', icon: '😈', desc: 'Seigneur infernal embrasant la terre' },
                { id: 'mob_coldone', name: 'Marcheur Glace', icon: '🧊', desc: 'Gèle tout sur son passage' },
                { id: 'mob_angel', name: 'Ange Divin', icon: '👼', desc: 'Gardien céleste auréolé' },
                { id: 'mob_alien', name: 'Alien Blaster', icon: '👽', desc: 'Tireur extraterrestre au plasma' },
                { id: 'mob_dragon', name: 'Dragon Rouge', icon: '🐉', desc: 'Survole la carte et crache de la lave !' },
                { id: 'mob_crabzilla', name: 'Crabzilla Titan', icon: '🦀', desc: 'Crabe géant détruisant les cités' },
                { id: 'mob_santa', name: 'Père Noël Traîneau', icon: '🎅', desc: 'Survole les villages en larguant des bombes-cadeaux !' },
                { id: 'mob_ufo', name: 'OVNI Orbital', icon: '🛸', desc: 'Soucoupe volante tirant des lasers' },
                { id: 'mob_zombie', name: 'Zombie', icon: '🧟', desc: 'Propage l\'infection zombie' },
                { id: 'mob_skeleton', name: 'Squelette', icon: '💀', desc: 'Guerrier mort-vivant armé' },
                { id: 'mob_slime', name: 'Gentleman Slime', icon: '🟢', desc: 'Slime à haut-de-forme' },
                { id: 'mob_snowman', name: 'Bonhomme Neige', icon: '⛄', desc: 'Lance des boules de neige' },
                { id: 'mob_unicorn', name: 'Licorne', icon: '🦄', desc: 'Créature féerique rapide' },
                { id: 'mob_bear', name: 'Ours Brun', icon: '🐻', desc: 'Fauve puissant des montagnes' },
                { id: 'mob_wolf', name: 'Loup', icon: '🐺', desc: 'Chasseur en meute' },
                { id: 'mob_crocodile', name: 'Crocodile', icon: '🐊', desc: 'Prédateur amphibie des marais' },
                { id: 'mob_sheep', name: 'Mouton', icon: '🐑', desc: 'Animal de prairie' },
                { id: 'mob_cow', name: 'Vache', icon: '🐄', desc: 'Bétail paisible' },
                { id: 'mob_chicken', name: 'Poule', icon: '🐔', desc: 'Volaille de village' },
                { id: 'mob_fox', name: 'Renard', icon: '🦊', desc: 'Petit chasseur agile' },
                { id: 'mob_penguin', name: 'Pingouin', icon: '🐧', desc: 'Habitant de la banquise' },
                { id: 'mob_turtle', name: 'Tortue', icon: '🐢', desc: 'Créature côtière à carapace' }
            ],
            nature: [
                { id: 'prop_pine_snow', name: 'Sapin Enneigé', icon: '🎄', desc: 'Grands conifères enneigés' },
                { id: 'prop_oak', name: 'Arbres & Forêt', icon: '🌳', desc: 'Plante des chênes, sapins ou palmiers selon le biome' },
                { id: 'prop_wheat', name: 'Blé Doré', icon: '🌾', desc: 'Fait pousser des cultures agricoles' },
                { id: 'prop_berry', name: 'Buisson Baies', icon: '🫐', desc: 'Nourriture pour les habitants' },
                { id: 'prop_stone', name: 'Roche & Pierre', icon: '🪨', desc: 'Gisement minier de pierre' },
                { id: 'prop_gold', name: 'Minerai d\'Or', icon: '🪙', desc: 'Or pur pour les citadelles' },
                { id: 'prop_geyser', name: 'Geyser Fumant', icon: '⛲', desc: 'Source thermale active' },
                { id: 'cloud_rain', name: 'Nuage de Pluie', icon: '🌧️', desc: 'Éteint les feux et fertilise' },
                { id: 'cloud_snow', name: 'Blizzard Neige', icon: '❄️', desc: 'Recouvre les terres et toits de neige' },
                { id: 'cloud_acid', name: 'Pluie Acide', icon: '🧪', desc: 'Corrode la terre et dissout' },
                { id: 'power_bless', name: 'Pluie Bénédiction', icon: '✨', desc: 'Confère le trait Béni aux unités' },
                { id: 'power_immortal', name: 'Pluie Immortalité', icon: '♾️', desc: 'Rend les créatures immortelles' },
                { id: 'power_giant', name: 'Pluie des Géants', icon: '🗿', desc: 'Donne le trait Géant aux unités' },
                { id: 'power_heal', name: 'Pluie de Vie', icon: '❤️', desc: 'Soigne et purifie la peste' },
                { id: 'power_plague', name: 'Spore de Peste', icon: '🦠', desc: 'Contamine avec la peste violette' },
                { id: 'power_madness', name: 'Folie Furieuse', icon: '🤪', desc: 'Rend les unités folles' }
            ],
            destruction: [
                { id: 'pow_tornado', name: 'Tornade Géante', icon: '🌪️', desc: 'Vortex dévastateur aspirant unités et arbres !' },
                { id: 'pow_lightning', name: 'Foudre Ramifiée', icon: '⚡', desc: 'Éclair géant du ciel avec lave et électrisation' },
                { id: 'pow_fire', name: 'Torche Incendiaire', icon: '🔥', desc: 'Embrase les toits et les forêts' },
                { id: 'pow_heatray', name: 'Rayon Solaire', icon: '☄️', desc: 'Laser divin continu faisant fondre le sol en lave' },
                { id: 'pow_grenade', name: 'Grenade', icon: '🧨', desc: 'Explosion tactique' },
                { id: 'pow_bomb', name: 'Bombe Lourde', icon: '💣', desc: 'Rase un quartier entier en ruines noires' },
                { id: 'pow_napalm', name: 'Bombe Napalm', icon: '🛢️', desc: 'Déflagration de feu liquide' },
                { id: 'pow_meteor', name: 'Météorite', icon: '🪨', desc: 'Astéroïde incandescent' },
                { id: 'pow_nuke', name: 'Bombe Atomique', icon: '☢️', desc: 'Cratère radioactif et onde de choc' },
                { id: 'pow_tsar', name: 'TSAR BOMBA', icon: '💥', desc: 'Cataclysme thermonucléaire massif' },
                { id: 'pow_barrage', name: 'Pluie de Bombes', icon: '🚀', desc: 'Tapis de 14 bombes explosives' }
            ],
            laws: []
        };

        /* ============================================================================
         * 7. PROCEDURAL WORLD GENERATOR (With Winter Village & Mountain Presets)
         * ============================================================================ */
        function hash2D(x, y, seed) {
            let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
            return n - Math.floor(n);
        }

        function valueNoise(x, y, seed) {
            const xi = Math.floor(x);
            const yi = Math.floor(y);
            const xf = x - xi;
            const yf = y - yi;
            const u = xf * xf * (3.0 - 2.0 * xf);
            const v = yf * yf * (3.0 - 2.0 * yf);
            const aa = hash2D(xi, yi, seed);
            const ab = hash2D(xi, yi + 1, seed);
            const ba = hash2D(xi + 1, yi, seed);
            const bb = hash2D(xi + 1, yi + 1, seed);
            return (aa + u * (ba - aa)) + v * ((ab + u * (bb - ab)) - (aa + u * (ba - aa)));
        }

        function fbm(x, y, seed) {
            let val = 0, amp = 0.5, freq = 1;
            for (let i = 0; i < 4; i++) {
                val += amp * valueNoise(x * freq, y * freq, seed + i * 19);
                freq *= 2.05;
                amp *= 0.5;
            }
            return val;
        }

        function generateWorld(preset = 'winter_kingdom') {
            sfx.play('spawn');
            units = [];
            buildings = [];
            kingdoms = [];
            particles = [];
            clouds = [];
            tornadoes = [];
            lightningBolts = [];
            projectiles = [];
            shockwaves = [];
            ownerKingdom.fill(-1);
            fireTimer.fill(0);
            props.fill(PROP_NONE);
            selectedUnit = null;
            closeInspector();

            const seed = seedNumber(worldSeed);
            const moistureSeed = seed + 420;

            for (let y = 0; y < GRID_H; y++) {
                for (let x = 0; x < GRID_W; x++) {
                    const idx = y * GRID_W + x;
                    tileVariant[idx] = Math.floor(worldRandom() * 4);

                    if (preset === 'empty') {
                        terrain[idx] = T_DEEP_WATER;
                        continue;
                    }

                    const dx = (x - GRID_W / 2) / (GRID_W / 2);
                    const dy = (y - GRID_H / 2) / (GRID_H / 2);
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    let n = fbm(x / 20, y / 20, seed);
                    let m = fbm(x / 16, y / 16, moistureSeed);

                    if (preset === 'winter_kingdom') {
                        // Snowy Kingdom with frozen rivers, pine forests & mountains (Matches Image 1 & 5!)
                        n = n * 1.15 - Math.pow(dist, 2.4) * 0.42;
                        if (n < 0.25) terrain[idx] = T_DEEP_WATER;
                        else if (n < 0.34) terrain[idx] = T_SHALLOW_WATER;
                        else if (n < 0.72) terrain[idx] = m > 0.62 ? T_GRASS : T_SNOW;
                        else if (n < 0.84) terrain[idx] = T_MOUNTAIN;
                        else terrain[idx] = T_SNOW_PEAK;
                    } else if (preset === 'archipelago') {
                        n = n * 1.1 - Math.pow(dist, 2.0) * 0.50;
                        if (n < 0.33) terrain[idx] = T_DEEP_WATER;
                        else if (n < 0.41) terrain[idx] = T_SHALLOW_WATER;
                        else if (n < 0.46) terrain[idx] = T_SAND;
                        else if (n < 0.70) {
                            if (m > 0.58) terrain[idx] = T_FOREST;
                            else if (m < 0.32) terrain[idx] = T_SNOW;
                            else terrain[idx] = T_GRASS;
                        } else if (n < 0.82) terrain[idx] = T_MOUNTAIN;
                        else terrain[idx] = T_SNOW_PEAK;
                    } else if (preset === 'volcanic') {
                        const centerPeak = Math.max(0, 1 - dist * 1.45);
                        n = n * 0.7 + centerPeak * 0.65;
                        if (dist < 0.13 + n * 0.05) terrain[idx] = T_LAVA;
                        else if (dist < 0.27 + n * 0.08) terrain[idx] = T_MOUNTAIN;
                        else if (n < 0.35) terrain[idx] = T_DEEP_WATER;
                        else if (n < 0.42) terrain[idx] = T_SHALLOW_WATER;
                        else if (n < 0.47) terrain[idx] = T_SAND;
                        else terrain[idx] = m > 0.5 ? T_FOREST : T_GRASS;
                    }

                    // Populate Rich Flora & Minerals
                    const t = terrain[idx];
                    const r = worldRandom();
                    if (t === T_SNOW) {
                        if (r < 0.16) props[idx] = PROP_PINE_SNOW;
                        else if (r < 0.175) props[idx] = PROP_STONE;
                    } else if (t === T_FOREST) {
                        if (r < 0.26) props[idx] = worldRandom() < 0.5 ? PROP_OAK_TREE : PROP_PINE_GREEN;
                        else if (r < 0.30) props[idx] = PROP_BERRY;
                    } else if (t === T_GRASS) {
                        if (r < 0.08) props[idx] = PROP_OAK_TREE;
                        else if (r < 0.11) props[idx] = PROP_BERRY;
                        else if (r < 0.16) props[idx] = PROP_FLOWERS;
                    } else if (t === T_SAND) {
                        if (r < 0.035) props[idx] = PROP_PALM;
                    } else if (t === T_MOUNTAIN) {
                        if (r < 0.08) props[idx] = PROP_STONE;
                        else if (r < 0.11) props[idx] = PROP_GOLD;
                        else if (r < 0.14) props[idx] = PROP_IRON;
                    }
                }
            }

            if (preset !== 'empty') {
                spawnStarterCivilizations(preset);
            }

            logChronicle(`🌍 Monde HD (${preset.toUpperCase()}) généré avec reliefs, côtes et villages !`, 'text-amber-300');
            renderFullBuffer();
            updateMinimap();
        }

        function spawnStarterCivilizations(preset) {
            const races = ['human', 'elf', 'dwarf', 'orc'];
            let spawned = 0;
            for (let attempts = 0; attempts < 250 && spawned < 3; attempts++) {
                const rx = 20 + Math.floor(worldRandom() * (GRID_W - 40));
                const ry = 18 + Math.floor(worldRandom() * (GRID_H - 36));
                const t = terrain[ry * GRID_W + rx];
                if (t === T_GRASS || t === T_SNOW || t === T_FOREST) {
                    const tooClose = kingdoms.some(k => Math.hypot(k.centerX - rx, k.centerY - ry) < 34);
                    if (tooClose) continue;

                    const race = races[spawned % races.length];
                    for (let i = 0; i < 6; i++) {
                        spawnUnit(rx + (worldRandom() * 4 - 2), ry + (worldRandom() * 4 - 2), race);
                    }
                    spawned++;
                }
            }

            // Spawn wildlife
            for (let i = 0; i < 20; i++) {
                const rx = Math.floor(worldRandom() * GRID_W);
                const ry = Math.floor(worldRandom() * GRID_H);
                const t = terrain[ry * GRID_W + rx];
                if (t === T_GRASS) spawnUnit(rx, ry, worldRandom() < 0.6 ? 'sheep' : 'cow');
                else if (t === T_SNOW) spawnUnit(rx, ry, worldRandom() < 0.6 ? 'penguin' : 'wolf');
            }

            // If Winter Kingdom preset, spawn Santa flying in the sky like Image 1!
            if (preset === 'winter_kingdom') {
                spawnUnit(GRID_W * 0.35, GRID_H * 0.35, 'santa');
            }
        }

        /* ============================================================================
         * 8. KINGDOMS, VILLAGE ARCHITECTURE (ROADS, FARMS, WINDMILLS, CASTLES)
         * ============================================================================ */
        const NAME_PREFIXES = {
            human: ['Ald', 'Val', 'Aethel', 'Lor', 'Gar', 'Thal', 'Cor', 'Ber'],
            elf:   ['Syl', 'Ael', 'Fin', 'Gal', 'Luth', 'Cel', 'Elen', 'Mir'],
            orc:   ['Urz', 'Grom', 'Krull', 'Zug', 'Morg', 'Drak', 'Throk', 'Skar'],
            dwarf: ['Thor', 'Bal', 'Dur', 'Gim', 'Bof', 'Krag', 'Thrain', 'Dwal']
        };
        const NAME_SUFFIXES = {
            human: ['ric', 'gard', 'win', 'stan', 'mund', 'dor'],
            elf:   ['riel', 'las', 'dir', 'wen', 'ion', 'nor'],
            orc:   ['uk', 'gar', 'mash', 'gor', 'nak', 'gul'],
            dwarf: ['in', 'li', 'beard', 'hammer', 'forge', 'stone']
        };
        const KINGDOM_THEMES = [
            { color: '#3b82f6', roof: 'blue' },
            { color: '#ef4444', roof: 'red' },
            { color: '#10b981', roof: 'green' },
            { color: '#a855f7', roof: 'purple' },
            { color: '#f59e0b', roof: 'gold' }
        ];

        function generateName(race) {
            const p = NAME_PREFIXES[race] || NAME_PREFIXES.human;
            const s = NAME_SUFFIXES[race] || NAME_SUFFIXES.human;
            return p[Math.floor(worldRandom() * p.length)] + s[Math.floor(worldRandom() * s.length)];
        }

        // Carve dirt roads between two points (Image 1 village road networks)
        function buildRoadBetween(x0, y0, x1, y1) {
            let cx = Math.floor(x0), cy = Math.floor(y0);
            const tx = Math.floor(x1), ty = Math.floor(y1);
            let steps = 0;
            while ((cx !== tx || cy !== ty) && steps < 40) {
                steps++;
                if (worldRandom() < 0.5 && cx !== tx) cx += cx < tx ? 1 : -1;
                else if (cy !== ty) cy += cy < ty ? 1 : -1;
                else cx += cx < tx ? 1 : -1;

                if (cx >= 1 && cx < GRID_W - 1 && cy >= 1 && cy < GRID_H - 1) {
                    const idx = cy * GRID_W + cx;
                    const t = terrain[idx];
                    if (t === T_GRASS || t === T_SNOW || t === T_FOREST || t === T_SAVANNA) {
                        terrain[idx] = T_DIRT_ROAD;
                        if (props[idx] !== PROP_WHEAT) props[idx] = PROP_NONE;
                    }
                }
            }
        }

        // Create Windmill + Cultivated Wheat Farm Fields (Image 1 & Image 6)
        function buildWindmillAndFarms(cx, cy, kingdomId) {
            buildings.push({
                x: cx,
                y: cy,
                type: 'windmill',
                kingdomId,
                hp: 180,
                maxHp: 180,
                ruined: false
            });
            for (let dy = -3; dy <= 3; dy++) {
                for (let dx = -3; dx <= 3; dx++) {
                    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) continue;
                    const fx = cx + dx;
                    const fy = cy + dy;
                    if (fx >= 1 && fx < GRID_W - 1 && fy >= 1 && fy < GRID_H - 1) {
                        const idx = fy * GRID_W + fx;
                        const t = terrain[idx];
                        if ((t === T_GRASS || t === T_SNOW || t === T_FOREST) && Math.hypot(dx, dy) <= 3.3) {
                            terrain[idx] = T_FARM_FIELD;
                            props[idx] = PROP_WHEAT;
                        }
                    }
                }
            }
        }

        function createKingdom(race, x, y, founder) {
            const id = kingdoms.length;
            const theme = KINGDOM_THEMES[id % KINGDOM_THEMES.length];
            const raceLabel = { human: 'Humain', elf: 'Elfe', orc: 'Orc', dwarf: 'Nain' }[race] || 'Empire';
            const kName = `Royaume de ${generateName(race)}`;
            const cx = Math.floor(x);
            const cy = Math.floor(y);

            const kingdom = {
                id,
                name: kName,
                race,
                raceLabel,
                color: theme.color,
                roof: theme.roof,
                centerX: cx,
                centerY: cy,
                king: founder,
                wood: 24,
                stone: 16,
                gold: 8,
                food: 30,
                atWarWith: new Set(),
                alive: true
            };
            kingdoms.push(kingdom);
            founder.isKing = true;
            addTraitToUnit(founder, 'blessed');
            claimTerritory(cx, cy, 8, id);

            // Build Initial Grand Town Hall + Campfire + Starter Houses & Windmill (like Image 1!)
            buildings.push({ x: cx, y: cy, type: 'hall', kingdomId: id, hp: 350, maxHp: 350, ruined: false });
            buildings.push({ x: cx + 3, y: cy + 1, type: 'campfire', kingdomId: id, hp: 120, maxHp: 120, ruined: false });
            buildings.push({ x: cx - 3, y: cy + 2, type: 'fountain', kingdomId: id, hp: 160, maxHp: 160, ruined: false });

            // Build Windmill & Wheat Crop Field nearby
            if (cx + 6 < GRID_W - 4 && cy - 4 > 4) {
                buildWindmillAndFarms(cx + 6, cy - 3, id);
                buildRoadBetween(cx, cy, cx + 6, cy - 3);
            }

            // Build 3 starter Half-Timbered Houses connected by cobblestone/dirt roads
            const offsets = [[-4, -3], [4, 4], [-5, 3]];
            offsets.forEach(([ox, oy]) => {
                const hx = cx + ox, hy = cy + oy;
                if (hx > 3 && hx < GRID_W - 3 && hy > 3 && hy < GRID_H - 3) {
                    const ht = terrain[hy * GRID_W + hx];
                    if (ht !== T_DEEP_WATER && ht !== T_SHALLOW_WATER) {
                        buildings.push({ x: hx, y: hy, type: 'house', kingdomId: id, hp: 150, maxHp: 150, ruined: false });
                        buildRoadBetween(cx, cy, hx, hy);
                    }
                }
            });

            renderFullBuffer();
            logChronicle(`👑 ${founder.name} a fondé le ${kName} (${raceLabel}) !`, 'text-amber-400');
            return kingdom;
        }

        function claimTerritory(cx, cy, radius, kingdomId) {
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    if (dx * dx + dy * dy <= radius * radius) {
                        const tx = cx + dx;
                        const ty = cy + dy;
                        if (tx >= 0 && tx < GRID_W && ty >= 0 && ty < GRID_H) {
                            const t = terrain[ty * GRID_W + tx];
                            if (t !== T_DEEP_WATER && t !== T_SHALLOW_WATER && t !== T_LAVA) {
                                ownerKingdom[ty * GRID_W + tx] = kingdomId;
                            }
                        }
                    }
                }
            }
        }

        function spawnUnit(x, y, type) {
            if (x < 1 || x >= GRID_W - 1 || y < 1 || y >= GRID_H - 1) return null;
            const arch = UNIT_ARCHETYPES[type];
            if (!arch) return null;

            const unit = {
                id: 'u' + (++nextUnitId),
                type,
                category: arch.category,
                name: arch.category === 'civ' ? generateName(type) : arch.name,
                x,
                y,
                targetX: x,
                targetY: y,
                hp: arch.hp,
                maxHp: arch.hp,
                dmg: arch.dmg,
                speed: arch.speed,
                age: 18 + Math.floor(worldRandom() * 10),
                kills: 0,
                level: 1,
                hunger: 85 + Math.floor(worldRandom() * 15),
                kingdomId: -1,
                isKing: false,
                facing: 1,
                animOffset: Math.floor(worldRandom() * 100),
                traits: new Set(),
                task: 'Exploration',
                cooldown: 0
            };

            // Innate traits for special creatures
            if (type === 'demon' || type === 'evil_mage' || type === 'dragon') unit.traits.add('pyro');
            if (type === 'angel' || type === 'white_mage' || type === 'unicorn') {
                unit.traits.add('blessed');
                unit.traits.add('immortal');
            }
            if (type === 'crabzilla' || type === 'dragon') {
                unit.traits.add('giant');
                unit.traits.add('immortal');
            }
            if (type === 'zombie') unit.traits.add('plague');
            if (type === 'slime') unit.traits.add('acid_blood');

            // Random trait for civilized units
            if (arch.category === 'civ' && worldRandom() < 0.35) {
                const pool = ['regen', 'giant', 'genius', 'energized'];
                addTraitToUnit(unit, pool[Math.floor(worldRandom() * pool.length)]);
            }

            if (arch.category === 'civ') {
                let assignedK = null;
                let bestDist = 36;
                for (const k of kingdoms) {
                    if (k.alive && k.race === type) {
                        const d = Math.hypot(k.centerX - x, k.centerY - y);
                        if (d < bestDist) {
                            bestDist = d;
                            assignedK = k;
                        }
                    }
                }
                if (!assignedK) {
                    const t = terrain[Math.floor(y) * GRID_W + Math.floor(x)];
                    if (t !== T_DEEP_WATER && t !== T_SHALLOW_WATER && t !== T_LAVA) {
                        assignedK = createKingdom(type, x, y, unit);
                    }
                }
                if (assignedK) {
                    unit.kingdomId = assignedK.id;
                }
            }

            units.push(unit);
            return unit;
        }

        function addTraitToUnit(u, traitId) {
            if (u.traits.has(traitId)) return;
            u.traits.add(traitId);
            const tDef = TRAITS_CATALOG.find(t => t.id === traitId);
            if (tDef) {
                if (tDef.hpBonus) { u.maxHp += tDef.hpBonus; u.hp += tDef.hpBonus; }
                if (tDef.dmgBonus) { u.dmg += tDef.dmgBonus; }
                if (tDef.speedBonus) { u.speed += tDef.speedBonus; }
            }
        }

        function removeTraitFromUnit(u, traitId) {
            if (!u.traits.has(traitId)) return;
            u.traits.delete(traitId);
            const tDef = TRAITS_CATALOG.find(t => t.id === traitId);
            if (tDef) {
                if (tDef.hpBonus) { u.maxHp = Math.max(20, u.maxHp - tDef.hpBonus); u.hp = Math.min(u.hp, u.maxHp); }
                if (tDef.dmgBonus) { u.dmg = Math.max(2, u.dmg - tDef.dmgBonus); }
                if (tDef.speedBonus) { u.speed = Math.max(0.02, u.speed - tDef.speedBonus); }
            }
        }

        /* ============================================================================
         * 9. SIMULATION STEP: AI, VILLAGE EXPANSION, TORNADOES, COMBAT
         * ============================================================================ */
        function stepSimulation() {
            tickCount++;

            if (tickCount % 300 === 0) {
                worldMonth++;
                if (worldMonth > 12) {
                    worldMonth = 1;
                    worldYear++;
                    handleYearlyEvents();
                }
            }

            if (tickCount % 6 === 0) updateWorldTiles();
            updateClouds();
            updateTornadoes();
            updateLightningBolts();
            updateProjectiles();
            updateShockwaves();

            for (let i = units.length - 1; i >= 0; i--) {
                const u = units[i];
                if (u.hp <= 0) {
                    handleUnitDeath(u, i);
                    continue;
                }
                updateUnitAI(u);
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.life--;
                if (p.life <= 0) particles.splice(i, 1);
            }
        }

        function handleYearlyEvents() {
            for (let i = units.length - 1; i >= 0; i--) {
                const u = units[i];
                u.age++;
                if (u.traits.has('regen') && u.hp < u.maxHp) {
                    u.hp = Math.min(u.maxHp, u.hp + 18);
                }
                if (u.traits.has('plague') && u.type !== 'zombie') {
                    u.hp -= 8;
                }
                if (worldLaws.hungerAge && !u.traits.has('immortal') && u.category === 'civ' && u.age > (u.type === 'elf' ? 160 : 84)) {
                    if (worldRandom() < 0.25) u.hp = 0;
                }
                if (false) {
                    spawnUnit(u.x + (worldRandom() - 0.5), u.y + (worldRandom() - 0.5), u.type);
                }
            }

            // Diplomacy
            if (worldLaws.diplomacy && kingdoms.length >= 2 && worldRandom() < 0.25) {
                const aliveK = kingdoms.filter(k => k.alive);
                if (aliveK.length >= 2) {
                    const k1 = aliveK[Math.floor(worldRandom() * aliveK.length)];
                    const k2 = aliveK[Math.floor(worldRandom() * aliveK.length)];
                    if (k1.id !== k2.id) {
                        if (k1.atWarWith.has(k2.id)) {
                            if (worldRandom() < 0.4) {
                                k1.atWarWith.delete(k2.id);
                                k2.atWarWith.delete(k1.id);
                                logChronicle(`🕊️ Paix signée entre le ${k1.name} et le ${k2.name}.`, 'text-emerald-400');
                            }
                        } else if (worldRandom() < (k1.race === 'orc' || k2.race === 'orc' ? 0.38 : 0.16)) {
                            k1.atWarWith.add(k2.id);
                            k2.atWarWith.add(k1.id);
                            logChronicle(`⚔️ GUERRE ! Le ${k1.name} attaque le ${k2.name} !`, 'text-rose-400');
                        }
                    }
                }
            }
        }

        function updateWorldTiles() {
            let bufferDirty = false;
            for (let y = 0; y < GRID_H; y++) {
                for (let x = 0; x < GRID_W; x++) {
                    const idx = y * GRID_W + x;

                    // Active Fire
                    if (fireTimer[idx] > 0) {
                        fireTimer[idx]--;
                        if (worldRandom() < 0.4) {
                            spawnParticle(x + worldRandom(), y + worldRandom(), (worldRandom() - 0.5) * 0.05, -0.09, worldRandom() < 0.5 ? '#ff5500' : '#fde047', 16, 2.2);
                        }
                        if (worldRandom() < 0.14) {
                            const nx = x + Math.floor(worldRandom() * 3) - 1;
                            const ny = y + Math.floor(worldRandom() * 3) - 1;
                            if (nx >= 0 && nx < GRID_W && ny >= 0 && ny < GRID_H) {
                                const nIdx = ny * GRID_W + nx;
                                if (props[nIdx] >= PROP_OAK_TREE && props[nIdx] <= PROP_WHEAT) {
                                    fireTimer[nIdx] = 22;
                                    props[nIdx] = PROP_NONE;
                                    terrain[nIdx] = T_WASTELAND;
                                    bufferDirty = true;
                                }
                            }
                        }
                    }

                    // Ambient Snowflakes & Lava Sparks
                    if (terrain[idx] === T_LAVA && worldRandom() < 0.025) {
                        spawnParticle(x + worldRandom(), y + worldRandom(), (worldRandom() - 0.5) * 0.05, -0.08, '#fde047', 18, 2);
                    }
                    if (props[idx] === PROP_GEYSER && worldRandom() < 0.3) {
                        spawnParticle(x + 0.5, y + 0.5, (worldRandom() - 0.5) * 0.1, -0.15, '#38bdf8', 20, 2);
                    }
                }
            }

            // Burn buildings on fire tiles into Charred Black Ruins
            for (const b of buildings) {
                if (!b.ruined && fireTimer[b.y * GRID_W + b.x] > 0) {
                    b.hp -= 15;
                    if (b.hp <= 0) {
                        b.ruined = true;
                        b.type = 'ruin';
                    }
                }
            }

            if (bufferDirty) renderFullBuffer();
        }

        function updateTornadoes() {
            for (let i = tornadoes.length - 1; i >= 0; i--) {
                const tor = tornadoes[i];
                tor.x += tor.vx;
                tor.y += tor.vy;
                tor.vx += (worldRandom() - 0.5) * 0.015;
                tor.vy += (worldRandom() - 0.5) * 0.015;
                tor.vx = Math.max(-0.14, Math.min(0.14, tor.vx));
                tor.vy = Math.max(-0.14, Math.min(0.14, tor.vy));
                tor.life--;

                if (tor.life <= 0 || tor.x < 2 || tor.x > GRID_W - 2 || tor.y < 2 || tor.y > GRID_H - 2) {
                    tornadoes.splice(i, 1);
                    continue;
                }

                // Tear up trees, buildings & fling villagers into the air
                const tx = Math.floor(tor.x);
                const ty = Math.floor(tor.y);
                for (let dy = -2; dy <= 2; dy++) {
                    for (let dx = -2; dx <= 2; dx++) {
                        const nx = tx + dx, ny = ty + dy;
                        if (nx >= 0 && nx < GRID_W && ny >= 0 && ny < GRID_H) {
                            const idx = ny * GRID_W + nx;
                            if (props[idx] !== PROP_NONE && worldRandom() < 0.35) {
                                props[idx] = PROP_NONE;
                                spawnParticle(nx, ny, (worldRandom() - 0.5) * 0.25, -0.25, '#4da83b', 22, 2.5);
                            }
                        }
                    }
                }

                // Swirl units around the vortex
                units.forEach(u => {
                    const d = Math.hypot(u.x - tor.x, u.y - tor.y);
                    if (d < 6.5) {
                        const angle = Math.atan2(u.y - tor.y, u.x - tor.x) + 0.45;
                        u.x = Math.max(2, Math.min(GRID_W - 3, tor.x + Math.cos(angle) * (d * 0.85)));
                        u.y = Math.max(2, Math.min(GRID_H - 3, tor.y + Math.sin(angle) * (d * 0.85)));
                        u.hp -= 1.8;
                        spawnParticle(u.x, u.y, (worldRandom() - 0.5) * 0.2, -0.2, '#e2e8f0', 10, 2);
                    }
                });
            }
        }

        function updateLightningBolts() {
            for (let i = lightningBolts.length - 1; i >= 0; i--) {
                lightningBolts[i].life--;
                if (lightningBolts[i].life <= 0) lightningBolts.splice(i, 1);
            }
        }

        function updateUnitAI(u) {
            if (u.cooldown > 0) u.cooldown--;

            const tx = Math.floor(u.x);
            const ty = Math.floor(u.y);
            const idx = ty * GRID_W + tx;

            // Terrain Hazards
            if (u.category !== 'flying') {
                const t = terrain[idx];
                if (t === T_LAVA && !u.traits.has('pyro') && !u.traits.has('fireproof')) {
                    u.hp -= 4;
                    fireTimer[idx] = 12;
                }
                if (fireTimer[idx] > 0 && !u.traits.has('pyro') && !u.traits.has('fireproof')) {
                    u.hp -= 1.5;
                }
                if (u.traits.has('pyro') && (t === T_GRASS || t === T_FOREST) && worldRandom() < 0.04) {
                    fireTimer[idx] = 16;
                }
                if (u.type === 'coldone' && (t === T_GRASS || t === T_FOREST || t === T_SAND) && worldRandom() < 0.12) {
                    terrain[idx] = T_SNOW;
                    drawTileToBuffer(tx, ty);
                }
                if (u.type === 'crabzilla' && worldRandom() < 0.15) {
                    props[idx] = PROP_NONE;
                    buildings.forEach(b => {
                        if (!b.ruined && Math.hypot(b.x - u.x, b.y - u.y) < 2.5) {
                            b.ruined = true;
                            b.type = 'ruin';
                        }
                    });
                }
            }

            // Flying Units (Dragon, Santa Sleigh, UFO)
            if (u.category === 'flying') {
                u.task = u.type === 'santa' ? 'Livraison Explosive 🎁' : (u.type === 'dragon' ? 'Vol Volcanique 🔥' : 'Laser Orbital 🛸');
                if (Math.hypot(u.targetX - u.x, u.targetY - u.y) < 3) {
                    u.targetX = 12 + worldRandom() * (GRID_W - 24);
                    u.targetY = 12 + worldRandom() * (GRID_H - 24);
                }
                const angle = Math.atan2(u.targetY - u.y, u.targetX - u.x);
                const dx = Math.cos(angle) * u.speed;
                if (Math.abs(dx) > 0.01) u.facing = dx >= 0 ? 1 : -1;
                u.x += dx;
                u.y += Math.sin(angle) * u.speed;

                if (u.cooldown === 0 && worldRandom() < 0.065) {
                    u.cooldown = 38;
                    if (u.type === 'dragon') {
                        triggerExplosion(Math.floor(u.x + Math.cos(angle) * 3), Math.floor(u.y + Math.sin(angle) * 3), 2, true, false);
                    } else if (u.type === 'santa') {
                        // Drop explosive gift box!
                        spawnParticle(u.x, u.y, 0, 0.2, '#ef4444', 18, 3);
                        triggerExplosion(Math.floor(u.x), Math.floor(u.y + 1), 2, true, false);
                    } else {
                        spawnShockwave(u.x, u.y, 12, '#38bdf8');
                        triggerExplosion(Math.floor(u.x), Math.floor(u.y), 2, true, false);
                    }
                }
                return;
            }

            // Search for Enemies
            let nearestEnemy = null;
            let bestDist = 14;
            const isMad = u.traits.has('madness');

            for (const other of spatial.query(u.x, u.y, 14)) {
                if (other === u || other.hp <= 0 || other.category === 'flying') continue;
                if (other.type === 'karim' && !isMad && !u.provokeKarim) continue;

                let isHostile = false;
                if (isMad || other.traits.has('madness')) isHostile = true;
                else if (u.category === 'undead' || u.category === 'monster') {
                    isHostile = other.category !== u.category;
                } else if (other.category === 'undead' || other.category === 'monster') {
                    isHostile = u.category === 'civ' || u.category === 'hero';
                } else if (u.category === 'predator' && (other.category === 'animal' || other.category === 'civ')) {
                    isHostile = true;
                } else if (u.category === 'civ' && other.category === 'civ' && u.kingdomId !== -1 && other.kingdomId !== -1 && u.kingdomId !== other.kingdomId) {
                    const k = kingdoms[u.kingdomId];
                    if (k && k.atWarWith.has(other.kingdomId)) isHostile = true;
                }

                if (isHostile) {
                    const d = Math.hypot(other.x - u.x, other.y - u.y);
                    if (d < bestDist) {
                        bestDist = d;
                        nearestEnemy = other;
                    }
                }
            }

            const arch = UNIT_ARCHETYPES[u.type];
            if (nearestEnemy) {
                u.task = 'Combat ⚔️';
                const attackRange = arch.ranged ? 7.0 : 1.4;
                if (bestDist <= attackRange) {
                    if (u.cooldown === 0) {
                        u.cooldown = 26;
                        if (arch.ranged) {
                            projectiles.push({
                                x: u.x,
                                y: u.y,
                                target: nearestEnemy,
                                speed: 0.36,
                                dmg: u.dmg,
                                attacker: u,
                                color: arch.projColor || '#fde047'
                            });
                        } else {
                            performHit(u, nearestEnemy);
                        }
                        // Necromancer summons skeleton allies!
                        if (u.type === 'necromancer' && units.length < MAX_UNITS && worldRandom() < 0.25) {
                            spawnUnit(u.x + (worldRandom() - 0.5), u.y + (worldRandom() - 0.5), 'skeleton');
                        }
                    }
                } else {
                    moveTowards(u, nearestEnemy.x, nearestEnemy.y);
                }
                return;
            }

            if (militaryAI(u)) return;

            // Civilized Village Tasks: Harvest & Expand Village Architecture
            if (u.category === 'civ' && u.kingdomId !== -1) {
                const k = kingdoms[u.kingdomId];
                if (k && k.alive) {
                    const p = props[idx];
                    if (p === PROP_OAK_TREE || p === PROP_PINE_SNOW || p === PROP_PINE_GREEN || p === PROP_PALM) {
                        props[idx] = PROP_NONE;
                        k.wood += u.traits.has('genius') ? 8 : 4;
                        u.task = 'Bûcheron 🪓';
                    } else if (p === PROP_STONE || p === PROP_IRON) {
                        props[idx] = PROP_NONE;
                        k.stone += u.traits.has('genius') ? 8 : 4;
                        u.task = 'Mineur ⛏️';
                    } else if (p === PROP_GOLD) {
                        props[idx] = PROP_NONE;
                        k.gold += 6;
                        u.task = 'Orpailleur 🪙';
                    } else if (p === PROP_WHEAT || p === PROP_BERRY) {
                        if (tickCount % 30 === 0) { k.food += 2; props[idx] = PROP_NONE; }
                        u.hunger = 100;
                        u.hp = Math.min(u.maxHp, u.hp + 25);
                        u.task = 'Récolte 🌾';
                    }

                    // Expand Village with Houses, Windmills, Wells & Roads
                    if (false) {
                        const bx = Math.floor(k.centerX + (worldRandom() * 20 - 10));
                        const by = Math.floor(k.centerY + (worldRandom() * 20 - 10));
                        if (bx >= 3 && bx < GRID_W - 3 && by >= 3 && by < GRID_H - 3) {
                            const bt = terrain[by * GRID_W + bx];
                            const occupied = buildings.some(b => Math.hypot(b.x - bx, b.y - by) < 3.0);
                            if (!occupied && (bt === T_GRASS || bt === T_SNOW || bt === T_FOREST || bt === T_MOUNTAIN)) {
                                k.wood -= 10;
                                let bType = 'house';
                                if (bt === T_MOUNTAIN) {
                                    bType = 'mine';
                                } else if (worldRandom() < 0.14) {
                                    buildWindmillAndFarms(bx, by, k.id);
                                    buildRoadBetween(k.centerX, k.centerY, bx, by);
                                    renderFullBuffer();
                                    return;
                                } else if (k.stone >= 10 && worldRandom() < 0.2) {
                                    k.stone -= 10;
                                    bType = worldRandom() < 0.48 ? 'tower' : (worldRandom() < 0.65 ? 'temple' : 'well');
                                }
                                buildings.push({ x: bx, y: by, type: bType, kingdomId: k.id, hp: 160, maxHp: 160, ruined: false });
                                buildRoadBetween(k.centerX, k.centerY, bx, by);
                                claimTerritory(bx, by, 5, k.id);
                                renderFullBuffer();
                                u.task = 'Bâtisseur 🔨';
                            }
                        }
                    }
                }
            }

            // Default Wandering
            if (Math.hypot(u.targetX - u.x, u.targetY - u.y) < 1.2 || worldRandom() < 0.025) {
                u.task = u.isKing ? 'Règne 👑' : 'Patrouille';
                if (u.category === 'civ' && u.kingdomId !== -1 && kingdoms[u.kingdomId] && worldRandom() < 0.7) {
                    const k = kingdoms[u.kingdomId];
                    u.targetX = Math.max(2, Math.min(GRID_W - 3, k.centerX + (worldRandom() * 22 - 11)));
                    u.targetY = Math.max(2, Math.min(GRID_H - 3, k.centerY + (worldRandom() * 22 - 11)));
                } else {
                    u.targetX = Math.max(2, Math.min(GRID_W - 3, u.x + (worldRandom() * 14 - 7)));
                    u.targetY = Math.max(2, Math.min(GRID_H - 3, u.y + (worldRandom() * 14 - 7)));
                }
            }
            moveTowards(u, u.targetX, u.targetY);
        }

        function moveTowards(u, tx, ty) {
            const angle = Math.atan2(ty - u.y, tx - u.x);
            const dx = Math.cos(angle) * u.speed;
            const dy = Math.sin(angle) * u.speed;
            if (Math.abs(dx) > 0.005) u.facing = dx >= 0 ? 1 : -1;

            const nx = u.x + dx;
            const ny = u.y + dy;
            if (nx < 1 || nx >= GRID_W - 1 || ny < 1 || ny >= GRID_H - 1) return;

            const destTile = terrain[Math.floor(ny) * GRID_W + Math.floor(nx)];
            let speedMult = 1.0;
            if (destTile === T_DEEP_WATER || destTile === T_SHALLOW_WATER) speedMult = 0.38;
            else if (destTile === T_DIRT_ROAD) speedMult = 1.35; // Villagers walk faster on roads!

            u.x += dx * speedMult;
            u.y += dy * speedMult;
        }

        function performHit(attacker, defender) {
            defender.hp -= attacker.dmg;
            const angle = Math.atan2(defender.y - attacker.y, defender.x - attacker.x);
            defender.x = Math.max(1, Math.min(GRID_W - 2, defender.x + Math.cos(angle) * 0.4));
            defender.y = Math.max(1, Math.min(GRID_H - 2, defender.y + Math.sin(angle) * 0.4));

            for (let i = 0; i < 4; i++) {
                spawnParticle(
                    defender.x,
                    defender.y,
                    (worldRandom() - 0.5) * 0.14,
                    (worldRandom() - 0.5) * 0.14,
                    defender.traits.has('acid_blood') ? '#a3e635' : '#ef4444',
                    14,
                    2
                );
            }

            if (attacker.traits.has('pyro')) {
                fireTimer[Math.floor(defender.y) * GRID_W + Math.floor(defender.x)] = 14;
            }
            if (attacker.traits.has('plague')) {
                defender.traits.add('plague');
            }

            if (defender.hp <= 0) {
                attacker.kills++;
                attacker.level = Math.min(10, 1 + Math.floor(attacker.kills / 3));
                if (defender.isKing) addTraitToUnit(attacker, 'kingslayer');
                if (defender.type === 'dragon') addTraitToUnit(attacker, 'dragonslayer');
            }
        }

        function handleUnitDeath(u, index) {
            totalDeaths++;

            // Energized trait triggers lightning on death!
            if (u.traits.has('energized')) {
                spawnLightningBolt(u.x, u.y, false);
            }

            // Plague / Zombie turns victim into Zombie
            if (u.traits.has('plague') && u.type !== 'zombie' && u.category === 'civ') {
                const z = spawnUnit(u.x, u.y, 'zombie');
                if (z) z.name = `Zombie ${u.name}`;
            }

            if (u.isKing && u.kingdomId !== -1 && kingdoms[u.kingdomId]) {
                const k = kingdoms[u.kingdomId];
                logChronicle(`💀 Le Roi ${u.name} du ${k.name} a péri !`, 'text-rose-400');
                const heir = units.find(other => other !== u && other.hp > 0 && other.kingdomId === k.id);
                if (heir) {
                    heir.isKing = true;
                    k.king = heir;
                } else {
                    k.alive = false;
                }
            }
            if (selectedUnit === u) closeInspector();
            units.splice(index, 1);
        }

        function updateProjectiles() {
            for (let i = projectiles.length - 1; i >= 0; i--) {
                const p = projectiles[i];
                if (!p.target || p.target.hp <= 0) {
                    projectiles.splice(i, 1);
                    continue;
                }
                const dx = p.target.x - p.x;
                const dy = p.target.y - p.y;
                const d = Math.hypot(dx, dy);
                if (d < 0.65) {
                    performHit(p.attacker, p.target);
                    projectiles.splice(i, 1);
                } else {
                    p.x += (dx / d) * p.speed;
                    p.y += (dy / d) * p.speed;
                }
            }
        }

        function updateShockwaves() {
            for (let i = shockwaves.length - 1; i >= 0; i--) {
                const s = shockwaves[i];
                s.radius += s.speed;
                s.alpha -= 0.035;
                if (s.alpha <= 0 || s.radius >= s.maxRadius) shockwaves.splice(i, 1);
            }
        }

        function updateClouds() {
            for (let i = clouds.length - 1; i >= 0; i--) {
                const c = clouds[i];
                c.x += c.vx;
                c.y += c.vy;
                c.life--;
                if (c.life <= 0 || c.x < -10 || c.x > GRID_W + 10) {
                    clouds.splice(i, 1);
                    continue;
                }
                if (worldRandom() < 0.65) {
                    const rx = Math.floor(c.x + (worldRandom() * 8 - 4));
                    const ry = Math.floor(c.y + (worldRandom() * 5 - 2));
                    if (rx >= 0 && rx < GRID_W && ry >= 0 && ry < GRID_H) {
                        const idx = ry * GRID_W + rx;
                        if (c.type === 'rain') {
                            fireTimer[idx] = 0;
                            spawnParticle(rx + worldRandom(), ry + worldRandom(), 0, 0.16, '#38bdf8', 10, 1.8);
                        } else if (c.type === 'snow') {
                            if (terrain[idx] === T_GRASS || terrain[idx] === T_FOREST) {
                                terrain[idx] = T_SNOW;
                                if (props[idx] === PROP_OAK_TREE || props[idx] === PROP_PINE_GREEN) props[idx] = PROP_PINE_SNOW;
                                drawTileToBuffer(rx, ry);
                            }
                            spawnParticle(rx + worldRandom(), ry + worldRandom(), (worldRandom() - 0.5) * 0.04, 0.1, '#ffffff', 16, 2);
                        } else if (c.type === 'acid') {
                            if (terrain[idx] !== T_DEEP_WATER && worldRandom() < 0.12) {
                                terrain[idx] = T_WASTELAND;
                                props[idx] = PROP_NONE;
                                drawTileToBuffer(rx, ry);
                            }
                            spawnParticle(rx + worldRandom(), ry + worldRandom(), 0, 0.16, '#a3e635', 12, 2);
                        }
                    }
                }
            }
        }

        /* ============================================================================
         * 10. DIVINE POWERS, TORNADOES, BRANCHED LIGHTNING & EXPLOSIONS
         * ============================================================================ */
        function spawnLightningBolt(tx, ty, bigLavaSplash = true) {
            sfx.play('lightning');
            triggerScreenFlash(0.5);

            // Generate jagged branched lightning segments from top of sky to target (Image 6!)
            const segments = [];
            let currX = tx + (worldRandom() * 6 - 3);
            let currY = Math.max(0, ty - 28);
            const steps = 10;
            for (let s = 1; s <= steps; s++) {
                const nextX = s === steps ? tx : tx + (worldRandom() * 5 - 2.5);
                const nextY = currY + (ty - currY) / (steps - s + 1);
                segments.push({ x1: currX, y1: currY, x2: nextX, y2: nextY, main: true });
                // Side branches
                if (worldRandom() < 0.55) {
                    segments.push({
                        x1: nextX,
                        y1: nextY,
                        x2: nextX + (worldRandom() * 8 - 4),
                        y2: nextY + worldRandom() * 4,
                        main: false
                    });
                }
                currX = nextX;
                currY = nextY;
            }
            lightningBolts.push({ segments, tx, ty, life: 14 });
            spawnShockwave(tx, ty, 12, '#60a5fa');

            if (bigLavaSplash) {
                triggerExplosion(tx, ty, 4, true, true, true, false);
            }
            units.forEach(u => {
                if (Math.hypot(u.x - tx, u.y - ty) < 5 && u.hp > 0) {
                    addTraitToUnit(u, 'immortal');
                    addTraitToUnit(u, 'energized');
                }
            });
        }

        function applyToolAt(tileX, tileY, isFirstClick) {
            if (tileX < 0 || tileX >= GRID_W || tileY < 0 || tileY >= GRID_H) return;

            // Clicking directly on a unit with Inspect tool
            if (activeTool === 'inspect') {
                if (!isFirstClick) return;
                let closest = null;
                let minDist = 3.5;
                for (const u of units) {
                    const d = Math.hypot(u.x - tileX, u.y - tileY);
                    if (d < minDist) {
                        minDist = d;
                        closest = u;
                    }
                }
                if (closest) {
                    selectedUnit = closest;
                    sfx.play('click');
                    updateInspectorUI();
                }
                return;
            }

            // Global Diplomacy Powers
            if (activeTool === 'div_peace' && isFirstClick) {
                sfx.play('bless');
                kingdoms.forEach(k => k.atWarWith.clear());
                spawnShockwave(tileX, tileY, 35, '#34d399');
                logChronicle(`🕊️ Paix Divine imposée sur tous les royaumes !`, 'text-emerald-300');
                return;
            }
            if (activeTool === 'div_war' && isFirstClick) {
                sfx.play('explosion');
                for (const k1 of kingdoms) {
                    for (const k2 of kingdoms) {
                        if (k1.id !== k2.id && k1.alive && k2.alive) k1.atWarWith.add(k2.id);
                    }
                }
                spawnShockwave(tileX, tileY, 35, '#ef4444');
                logChronicle(`⚔️ Guerre Totale déclarée entre tous les empires !`, 'text-rose-400');
                return;
            }
            if (activeTool === 'div_kings' && isFirstClick) {
                sfx.play('bless');
                units.filter(u => u.isKing).forEach(k => {
                    addTraitToUnit(k, 'blessed');
                    addTraitToUnit(k, 'giant');
                    addTraitToUnit(k, 'immortal');
                });
                logChronicle(`👑 Tous les Rois du monde ont reçu la Bénédiction des Titans !`, 'text-amber-300');
                return;
            }

            // Spawn Civilizations & Creatures
            if (activeTool.startsWith('civ_') || activeTool.startsWith('mob_')) {
                if (!isFirstClick && worldRandom() > 0.22) return;
                const key = activeTool.replace('civ_', '').replace('mob_', '');
                sfx.play('spawn');
                const spawned = spawnUnit(tileX + (worldRandom() - 0.5), tileY + (worldRandom() - 0.5), key);
                spawnParticle(tileX, tileY, 0, -0.08, '#f8cc16', 14, 2.5);
                if (isFirstClick && spawned) {
                    selectedUnit = spawned;
                    updateInspectorUI();
                }
                return;
            }

            // Clouds & Giant Tornadoes
            if (activeTool === 'pow_tornado' && isFirstClick) {
                sfx.play('explosion');
                tornadoes.push({
                    x: tileX,
                    y: tileY,
                    vx: (worldRandom() - 0.5) * 0.1,
                    vy: (worldRandom() - 0.5) * 0.1,
                    life: 520
                });
                logChronicle(`🌪️ Une Tornade Géante s'est formée en (${tileX}, ${tileY}) !`, 'text-slate-300');
                return;
            }
            if (activeTool.startsWith('cloud_') && isFirstClick) {
                sfx.play('spawn');
                clouds.push({
                    x: tileX,
                    y: tileY,
                    vx: 0.065,
                    vy: (worldRandom() - 0.5) * 0.02,
                    type: activeTool.replace('cloud_', ''),
                    life: 520
                });
                return;
            }

            // Destructive Powers
            if (activeTool === 'pow_lightning' && isFirstClick) {
                spawnLightningBolt(tileX, tileY, true);
                return;
            }
            if (activeTool === 'pow_grenade' && isFirstClick) {
                sfx.play('explosion');
                triggerExplosion(tileX, tileY, 3, true, false);
                return;
            }
            if (activeTool === 'pow_bomb' && isFirstClick) {
                sfx.play('explosion');
                triggerExplosion(tileX, tileY, 6, true, true);
                return;
            }
            if (activeTool === 'pow_napalm' && isFirstClick) {
                sfx.play('explosion');
                triggerExplosion(tileX, tileY, 7, true, false, true);
                return;
            }
            if (activeTool === 'pow_meteor' && isFirstClick) {
                sfx.play('nuke');
                triggerScreenFlash(0.4);
                triggerExplosion(tileX, tileY, 9, true, true, true);
                return;
            }
            if (activeTool === 'pow_nuke' && isFirstClick) {
                sfx.play('nuke');
                triggerScreenFlash(0.8);
                spawnShockwave(tileX, tileY, 36, '#fde047');
                triggerExplosion(tileX, tileY, 15, true, true, true, true);
                logChronicle(`☢️ Frappe Atomique sur la région (${tileX}, ${tileY}) !`, 'text-lime-400');
                return;
            }
            if (activeTool === 'pow_tsar' && isFirstClick) {
                sfx.play('nuke');
                triggerScreenFlash(1.0);
                spawnShockwave(tileX, tileY, 62, '#ff4d00');
                triggerExplosion(tileX, tileY, 26, true, true, true, true);
                logChronicle(`💥 CATACLYSME ! Une TSAR BOMBA a englouti la région sous la lave !`, 'text-rose-500');
                return;
            }
            if (activeTool === 'pow_barrage' && isFirstClick) {
                sfx.play('explosion');
                for (let i = 0; i < 12; i++) {
                    setTimeout(() => {
                        const bx = Math.max(2, Math.min(GRID_W - 2, tileX + Math.floor(worldRandom() * 18 - 9)));
                        const by = Math.max(2, Math.min(GRID_H - 2, tileY + Math.floor(worldRandom() * 18 - 9)));
                        sfx.play('explosion');
                        triggerExplosion(bx, by, 4, true, true);
                    }, i * 85);
                }
                return;
            }

            // Continuous Terrain & Flora Brushes
            const r = brushRadius;
            let terrainChanged = false;

            for (let dy = -r; dy <= r; dy++) {
                for (let dx = -r; dx <= r; dx++) {
                    if (brushShape === 'circle' && dx * dx + dy * dy > r * r + 0.5) continue;
                    const tx = tileX + dx;
                    const ty = tileY + dy;
                    if (tx < 0 || tx >= GRID_W || ty < 0 || ty >= GRID_H) continue;
                    const idx = ty * GRID_W + tx;

                    if (activeTool === 't_deep') { terrain[idx] = T_DEEP_WATER; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 't_shallow') { terrain[idx] = T_SHALLOW_WATER; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 't_sand') { terrain[idx] = T_SAND; terrainChanged = true; }
                    else if (activeTool === 't_grass') { terrain[idx] = T_GRASS; terrainChanged = true; }
                    else if (activeTool === 't_forest') { terrain[idx] = T_FOREST; terrainChanged = true; }
                    else if (activeTool === 't_snow') { terrain[idx] = T_SNOW; terrainChanged = true; }
                    else if (activeTool === 't_mountain') { terrain[idx] = T_MOUNTAIN; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 't_snow_peak') { terrain[idx] = T_SNOW_PEAK; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 't_road') { terrain[idx] = T_DIRT_ROAD; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 't_farm') { terrain[idx] = T_FARM_FIELD; props[idx] = PROP_WHEAT; terrainChanged = true; }
                    else if (activeTool === 't_lava') { terrain[idx] = T_LAVA; props[idx] = PROP_NONE; terrainChanged = true; }
                    else if (activeTool === 'shovel_up' && worldRandom() < 0.35) {
                        terrain[idx] = Math.min(T_SNOW_PEAK, terrain[idx] + 1);
                        terrainChanged = true;
                    } else if (activeTool === 'shovel_down' && worldRandom() < 0.35) {
                        terrain[idx] = Math.max(T_DEEP_WATER, terrain[idx] - 1);
                        terrainChanged = true;
                    } else if (activeTool === 'prop_pine_snow' && worldRandom() < 0.35) {
                        props[idx] = PROP_PINE_SNOW;
                    } else if (activeTool === 'prop_oak' && worldRandom() < 0.35) {
                        if (terrain[idx] === T_SNOW) props[idx] = PROP_PINE_SNOW;
                        else if (terrain[idx] === T_SAND) props[idx] = PROP_PALM;
                        else props[idx] = worldRandom() < 0.5 ? PROP_OAK_TREE : PROP_PINE_GREEN;
                    } else if (activeTool === 'prop_wheat') {
                        terrain[idx] = T_FARM_FIELD;
                        props[idx] = PROP_WHEAT;
                        terrainChanged = true;
                    } else if (activeTool === 'prop_berry' && worldRandom() < 0.35) {
                        props[idx] = PROP_BERRY;
                    } else if (activeTool === 'prop_stone' && worldRandom() < 0.3) {
                        props[idx] = PROP_STONE;
                    } else if (activeTool === 'prop_gold' && worldRandom() < 0.3) {
                        props[idx] = PROP_GOLD;
                    } else if (activeTool === 'prop_geyser' && isFirstClick && dx === 0 && dy === 0) {
                        props[idx] = PROP_GEYSER;
                    } else if (activeTool === 'pow_fire') {
                        fireTimer[idx] = 26;
                    } else if (activeTool === 'pow_heatray') {
                        terrain[idx] = T_LAVA;
                        props[idx] = PROP_NONE;
                        fireTimer[idx] = 28;
                        terrainChanged = true;
                        spawnParticle(tx + worldRandom(), ty + worldRandom(), (worldRandom() - 0.5) * 0.15, -0.15, '#fde047', 16, 2.5);
                    }
                }
            }

            // Trait Rain Brushes
            if (activeTool.startsWith('power_')) {
                const effect = activeTool.replace('power_', '');
                const rad = Math.max(2.5, r + 1.5);
                spawnParticle(tileX + (worldRandom() * 2 - 1), tileY + (worldRandom() * 2 - 1), 0, 0.08, '#fde047', 16, 2);
                units.forEach(u => {
                    if (Math.hypot(u.x - tileX, u.y - tileY) <= rad) {
                        if (effect === 'heal') {
                            u.hp = u.maxHp;
                            removeTraitFromUnit(u, 'plague');
                            removeTraitFromUnit(u, 'madness');
                        } else {
                            addTraitToUnit(u, effect);
                        }
                    }
                });
            }

            if (terrainChanged) {
                renderFullBuffer();
                updateMinimap();
            }
        }

        function triggerExplosion(cx, cy, radius, burn, crater, lavaCenter = false, nuke = false) {
            cx = Math.round(cx); cy = Math.round(cy);
            spawnShockwave(cx, cy, radius * 2.1, nuke ? '#fde047' : '#ff8800');

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const dist = Math.hypot(dx, dy);
                    if (dist <= radius) {
                        const tx = cx + dx;
                        const ty = cy + dy;
                        if (tx >= 0 && tx < GRID_W && ty >= 0 && ty < GRID_H) {
                            const idx = ty * GRID_W + tx;
                            props[idx] = PROP_NONE;
                            ownerKingdom[idx] = -1;

                            if (crater) {
                                if ((lavaCenter || nuke) && dist < radius * 0.45) {
                                    terrain[idx] = T_LAVA;
                                } else if (dist < radius * 0.75) {
                                    terrain[idx] = nuke ? T_WASTELAND : T_SAND;
                                }
                            }
                            if (burn && worldRandom() < 0.45) {
                                fireTimer[idx] = 28;
                            }
                            if (worldRandom() < 0.45) {
                                spawnParticle(
                                    tx + 0.5,
                                    ty + 0.5,
                                    (dx / radius) * 0.25 + (worldRandom() - 0.5) * 0.1,
                                    (dy / radius) * 0.25 + (worldRandom() - 0.5) * 0.1,
                                    worldRandom() < 0.5 ? '#ff5500' : '#fde047',
                                    24 + Math.floor(worldRandom() * 18),
                                    nuke ? 3.5 : 2.5
                                );
                            }
                        }
                    }
                }
            }

            units.forEach(u => {
                const d = Math.hypot(u.x - cx, u.y - cy);
                if (d <= radius * 1.25) {
                    u.hp -= nuke ? 999 : 160 * (1 - d / (radius * 1.4));
                }
            });

            // Convert buildings in blast radius into Charred Black Ruins (like Image 6!)
            for (let i = buildings.length - 1; i >= 0; i--) {
                const b = buildings[i];
                const d = Math.hypot(b.x - cx, b.y - cy);
                if (d <= radius * 0.45 && nuke) {
                    buildings.splice(i, 1);
                } else if (d <= radius) {
                    b.ruined = true;
                    b.type = 'ruin';
                }
            }

            renderFullBuffer();
            updateMinimap();
        }

        function spawnParticle(x, y, vx, vy, color, life, size = 2) {
            if (particles.length > 900) return;
            particles.push({ x, y, vx, vy, color, life, size });
        }

        function spawnShockwave(x, y, maxRadius, color) {
            shockwaves.push({ x, y, radius: 0.5, maxRadius, speed: 0.55, alpha: 0.9, color });
        }

        function triggerScreenFlash(intensity = 0.6) {
            const el = document.getElementById('flashOverlay');
            el.style.opacity = intensity;
            setTimeout(() => { el.style.opacity = 0; }, 140);
        }

        /* ============================================================================
         * 11. HD AUTO-TILING, 3D CLIFF RELIEF & SPRITE RENDERING ENGINE
         * ============================================================================ */
        const canvas = document.getElementById('worldCanvas');
        const ctx = canvas.getContext('2d');
        const minimapCanvas = document.getElementById('minimapCanvas');
        const minimapCtx = minimapCanvas.getContext('2d');

        const bufferCanvas = document.createElement('canvas');
        bufferCanvas.width = GRID_W * TILE_SIZE;
        bufferCanvas.height = GRID_H * TILE_SIZE;
        const bufferCtx = bufferCanvas.getContext('2d');

        let cam = {
            x: (GRID_W * TILE_SIZE) / 2,
            y: (GRID_H * TILE_SIZE) / 2,
            zoom: 1.0
        };

        let pointer = {
            x: 0, y: 0, tileX: 0, tileY: 0,
            isDown: false, isPanning: false,
            panStartX: 0, panStartY: 0, spacePressed: false
        };

        let brushRadius = 0;
        let brushShape = 'circle';
        let activeTool = 'inspect';

        // Render a single tile with sub-pixel details, 3D cliff walls & auto-tiled borders
        function drawTileToBuffer(x, y) {
            if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return;
            const idx = y * GRID_W + x;
            const t = terrain[idx];
            const v = tileVariant[idx] % 4;
            const px = x * TILE_SIZE;
            const py = y * TILE_SIZE;

            // 1. Base Tile Color
            bufferCtx.fillStyle = BIOME_COLORS[t][v];
            bufferCtx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

            // 2. Micro-Texture Dithering (Grass blades, snow sparkles, plowed farm rows)
            if (t === T_FARM_FIELD) {
                bufferCtx.fillStyle = '#5c381e';
                bufferCtx.fillRect(px, py + 2, TILE_SIZE, 2);
                bufferCtx.fillRect(px, py + 6, TILE_SIZE, 2);
                bufferCtx.fillRect(px, py + 10, TILE_SIZE, 2);
            } else if (t === T_DIRT_ROAD) {
                bufferCtx.fillStyle = '#d9b589';
                bufferCtx.fillRect(px + (v * 2) % 8, py + 3, 2, 2);
                bufferCtx.fillRect(px + 6, py + 8, 2, 2);
            } else if (t === T_GRASS || t === T_FOREST) {
                bufferCtx.fillStyle = t === T_GRASS ? '#74d162' : '#4ca15b';
                bufferCtx.fillRect(px + (v * 3) % 9, py + (v * 2) % 9, 2, 2);
            } else if (t === T_SNOW) {
                bufferCtx.fillStyle = '#f2f9fc';
                bufferCtx.fillRect(px + (v * 3) % 9, py + 4, 2, 2);
            }

            // 3. 3D Vertical Cliff Extrusion on Southern Edges of Mountains & Land (Image 5!)
            if (y < GRID_H - 1) {
                const southT = terrain[(y + 1) * GRID_W + x];
                if ((t === T_MOUNTAIN || t === T_SNOW_PEAK) && southT < T_MOUNTAIN) {
                    bufferCtx.fillStyle = t === T_SNOW_PEAK ? '#94a3b8' : '#2e3136';
                    bufferCtx.fillRect(px, py + TILE_SIZE - 4, TILE_SIZE, 4);
                    bufferCtx.fillStyle = '#1e2024';
                    bufferCtx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
                } else if (t >= T_SAND && t < T_MOUNTAIN && (southT === T_SHALLOW_WATER || southT === T_DEEP_WATER)) {
                    // Shoreline golden/earth lip
                    bufferCtx.fillStyle = '#ab8e57';
                    bufferCtx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
                }
            }

            // 4. Top Highlight on Northern Edges of Mountains
            if (y > 0) {
                const northT = terrain[(y - 1) * GRID_W + x];
                if ((t === T_MOUNTAIN || t === T_SNOW_PEAK) && northT < T_MOUNTAIN) {
                    bufferCtx.fillStyle = t === T_SNOW_PEAK ? '#ffffff' : '#7c828d';
                    bufferCtx.fillRect(px, py, TILE_SIZE, 2);
                }
            }
        }

        function renderFullBuffer() {
            for (let y = 0; y < GRID_H; y++) {
                for (let x = 0; x < GRID_W; x++) {
                    drawTileToBuffer(x, y);
                }
            }
        }

        function updateMinimap() {
            const imgData = minimapCtx.createImageData(GRID_W, GRID_H);
            const data = imgData.data;
            for (let i = 0; i < GRID_W * GRID_H; i++) {
                const t = terrain[i];
                const hex = BIOME_COLORS[t][0];
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
                const p = i * 4;
                data[p] = r;
                data[p + 1] = g;
                data[p + 2] = b;
                data[p + 3] = 255;
            }
            minimapCtx.putImageData(imgData, 0, 0);
        }

        function renderScene() {
            ctx.fillStyle = '#06080c';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.scale(cam.zoom, cam.zoom);
            ctx.translate(-cam.x, -cam.y);

            // 1. Draw Cached HD Terrain Buffer
            ctx.drawImage(bufferCanvas, 0, 0);

            // 2. Animated Shoreline Foam & Lava Glow
            const wavePhase = Math.floor(tickCount / 18);
            const view = visibleTiles();
            for (let y = Math.max(1, view.y0); y < Math.min(GRID_H - 1, view.y1); y++) {
                for (let x = Math.max(1, view.x0); x < Math.min(GRID_W - 1, view.x1); x++) {
                    const idx = y * GRID_W + x;
                    const t = terrain[idx];
                    if (t === T_SHALLOW_WATER) {
                        // Check if adjacent to land for animated white shoreline foam
                        const nearLand = terrain[idx - 1] >= T_SAND || terrain[idx + 1] >= T_SAND || terrain[idx - GRID_W] >= T_SAND || terrain[idx + GRID_W] >= T_SAND;
                        if (nearLand && (x + y + wavePhase) % 3 === 0) {
                            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                            ctx.fillRect(x * TILE_SIZE + 2, y * TILE_SIZE + 4, TILE_SIZE - 4, 2);
                        } else if ((x * 3 + y + wavePhase) % 11 === 0) {
                            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
                            ctx.fillRect(x * TILE_SIZE + 3, y * TILE_SIZE + 5, 5, 1.5);
                        }
                    } else if (t === T_LAVA) {
                        if ((x + y + wavePhase) % 4 === 0) {
                            ctx.fillStyle = '#fff36b';
                            ctx.fillRect(x * TILE_SIZE + 3, y * TILE_SIZE + 3, 6, 6);
                        }
                    }
                }
            }

            drawTerritoryBorders();

            // 4. Draw Flora, Wheat Crops, Minerals & Active Fires (Depth-Sorted Top to Bottom)
            for (let y = view.y0; y < view.y1; y++) {
                for (let x = view.x0; x < view.x1; x++) {
                    const idx = y * GRID_W + x;
                    const p = props[idx];
                    const px = x * TILE_SIZE;
                    const py = y * TILE_SIZE;

                    if (p === PROP_PINE_SNOW || p === PROP_PINE_GREEN || p === PROP_OAK_TREE || p === PROP_PALM) {
                        const spKey = p === PROP_PINE_SNOW ? 'tree_pine_snow' : (p === PROP_PINE_GREEN ? 'tree_pine_green' : (p === PROP_OAK_TREE ? 'tree_oak' : 'tree_palm'));
                        const sp = spriteCache[spKey];
                        if (sp) {
                            // Soft ground drop shadow
                            ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
                            ctx.fillRect(px - 1, py + 7, 14, 4);
                            ctx.drawImage(sp, px - 2, py - 8, 16, 18);
                        }
                    } else if (p === PROP_WHEAT) {
                        // Tall golden & green wheat stalks
                        const sway = Math.sin(tickCount * 0.06 + x) * 1;
                        ctx.fillStyle = '#4da83b';
                        ctx.fillRect(px + 2, py + 4, 2, 7);
                        ctx.fillRect(px + 6, py + 3, 2, 8);
                        ctx.fillRect(px + 9, py + 5, 2, 6);
                        ctx.fillStyle = '#facc15';
                        ctx.fillRect(px + 2 + sway, py + 1, 2, 4);
                        ctx.fillRect(px + 6 + sway, py, 2, 4);
                        ctx.fillRect(px + 9 + sway, py + 2, 2, 4);
                    } else if (p === PROP_BERRY) {
                        ctx.fillStyle = '#15803d';
                        ctx.fillRect(px + 2, py + 3, 8, 7);
                        ctx.fillStyle = '#ef4444';
                        ctx.fillRect(px + 3, py + 4, 2, 2);
                        ctx.fillRect(px + 7, py + 6, 2, 2);
                    } else if (p === PROP_FLOWERS) {
                        ctx.fillStyle = '#fde047';
                        ctx.fillRect(px + 3, py + 3, 2, 2);
                        ctx.fillStyle = '#f472b6';
                        ctx.fillRect(px + 7, py + 7, 2, 2);
                    } else if (p === PROP_STONE) {
                        ctx.fillStyle = '#64748b';
                        ctx.fillRect(px + 1, py + 3, 9, 7);
                        ctx.fillStyle = '#cbd5e1';
                        ctx.fillRect(px + 2, py + 3, 5, 3);
                    } else if (p === PROP_GOLD) {
                        ctx.fillStyle = '#78350f';
                        ctx.fillRect(px + 1, py + 3, 9, 7);
                        ctx.fillStyle = '#facc15';
                        ctx.fillRect(px + 3, py + 4, 5, 4);
                    } else if (p === PROP_IRON) {
                        ctx.fillStyle = '#334155';
                        ctx.fillRect(px + 1, py + 3, 9, 7);
                        ctx.fillStyle = '#fb923c';
                        ctx.fillRect(px + 3, py + 4, 4, 4);
                    } else if (p === PROP_GEYSER) {
                        ctx.fillStyle = '#475569';
                        ctx.fillRect(px + 1, py + 3, 10, 7);
                        ctx.fillStyle = '#38bdf8';
                        ctx.fillRect(px + 3, py + 4, 6, 4);
                    }

                    if (fireTimer[idx] > 0) {
                        ctx.fillStyle = (tickCount + x) % 4 < 2 ? '#ff4d00' : '#fde047';
                        ctx.fillRect(px + 2, py + 1, 8, 9);
                    }
                }
            }

            // 5. Draw Village Buildings (Houses, Twin-Tower Castles, Rotating Windmills, Mines, Ruins)
            const sortedBuildings = [...buildings].sort((a, b) => a.y - b.y);
            for (const b of sortedBuildings) {
                if (!inView(b.x, b.y, view, 4)) continue;
                const bx = b.x * TILE_SIZE;
                const by = b.y * TILE_SIZE;
                const k = kingdoms[b.kingdomId];
                const roofKey = k ? k.roof : 'blue';
                const onSnow = terrain[b.y * GRID_W + b.x] === T_SNOW;
                if (drawSpecialBuilding(b, bx, by, k, onSnow)) continue;

                // Shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
                ctx.fillRect(bx - 4, by + 8, 20, 5);

                if (b.ruined || b.type === 'ruin') {
                    ctx.drawImage(spriteCache['building_ruin'], bx - 3, by - 4, 18, 14);
                } else if (b.type === 'campfire') {
                    ctx.fillStyle = '#78350f';
                    ctx.fillRect(bx + 2, by + 7, 8, 3);
                    ctx.fillStyle = (tickCount + b.x) % 6 < 3 ? '#ff4d00' : '#fde047';
                    ctx.fillRect(bx + 3, by + 2, 6, 6);
                } else if (b.type === 'mine') {
                    ctx.drawImage(spriteCache['building_mine'], bx - 4, by - 5, 20, 15);
                } else if (b.type === 'fountain') {
                    ctx.drawImage(spriteCache['building_fountain'], bx - 3, by - 6, 18, 16);
                } else if (b.type === 'well') {
                    ctx.drawImage(spriteCache['building_well'], bx - 2, by - 3, 16, 14);
                } else if (b.type === 'windmill') {
                    const sp = getBuildingSprite('windmill', roofKey, onSnow);
                    ctx.drawImage(sp, bx - 3, by - 8, 18, 18);
                    // Rotating Windmill Sails (Image 6!)
                    ctx.save();
                    ctx.translate(bx + 6, by - 2);
                    ctx.rotate(tickCount * 0.045);
                    ctx.fillStyle = '#5c381e';
                    ctx.fillRect(-10, -1, 20, 2);
                    ctx.fillRect(-1, -10, 2, 20);
                    ctx.fillStyle = '#f5ebe0';
                    ctx.fillRect(2, -3, 7, 2);
                    ctx.fillRect(-9, 1, 7, 2);
                    ctx.fillRect(1, 2, 2, 7);
                    ctx.fillRect(-3, -9, 2, 7);
                    ctx.restore();
                } else if (b.type === 'hall') {
                    const sp = getBuildingSprite('hall', roofKey, onSnow);
                    ctx.drawImage(sp, bx - 8, by - 12, 28, 22);
                } else {
                    const sp = getBuildingSprite('house', roofKey, onSnow);
                    ctx.drawImage(sp, bx - 3, by - 7, 18, 17);
                }
            }

            drawKarimGroundAura();
            // 6. Draw Units with Pixel-Art Matrix Sprites
            const sortedUnits = [...units].sort((a, b) => a.y - b.y);
            for (const u of sortedUnits) {
                if (!inView(u.x, u.y, view, 5)) continue;
                if (drawKreaworldUnit(u)) continue;
                const ux = u.x * TILE_SIZE;
                const uy = u.y * TILE_SIZE;
                const arch = UNIT_ARCHETYPES[u.type];
                const sp = createPixelSprite(`unit_${u.type}`, arch.matrix, arch.palette, 1, true);

                const isGiant = u.traits.has('giant');
                const scaleMult = u.type === 'karim' ? 1.7 : (isGiant ? 1.45 : 1.0);
                const bob = u.category === 'flying'
                    ? Math.sin((tickCount + u.animOffset) * 0.12) * 2.5
                    : Math.abs(Math.sin((tickCount + u.animOffset) * 0.18)) * 1.5;

                // Ground Shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
                const shadowY = u.category === 'flying' ? uy + 10 : uy + 2;
                ctx.fillRect(ux - 4 * scaleMult, shadowY, 8 * scaleMult, 2.5);

                // Draw Unit Sprite
                ctx.save();
                ctx.translate(ux, uy - bob);
                ctx.scale(u.facing * scaleMult, scaleMult);
                const sw = sp.width * 1.05;
                const sh = sp.height * 1.05;
                ctx.drawImage(sp, -sw / 2, -sh + 2, sw, sh);
                ctx.restore();

                // King Golden Crown
                if (u.isKing) {
                    ctx.fillStyle = '#f8cc16';
                    ctx.fillRect(ux - 2.5, uy - sh - bob - 1, 5, 2.5);
                }

                // Blessed / Plague / Madness Aura Indicators
                if (u.traits.has('blessed')) {
                    ctx.strokeStyle = 'rgba(248, 204, 22, 0.65)';
                    ctx.lineWidth = 0.8;
                    ctx.strokeRect(ux - 5, uy - sh - 1, 10, sh + 3);
                }
                if (selectedUnit === u) {
                    ctx.strokeStyle = '#f8cc16';
                    ctx.lineWidth = 1.2;
                    ctx.strokeRect(ux - 6, uy - sh - 2, 12, sh + 5);
                }
            }

            // 7. Draw Projectiles
            for (const p of projectiles) {
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x * TILE_SIZE - 1.5, p.y * TILE_SIZE - 1.5, 3.5, 3.5);
            }

            // 8. Draw Branched Lightning Bolts & Lava Glow (Image 6!)
            for (const bolt of lightningBolts) {
                ctx.save();
                // Intense yellow/white outer glow
                ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                bolt.segments.forEach(seg => {
                    ctx.moveTo(seg.x1 * TILE_SIZE, seg.y1 * TILE_SIZE);
                    ctx.lineTo(seg.x2 * TILE_SIZE, seg.y2 * TILE_SIZE);
                });
                ctx.stroke();

                // Crisp white core bolt
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
            }

            // 9. Draw Giant Swirling Tornado Funnels (Image 6!)
            for (const tor of tornadoes) {
                const tx = tor.x * TILE_SIZE;
                const ty = tor.y * TILE_SIZE;
                // Ground shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                ctx.fillRect(tx - 8, ty + 2, 16, 5);

                // Stacked pixel rings widening from bottom to top
                const numRings = 11;
                for (let r = 0; r < numRings; r++) {
                    const ringW = 6 + r * 2.4;
                    const sway = Math.sin(tickCount * 0.25 + r * 0.7) * (2.5 + r * 0.3);
                    const rx = tx - ringW / 2 + sway;
                    const ry = ty - r * 3.5;

                    ctx.fillStyle = r % 2 === 0 ? '#cbd5e1' : '#94a3b8';
                    ctx.fillRect(rx, ry, ringW, 3.5);
                    ctx.fillStyle = '#f8fafc';
                    ctx.fillRect(rx + 2, ry + 0.5, ringW * 0.45, 2);
                }
            }

            // 10. Draw Particles & Shockwaves
            for (const p of particles) {
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x * TILE_SIZE, p.y * TILE_SIZE, p.size, p.size);
            }

            for (const s of shockwaves) {
                ctx.strokeStyle = s.color;
                ctx.globalAlpha = Math.max(0, s.alpha);
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(s.x * TILE_SIZE, s.y * TILE_SIZE, s.radius * TILE_SIZE, 0, Math.PI * 2);
                ctx.stroke();
                ctx.globalAlpha = 1.0;
            }

            // 11. Draw Clouds
            for (const c of clouds) {
                const cx = c.x * TILE_SIZE;
                const cy = c.y * TILE_SIZE;
                ctx.fillStyle = c.type === 'acid' ? 'rgba(132, 204, 22, 0.78)' : (c.type === 'snow' ? 'rgba(241, 245, 249, 0.88)' : 'rgba(148, 163, 184, 0.78)');
                ctx.fillRect(cx - 22, cy - 9, 44, 16);
                ctx.fillRect(cx - 14, cy - 15, 28, 7);
            }

            drawExpansionWorld();

            // 13. Brush Preview Cursor
            if (pointer.tileX >= 0 && pointer.tileX < GRID_W && pointer.tileY >= 0 && pointer.tileY < GRID_H) {
                ctx.strokeStyle = '#f8cc16';
                ctx.lineWidth = 1.2 / cam.zoom;
                const r = brushRadius;
                if (brushShape === 'circle' && r > 0) {
                    ctx.beginPath();
                    ctx.arc((pointer.tileX + 0.5) * TILE_SIZE, (pointer.tileY + 0.5) * TILE_SIZE, (r + 0.5) * TILE_SIZE, 0, Math.PI * 2);
                    ctx.stroke();
                } else {
                    ctx.strokeRect((pointer.tileX - r) * TILE_SIZE, (pointer.tileY - r) * TILE_SIZE, (r * 2 + 1) * TILE_SIZE, (r * 2 + 1) * TILE_SIZE);
                }
            }

            ctx.restore();
        }

        /* ============================================================================
         * 12. UI CONTROLS, TABS & WORLDBOX TRAIT INSPECTOR
         * ============================================================================ */
        function switchTab(category) {
            sfx.play('click');
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            const activeTabBtn = document.getElementById('tab_' + category);
            if (activeTabBtn) activeTabBtn.classList.add('active');

            const dock = document.getElementById('toolsDock');
            dock.innerHTML = '';

            if (category === 'laws') {
                renderWorldLawsDock(dock);
                return;
            }

            const tools = TOOL_CATEGORIES[category] || [];
            tools.forEach(tool => {
                const btn = document.createElement('button');
                btn.className = `tool-btn flex flex-col items-center justify-center min-w-[72px] h-[58px] px-2 py-1 rounded bg-[#161920] border border-[#2d3340] text-center shrink-0 ${activeTool === tool.id ? 'active' : ''}`;
                btn.title = tool.desc;
                btn.innerHTML = `
                    <span class="text-xl leading-none mb-1">${tool.icon}</span>
                    <span class="text-[9px] font-semibold text-slate-200 leading-tight truncate max-w-[66px]">${tool.name}</span>
                `;
                btn.onclick = (e) => selectTool(tool, e.currentTarget);
                dock.appendChild(btn);
            });
        }

        function renderWorldLawsDock(dock) {
            const lawsConfig = [
                { key: 'diplomacy', label: 'Diplomatie & Guerres', icon: '⚔️' },
                { key: 'expansion', label: 'Expansion Cités & Routes', icon: '🏗️' },
                { key: 'hungerAge', label: 'Vieillesse Mortelle', icon: '⏳' },
                { key: 'natureGrowth', label: 'Croissance Forêts', icon: '🌲' }
            ];

            lawsConfig.forEach(law => {
                const enabled = worldLaws[law.key];
                const btn = document.createElement('button');
                btn.className = `tool-btn flex items-center gap-2 px-3 py-2 rounded border text-xs font-bold shrink-0 ${enabled ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-[#161920] border-slate-700 text-slate-400'}`;
                btn.innerHTML = `<span>${law.icon}</span><span>${law.label}: ${enabled ? 'OUI' : 'NON'}</span>`;
                btn.onclick = () => {
                    sfx.play('click');
                    worldLaws[law.key] = !worldLaws[law.key];
                    renderWorldLawsDock(dock);
                };
                dock.appendChild(btn);
            });

            const div = document.createElement('div');
            div.className = 'h-10 w-[1px] bg-slate-700 mx-2 shrink-0';
            dock.appendChild(div);

            const presets = [
                { id: 'winter_kingdom', label: 'Royaume Hivernal', icon: '❄️' },
                { id: 'archipelago', label: 'Archipel Multi-Biomes', icon: '🏝️' },
                { id: 'volcanic', label: 'Volcan & Lave', icon: '🌋' },
                { id: 'empty', label: 'Océan Vierge', icon: '🌊' }
            ];
            presets.forEach(p => {
                const btn = document.createElement('button');
                btn.className = 'tool-btn flex items-center gap-1.5 px-3 py-2 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-300 text-xs font-bold shrink-0';
                btn.innerHTML = `<span>${p.icon}</span><span>${p.label}</span>`;
                btn.onclick = () => generateWorld(p.id);
                dock.appendChild(btn);
            });
        }

        function selectTool(tool, btnEl) {
            sfx.play('click');
            activeTool = tool.id;
            document.getElementById('activeToolPreview').textContent = tool.icon;
            document.getElementById('activeToolName').textContent = tool.name;
            document.querySelectorAll('#toolsDock .tool-btn').forEach(b => b.classList.remove('active'));
            if (btnEl) btnEl.classList.add('active');
        }

        function setBrushRadius(r) {
            sfx.play('click');
            brushRadius = r;
            document.querySelectorAll('.brush-btn').forEach(b => {
                b.className = 'brush-btn py-1 rounded text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300';
            });
            const active = document.getElementById('brush' + r);
            if (active) active.className = 'brush-btn py-1 rounded text-[10px] font-bold bg-amber-500 text-black';
        }

        function toggleBrushShape() {
            sfx.play('click');
            brushShape = brushShape === 'circle' ? 'square' : 'circle';
            document.getElementById('brushShapeBtn').textContent = brushShape === 'circle' ? '● Cercle' : '■ Carré';
        }

        function setSimSpeed(s) {
            sfx.play('click');
            simSpeed = s;
            [0, 1, 2, 5].forEach(val => {
                const btn = document.getElementById('speedBtn' + val);
                if (btn) {
                    btn.className = val === s
                        ? 'px-2 py-1 rounded text-xs font-bold bg-amber-500 text-black'
                        : 'px-2 py-1 rounded text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200';
                }
            });
        }

        function toggleTerritoryOverlay() {
            sfx.play('click');
            showTerritories = !showTerritories;
            const btn = document.getElementById('btnTerritory');
            btn.classList.toggle('opacity-40', !showTerritories);
        }

        function toggleAudio() {
            sfx.muted = !sfx.muted;
            document.getElementById('btnAudio').textContent = sfx.muted ? '🔇' : '🔊';
        }

        function saveWorldState() {
            sfx.play('bless');
            savedSnapshot = {
                terrain: new Uint8Array(terrain),
                props: new Uint8Array(props),
                ownerKingdom: new Int16Array(ownerKingdom),
                worldYear, worldMonth, totalDeaths
            };
            logChronicle('💾 Monde HD sauvegardé en mémoire !', 'text-emerald-400');
        }

        function loadWorldState() {
            if (!savedSnapshot) {
                logChronicle('⚠️ Aucune sauvegarde trouvée.', 'text-amber-400');
                return;
            }
            sfx.play('spawn');
            terrain.set(savedSnapshot.terrain);
            props.set(savedSnapshot.props);
            ownerKingdom.set(savedSnapshot.ownerKingdom);
            worldYear = savedSnapshot.worldYear;
            worldMonth = savedSnapshot.worldMonth;
            totalDeaths = savedSnapshot.totalDeaths;
            renderFullBuffer();
            updateMinimap();
            logChronicle('📂 Monde HD restauré !', 'text-sky-400');
        }

        function logChronicle(msg, colorClass = 'text-slate-300') {
            const list = document.getElementById('chronicleList');
            const item = document.createElement('div');
            item.className = `${colorClass} border-l-2 border-amber-500/50 pl-1.5 py-0.5`;
            item.textContent = `[An ${worldYear}] ${msg}`;
            list.prepend(item);
            while (list.children.length > 25) list.removeChild(list.lastChild);
        }

        function clearChronicle() {
            document.getElementById('chronicleList').innerHTML = '';
        }

        function updateInspectorUI() {
            const panel = document.getElementById('inspectorPanel');
            if (!selectedUnit || selectedUnit.hp <= 0) {
                panel.classList.add('hidden');
                return;
            }
            panel.classList.remove('hidden');

            const u = selectedUnit;
            const arch = UNIT_ARCHETYPES[u.type];

            // Render Crisp Pixel Portrait in Inspector
            const pCanvas = document.getElementById('inspPortraitCanvas');
            const pCtx = pCanvas.getContext('2d');
            pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
            pCtx.imageSmoothingEnabled = false;
            const sp = createPixelSprite(`unit_${u.type}`, arch.matrix, arch.palette, 1, true);
            pCtx.drawImage(sp, 2, 2, 32, 32);

            document.getElementById('inspName').textContent = u.isKing ? `👑 ${u.name}` : u.name;
            document.getElementById('inspLevel').textContent = `Niv. ${u.level || 1}`;

            const k = (u.kingdomId !== -1 && kingdoms[u.kingdomId]) ? kingdoms[u.kingdomId] : null;
            document.getElementById('inspSubtitle').textContent = `${arch.name} • ${k ? k.name : 'Indépendant'}`;
            document.getElementById('inspWeapon').textContent = `🗡️ ${arch.weapon || 'Mains nues'} • Faim: ${Math.round(u.hunger)}%`;

            const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
            document.getElementById('inspHpText').textContent = `${Math.ceil(u.hp)} / ${u.maxHp}`;
            document.getElementById('inspHpBar').style.width = `${hpPct}%`;
            document.getElementById('inspAge').textContent = `${u.age} ans`;
            document.getElementById('inspKills').textContent = `${u.kills} ⚔️`;
            document.getElementById('inspDmg').textContent = `${u.dmg} 💥`;
            document.getElementById('inspTask').textContent = u.task;

            // Active Traits Display
            const activeContainer = document.getElementById('inspActiveTraits');
            activeContainer.innerHTML = '';
            if (u.traits.size === 0) {
                activeContainer.innerHTML = '<span class="text-[10px] text-slate-500 italic">Aucun trait actif (cliquez ci-dessous pour en ajouter)</span>';
            } else {
                u.traits.forEach(tId => {
                    const tDef = TRAITS_CATALOG.find(t => t.id === tId);
                    if (tDef) {
                        const badge = document.createElement('span');
                        badge.className = 'px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border';
                        badge.style.backgroundColor = tDef.bg;
                        badge.style.borderColor = tDef.border;
                        badge.title = tDef.desc;
                        badge.innerHTML = `<span>${tDef.icon}</span><span>${tDef.name}</span>`;
                        activeContainer.appendChild(badge);
                    }
                });
            }

            // Interactive Divine Trait Editor Grid (Image 3 style)
            const editorGrid = document.getElementById('inspTraitEditorGrid');
            editorGrid.innerHTML = '';
            TRAITS_CATALOG.forEach(tDef => {
                const hasTrait = u.traits.has(tDef.id);
                const btn = document.createElement('button');
                btn.className = `trait-badge w-9 h-9 rounded flex items-center justify-center text-base border-2 ${hasTrait ? 'ring-2 ring-amber-400 scale-105' : 'opacity-55 hover:opacity-100'}`;
                btn.style.backgroundColor = tDef.bg;
                btn.style.borderColor = hasTrait ? '#f8cc16' : tDef.border;
                btn.title = `${tDef.name}: ${tDef.desc}`;
                btn.textContent = tDef.icon;
                btn.onclick = () => {
                    sfx.play('bless');
                    if (hasTrait) removeTraitFromUnit(u, tDef.id);
                    else addTraitToUnit(u, tDef.id);
                    updateInspectorUI();
                };
                editorGrid.appendChild(btn);
            });

            // Kingdom Details
            const kBox = document.getElementById('inspKingdomBox');
            if (k) {
                kBox.classList.remove('hidden');
                document.getElementById('inspKingdomName').textContent = k.name;
                const isWar = k.atWarWith.size > 0;
                const dipEl = document.getElementById('inspDiplomacy');
                dipEl.textContent = isWar ? 'En Guerre ⚔️' : 'En Paix 🕊️';
                dipEl.className = isWar
                    ? 'text-[9px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700/50'
                    : 'text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50';
                document.getElementById('inspResWood').textContent = `🌲 ${k.wood}`;
                document.getElementById('inspResStone').textContent = `🪨 ${k.stone}`;
                document.getElementById('inspResGold').textContent = `🪙 ${k.gold}`;
                document.getElementById('inspResFood').textContent = `🌾 ${Math.floor(k.food)}`;
            } else {
                kBox.classList.add('hidden');
            }
        }

        function closeInspector() {
            selectedUnit = null;
            document.getElementById('inspectorPanel').classList.add('hidden');
        }

        function inspectorAction(action) {
            if (!selectedUnit || selectedUnit.hp <= 0) return;
            if (action === 'bless') {
                sfx.play('bless');
                addTraitToUnit(selectedUnit, 'blessed');
                addTraitToUnit(selectedUnit, 'regen');
            } else if (action === 'heal') {
                sfx.play('bless');
                selectedUnit.hp = selectedUnit.maxHp;
                removeTraitFromUnit(selectedUnit, 'plague');
                removeTraitFromUnit(selectedUnit, 'madness');
            } else if (action === 'madness') {
                sfx.play('spawn');
                addTraitToUnit(selectedUnit, 'madness');
                selectedUnit.kingdomId = -1;
            } else if (action === 'smite') {
                spawnLightningBolt(selectedUnit.x, selectedUnit.y, true);
            }
            updateInspectorUI();
        }

        function resetCamera() {
            cam.x = (GRID_W * TILE_SIZE) / 2;
            cam.y = (GRID_H * TILE_SIZE) / 2;
            cam.zoom = Math.min(canvas.width / (GRID_W * TILE_SIZE), canvas.height / (GRID_H * TILE_SIZE)) * 0.96;
        }

        /* ============================================================================
         * 13. INPUT HANDLING & MAIN LOOP
         * ============================================================================ */
        function updatePointerWorldCoords(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            pointer.x = clientX - rect.left;
            pointer.y = clientY - rect.top;
            const worldX = (pointer.x - canvas.width / 2) / cam.zoom + cam.x;
            const worldY = (pointer.y - canvas.height / 2) / cam.zoom + cam.y;
            pointer.tileX = Math.floor(worldX / TILE_SIZE);
            pointer.tileY = Math.floor(worldY / TILE_SIZE);
        }

        canvas.addEventListener('mousedown', e => {
            updatePointerWorldCoords(e.clientX, e.clientY);
            if (e.button === 2 || e.button === 1 || pointer.spacePressed) {
                pointer.isPanning = true;
                pointer.panStartX = e.clientX;
                pointer.panStartY = e.clientY;
                return;
            }
            if (e.button === 0) {
                pointer.isDown = true;
                applyToolAt(pointer.tileX, pointer.tileY, true);
            }
        });

        window.addEventListener('mousemove', e => {
            updatePointerWorldCoords(e.clientX, e.clientY);
            if (pointer.isPanning) {
                const dx = (e.clientX - pointer.panStartX) / cam.zoom;
                const dy = (e.clientY - pointer.panStartY) / cam.zoom;
                followTarget = null;
                cam.x -= dx;
                cam.y -= dy;
                pointer.panStartX = e.clientX;
                pointer.panStartY = e.clientY;
                return;
            }
            if (pointer.isDown) {
                applyToolAt(pointer.tileX, pointer.tileY, false);
            }
        });

        window.addEventListener('mouseup', () => {
            pointer.isDown = false;
            pointer.isPanning = false;
        });

        canvas.addEventListener('contextmenu', e => e.preventDefault());

        canvas.addEventListener('wheel', e => {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.15 : 0.87;
            cam.zoom = Math.max(0.45, Math.min(4.8, cam.zoom * factor));
        }, { passive: false });

        window.addEventListener('keydown', e => {
            if (e.target.matches('input, textarea, select')) return;
            if (e.code === 'Space') { e.preventDefault(); pointer.spacePressed = true; }
        });
        window.addEventListener('keyup', e => {
            if (e.code === 'Space') pointer.spacePressed = false;
        });

        minimapCanvas.addEventListener('mousedown', e => {
            const rect = minimapCanvas.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * GRID_W;
            const my = ((e.clientY - rect.top) / rect.height) * GRID_H;
            followTarget = null;
            cam.x = mx * TILE_SIZE;
            cam.y = my * TILE_SIZE;
        });

        function handleResize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', handleResize);

        let lastFrameTime = performance.now();
        let frameCounter = 0;

        let frameStamp=0, tickAccumulator=0, uiStamp=0;
        function gameLoop(now) {
            const dt=frameStamp ? Math.min(.1,(now-frameStamp)/1000) : 0; frameStamp=now;
            frameCounter++;
            if(now-lastFrameTime>=500){
                document.getElementById('fpsCounter').textContent=Math.round(frameCounter*1000/(now-lastFrameTime))+' FPS';
                frameCounter=0; lastFrameTime=now;
                refreshExpansionUI();
            }
            if(!document.hidden&&!document.querySelector('dialog[open]')){
                tickAccumulator+=dt*simSpeed;
                let count=0;while(tickAccumulator>=1/30&&count<18){stepSimulation();tickAccumulator-=1/30;count++;}
            }else tickAccumulator=0;
            if(followTarget){const target=followTarget.kind==='unit'?units.find(u=>u.id===followTarget.id):villages.find(v=>v.id===followTarget.id);if(target){cam.x+=(target.x*TILE_SIZE-cam.x)*.16;cam.y+=(target.y*TILE_SIZE-cam.y)*.16;}else followTarget=null;}
            renderScene();requestAnimationFrame(gameLoop);
        }

/* KREABOX HD: integrated village simulation, persistence and KARIM expansion. */
const MAX_UNITS=1400, SIM_HZ=30, SAVE_KEY='kreaworld-v1', MANUAL_KEY=SAVE_KEY+'-manual';
let worldSeed='KREAWORLD', randomState=1, nextUnitId=0, currentPreset='winter_kingdom';
let karimRef=null;
let villages=[], nextVillageId=0, fallingObjects=[], selectedVillage=null, followTarget=null;
let progress={}, unlocked=new Set(), toastQueue=[], toastActive=false, chronicleHistory=[];
let foundingKingdom=null;
let generationInProgress=false, loadingWorld=false, borderDirty=true, lastBuildingCount=-1;
let karimState={nextArrival:750,peaceTicks:0,gift:false,visits:0,revenge:null};
const villageOwner=new Int16Array(GRID_W*GRID_H).fill(-1);
const borderCanvas=document.createElement('canvas');borderCanvas.width=GRID_W*TILE_SIZE;borderCanvas.height=GRID_H*TILE_SIZE;
const borderCtx=borderCanvas.getContext('2d');
function seedNumber(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function worldRandom(){let t=randomState+=0x6D2B79F5;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);randomState>>>=0;return((t^(t>>>14))>>>0)/4294967296;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function bump(key,amount=1){progress[key]=(progress[key]||0)+amount;}
function walkable(x,y){if(!Number.isFinite(x)||!Number.isFinite(y)||x<2||y<2||x>=GRID_W-2||y>=GRID_H-2)return false;const t=terrain[Math.floor(y)*GRID_W+Math.floor(x)];return t!==T_DEEP_WATER&&t!==T_SHALLOW_WATER&&t!==T_LAVA;}
function nearestVillage(x,y,kId=null,max=Infinity){let found=null;for(const v of villages){if(!v.alive||(kId!==null&&v.kingdomId!==kId))continue;let d=Math.hypot(v.x-x,v.y-y);if(d<max){found=v;max=d;}}return found;}
function villageBuildings(v){return buildings.filter(b=>b.villageId===v.id&&!b.ruined);}
function villagePeople(v){return units.filter(u=>u.villageId===v.id&&u.hp>0&&u.category==='civ');}
function getKarim(){return karimRef;}
function visibleTiles(){return{x0:Math.max(0,Math.floor((cam.x-canvas.width/2/cam.zoom)/TILE_SIZE)-4),y0:Math.max(0,Math.floor((cam.y-canvas.height/2/cam.zoom)/TILE_SIZE)-5),x1:Math.min(GRID_W,Math.ceil((cam.x+canvas.width/2/cam.zoom)/TILE_SIZE)+4),y1:Math.min(GRID_H,Math.ceil((cam.y+canvas.height/2/cam.zoom)/TILE_SIZE)+5)};}
function inView(x,y,v,pad=0){return x>=v.x0-pad&&x<=v.x1+pad&&y>=v.y0-pad&&y<=v.y1+pad;}
class SpatialGrid{
 constructor(size=8){this.size=size;this.cols=Math.ceil(GRID_W/size);this.rows=Math.ceil(GRID_H/size);this.cells=Array.from({length:this.cols*this.rows},()=>[]);this.checks=0;}
 rebuild(){for(const c of this.cells)c.length=0;this.checks=0;for(const u of units)if(u.hp>0){const x=Math.max(0,Math.min(this.cols-1,Math.floor(u.x/this.size))),y=Math.max(0,Math.min(this.rows-1,Math.floor(u.y/this.size)));this.cells[y*this.cols+x].push(u);}}
 *query(x,y,r){const x0=Math.max(0,Math.floor((x-r-this.size)/this.size)),x1=Math.min(this.cols-1,Math.floor((x+r+this.size)/this.size)),y0=Math.max(0,Math.floor((y-r-this.size)/this.size)),y1=Math.min(this.rows-1,Math.floor((y+r+this.size)/this.size));for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)for(const u of this.cells[yy*this.cols+xx]){this.checks++;if(u.hp>0&&(u.x-x)**2+(u.y-y)**2<=r*r)yield u;}}
}
const spatial=new SpatialGrid();
UNIT_ARCHETYPES.karim={name:'KARIM',category:'divine',hp:1000000,dmg:9999,speed:.025,weapon:'Jugement divin',matrix:[
'......GGGGG......','.....GYGYGYG.....','......GGGGG......','.......EEE.......','......ETTTE......','......ETTTE......','.......TTT.......','.....GWWWWWG.....','....GWWGGGWWG....','...GWWWGWGWWWG...','..GWWWWGWGWWWWG..','..G.WWWGWGWWW.G..','....WWWGWGWWW....','....WWWWWWWWW....','...WWWWGGGWWWW...','..WWWWGGGGGWWWW..','..GGGGGGGGGGGGG..','.....BB...BB.....'],palette:{G:'#e8b92e',Y:'#fff2a4',E:'#332631',T:'#c89564',W:'#fcf3d7',B:'#ad782f'}};
TRAITS_CATALOG.push({id:'karim_grace',name:'Grâce de KARIM',icon:'✦',bg:'#382b0b',border:'#f8cc16',desc:'Bénédiction durable après une visite paisible : +100 PV, +20 dégâts.',hpBonus:100,dmgBonus:20});
TOOL_CATEGORIES.civs.splice(1,0,{id:'inspect_village',name:'Inspecter Village',icon:'🏰',desc:'Territoire, habitants, défenses, ressources et suivi caméra.'},{id:'build_tower',name:'Tour d’archers',icon:'🏹',desc:'Ajoute une tour défensive au village proche. Elle tire sur ses ennemis.'},{id:'build_temple',name:'Temple',icon:'⛩️',desc:'Ajoute un temple qui soigne et purifie ses habitants proches.'},{id:'build_village',name:'Fonder Village',icon:'🏘️',desc:'Crée une colonie du royaume le plus proche, sur une terre libre.'});
TOOL_CATEGORIES.creatures.unshift({id:'find_karim',name:'KARIM',icon:'✦',desc:'Dieu unique et immortel. Apparaît spontanément. Localiser sa présence.'});
TOOL_CATEGORIES.civs.push({id:'div_provoke',name:'Défier KARIM',icon:'⚠️',desc:'Un habitant du village visé attaque KARIM. En cas de coup porté, 75 % de son village sera détruit.'});
const baseLog=logChronicle;
logChronicle=function(msg,color='text-slate-300',year=worldYear){const now=worldYear;worldYear=Number.isFinite(year)?year:now;try{baseLog(msg,color);chronicleHistory.unshift({msg,color,year:worldYear});chronicleHistory=chronicleHistory.slice(0,25);}finally{worldYear=now;}};
const baseCreateKingdom=createKingdom;
createKingdom=function(race,x,y,founder){const before=buildings.length,k=baseCreateKingdom(race,x,y,founder),v={id:nextVillageId++,name:k.name.replace('Royaume de ',''),x:Math.floor(x),y:Math.floor(y),kingdomId:k.id,alive:true,capture:0,captor:-1,graceUntil:0};villages.push(v);founder.villageId=v.id;for(let j=before;j<buildings.length;j++)buildings[j].villageId=v.id;borderDirty=true;return k;};
const baseSpawn=spawnUnit;
spawnUnit=function(x,y,type){if(type==='karim'){const existing=getKarim();if(existing)return existing;}if(units.length>=MAX_UNITS&&type!=='karim')return null;const savedCenters=foundingKingdom?kingdoms.map(k=>[k,k.centerX,k.centerY]):null;if(foundingKingdom){for(const k of kingdoms)if(k!==foundingKingdom&&k.race===type){k.centerX=-10000;k.centerY=-10000;}foundingKingdom.centerX=x;foundingKingdom.centerY=y;}let u;try{u=baseSpawn(x,y,type);}finally{if(savedCenters)for(const [k,cx,cy] of savedCenters){k.centerX=cx;k.centerY=cy;}}if(!u)return null;if(type==='karim'){karimRef=u;makeKarimImmortal(u);u.name='KARIM';u.traits.add('immortal');u.traits.add('blessed');u.age=0;u.task='Présence divine';u.isKing=false;u.kingdomId=-1;return u;}if(u.category==='civ'){const v=nearestVillage(x,y,u.kingdomId);if(v)u.villageId=v.id;u.role=(nextUnitId%3===0&&!u.isKing)?'soldier':'worker';if(!generationInProgress&&!loadingWorld)bump('spawned');}return u;};
function makeKarimImmortal(u){Object.defineProperty(u,'hp',{enumerable:true,configurable:true,get(){return 1000000;},set(_){}});u.maxHp=1000000;}
const baseAddTrait=addTraitToUnit,baseRemoveTrait=removeTraitFromUnit;
addTraitToUnit=function(u,id){if(u.type==='karim'&&['plague','madness','pyro'].includes(id))return;baseAddTrait(u,id);};
removeTraitFromUnit=function(u,id){if(u.type==='karim'&&['immortal','blessed'].includes(id))return;baseRemoveTrait(u,id);};
const baseDeath=handleUnitDeath;
handleUnitDeath=function(u,i){if(u.type==='karim')return;baseDeath(u,i);};
function assignVillages(){for(const b of buildings)if(b.villageId===undefined){const v=nearestVillage(b.x,b.y,b.kingdomId);if(v)b.villageId=v.id;}for(const u of units)if(u.category==='civ'&&u.villageId===undefined){const v=nearestVillage(u.x,u.y,u.kingdomId);if(v)u.villageId=v.id;}if(buildings.length!==lastBuildingCount){lastBuildingCount=buildings.length;borderDirty=true;}}
claimTerritory=function(cx,cy,r,id){for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(GRID_H-1,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(GRID_W-1,cx+r);x++){const i=y*GRID_W+x;if(walkable(x,y)&&Math.hypot(x-cx,y-cy)<=r&&(ownerKingdom[i]<0||ownerKingdom[i]===id))ownerKingdom[i]=id;}borderDirty=true;};
function rebuildTerritories(){ownerKingdom.fill(-1);villageOwner.fill(-1);const distances=new Float32Array(GRID_W*GRID_H).fill(Infinity);for(const v of villages){if(!v.alive||!kingdoms[v.kingdomId]?.alive)continue;const bs=villageBuildings(v),radius=Math.min(19,10+Math.sqrt(bs.length)*1.4);for(let y=Math.max(0,Math.floor(v.y-radius));y<Math.min(GRID_H,v.y+radius);y++)for(let x=Math.max(0,Math.floor(v.x-radius));x<Math.min(GRID_W,v.x+radius);x++){const i=y*GRID_W+x,d=Math.hypot(x-v.x,y-v.y);if(d<radius&&d<distances[i]&&walkable(x,y)){distances[i]=d;ownerKingdom[i]=v.kingdomId;villageOwner[i]=v.id;}}}
 borderCtx.clearRect(0,0,borderCanvas.width,borderCanvas.height);for(let y=0;y<GRID_H;y++)for(let x=0;x<GRID_W;x++){const i=y*GRID_W+x,id=ownerKingdom[i];if(id<0)continue;const c=kingdoms[id].color,px=x*TILE_SIZE,py=y*TILE_SIZE;borderCtx.fillStyle=c+'13';borderCtx.fillRect(px,py,TILE_SIZE,TILE_SIZE);borderCtx.fillStyle=c;const n=[x===0?-1:ownerKingdom[i-1],x===GRID_W-1?-1:ownerKingdom[i+1],y===0?-1:ownerKingdom[i-GRID_W],y===GRID_H-1?-1:ownerKingdom[i+GRID_W]];if(n[0]!==id)borderCtx.fillRect(px,py,1.6,TILE_SIZE);if(n[1]!==id)borderCtx.fillRect(px+TILE_SIZE-1.6,py,1.6,TILE_SIZE);if(n[2]!==id)borderCtx.fillRect(px,py,TILE_SIZE,1.6);if(n[3]!==id)borderCtx.fillRect(px,py+TILE_SIZE-1.6,TILE_SIZE,1.6);}borderDirty=false;}
function drawTerritoryBorders(){if(borderDirty)rebuildTerritories();if(showTerritories)ctx.drawImage(borderCanvas,0,0);}
function buildStrategic(type,x,y,v=null,free=true){v??=nearestVillage(x,y,null,22);x=Math.round(x);y=Math.round(y);if(!v||!walkable(x,y)||buildings.some(b=>!b.ruined&&Math.hypot(b.x-x,b.y-y)<2.2))return null;const k=kingdoms[v.kingdomId];if(!free&&(k.wood<25||k.stone<20||(type==='temple'&&k.gold<8)))return null;if(!free){k.wood-=25;k.stone-=20;if(type==='temple')k.gold-=8;}const hp=type==='tower'?400:320,b={x,y,type,kingdomId:k.id,villageId:v.id,hp,maxHp:hp,ruined:false,cooldown:0};buildings.push(b);props[y*GRID_W+x]=PROP_NONE;buildRoadBetween(v.x,v.y,x,y);borderDirty=true;renderFullBuffer();return b;}
function strategicSpot(v,type,free=true){for(let j=0;j<40;j++){const a=worldRandom()*Math.PI*2,r=5+worldRandom()*6,b=buildStrategic(type,v.x+Math.cos(a)*r,v.y+Math.sin(a)*r,v,free);if(b)return b;}return null;}
function foundVillage(x,y,k=null){x=Math.round(x);y=Math.round(y);if(!walkable(x,y)||nearestVillage(x,y,null,19))return null;k??=kingdoms[nearestVillage(x,y)?.kingdomId];if(!k?.alive)return null;const v={id:nextVillageId++,name:generateName(k.race),x,y,kingdomId:k.id,alive:true,capture:0,captor:-1,graceUntil:0};villages.push(v);buildings.push({x,y,type:'hall',kingdomId:k.id,villageId:v.id,hp:420,maxHp:420,ruined:false});buildRoadBetween(k.centerX,k.centerY,x,y);foundingKingdom=k;for(let j=0;j<3;j++){const u=spawnUnit(x+(j-1),y+2,k.race);if(u){u.kingdomId=k.id;u.villageId=v.id;}}foundingKingdom=null;strategicSpot(v,'tower');borderDirty=true;renderFullBuffer();logChronicle('🏘️ '+v.name+' devient une nouvelle colonie de '+k.name+'.','text-amber-300');return v;}
function areHostile(a,b){if(a===b||a?.hp<=0||b?.hp<=0)return false;if(b.type==='karim')return !!a.provokeKarim||a.traits?.has('madness');if(a.kingdomId>=0&&b.kingdomId>=0)return a.kingdomId!==b.kingdomId&&(kingdoms[a.kingdomId]?.atWarWith.has(b.kingdomId)||b.traits?.has('madness'));return ['monster','undead','predator'].includes(b.category)||b.traits?.has('madness');}
function militaryAI(u){if(u.category!=='civ'||u.kingdomId<0)return false;const k=kingdoms[u.kingdomId];if(!k?.alive||!k.atWarWith.size||u.role!=='soldier')return false;let target=null,dist=Infinity;for(const v of villages)if(v.alive&&k.atWarWith.has(v.kingdomId)){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<dist){dist=d;target=v;}}if(!target)return false;u.task='Siège de '+target.name;const defense=buildings.filter(b=>b.villageId===target.id&&!b.ruined&&['tower','hall'].includes(b.type)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];const dest=defense||target;const d=Math.hypot(dest.x-u.x,dest.y-u.y);if(d>1.8)moveTowards(u,dest.x,dest.y);else if(defense&&u.cooldown<=0){u.cooldown=28;defense.hp-=u.dmg*(hasKarimAura(u)?1.5:1);spawnParticle(dest.x,dest.y,0,-.1,'#f8cc16',12,2);if(defense.hp<=0){if(defense.type==='hall'){defense.hp=1;target.capture=Math.max(target.capture,30);}else{defense.ruined=true;defense.type='ruin';}}}return true;}
function updateDefenses(){for(const b of buildings){if(b.ruined||!['tower','temple'].includes(b.type))continue;b.cooldown=Math.max(0,(b.cooldown||0)-1);if(b.cooldown)continue;if(b.type==='tower'){const attacker={x:b.x,y:b.y,kingdomId:b.kingdomId,category:'civ',dmg:24,traits:new Set(),kills:0,level:1,tower:true,villageId:b.villageId};let target=null,distance=12;for(const u of spatial.query(b.x,b.y,12))if(areHostile(attacker,u)&&u.type!=='karim'){const d=Math.hypot(u.x-b.x,u.y-b.y);if(d<distance){distance=d;target=u;}}if(target){projectiles.push({x:b.x,y:b.y-1,target,speed:.5,dmg:24,attacker,color:'#e9cf8e',kind:'arrow'});b.cooldown=38;bump('arrows');}}
 else{let healed=0;for(const u of spatial.query(b.x,b.y,8))if(u.kingdomId===b.kingdomId&&u.hp>0){const before=u.hp;u.hp=Math.min(u.maxHp,u.hp+14);if(u.traits.has('plague')){u.traits.delete('plague');healed++;}if(u.hp>before)healed++;}if(healed){bump('healed',healed);spawnShockwave(b.x,b.y,2,'#83e4c7');}b.cooldown=90;}}}
function captureVillage(v,newId){const oldId=v.kingdomId;if(oldId===newId||!kingdoms[newId]?.alive)return;v.kingdomId=newId;v.capture=0;v.captor=-1;for(const b of buildings)if(b.villageId===v.id){b.kingdomId=newId;if(b.type==='hall'){b.ruined=false;b.hp=b.maxHp;}}for(const u of units)if(u.villageId===v.id&&u.category==='civ'){u.kingdomId=newId;u.isKing=false;u.provokeKarim=false;}if(!villages.some(other=>other.alive&&other.kingdomId===oldId)){kingdoms[oldId].alive=false;for(const u of units)if(u.kingdomId===oldId){u.kingdomId=newId;u.isKing=false;}for(const k of kingdoms)k.atWarWith.delete(oldId);kingdoms[oldId].atWarWith.clear();}repairKings();borderDirty=true;bump('conquests');logChronicle('⚔️ '+v.name+' est conquise par '+kingdoms[newId].name+' !','text-rose-400');notifyGold('VILLE CONQUISE',v.name+' change de royaume.');}
function repairKings(){for(const k of kingdoms){if(!k.alive)continue;const current=units.find(u=>u.hp>0&&u.kingdomId===k.id&&u.isKing)||units.find(u=>u.hp>0&&u.kingdomId===k.id);if(current){current.isKing=true;k.king=current;}else{k.king=null;}}}
function updateVillages(){assignVillages();for(const v of villages){if(!v.alive)continue;const forces=new Map();for(const u of spatial.query(v.x,v.y,7))if(u.category==='civ'&&u.kingdomId>=0&&(u.role==='soldier'||u.kingdomId===v.kingdomId))forces.set(u.kingdomId,(forces.get(u.kingdomId)||0)+1);const defenders=forces.get(v.kingdomId)||0;let invader=-1,best=0;for(const [id,n] of forces)if(id!==v.kingdomId&&kingdoms[id]?.atWarWith.has(v.kingdomId)&&n>best){invader=id;best=n;}const towers=buildings.filter(b=>b.villageId===v.id&&!b.ruined&&b.type==='tower').length;if(invader>=0&&best>defenders+towers){if(v.captor!==invader){v.captor=invader;v.capture=0;}v.capture=Math.min(100,v.capture+Math.min(6,(best-defenders-towers)*1.25));if(v.capture>=100)captureVillage(v,invader);}else{v.capture=Math.max(0,v.capture-2);if(!v.capture)v.captor=-1;}
 if(tickCount%600===0&&worldLaws.expansion){if(!villageBuildings(v).some(b=>b.type==='tower'))strategicSpot(v,'tower',false);else if(!villageBuildings(v).some(b=>b.type==='temple'))strategicSpot(v,'temple',false);}
 }
 if(tickCount%1800===0&&worldLaws.expansion){for(const k of kingdoms.filter(k=>k.alive)){const owned=villages.filter(v=>v.alive&&v.kingdomId===k.id);if(owned.length>=4||units.filter(u=>u.kingdomId===k.id).length<28||k.wood<100||k.stone<60)continue;const v=owned[0];if(!v)continue;for(let j=0;j<30;j++){const a=worldRandom()*6.28,r=22+worldRandom()*9;const fresh=foundVillage(v.x+Math.cos(a)*r,v.y+Math.sin(a)*r,k);if(fresh){k.wood-=100;k.stone-=60;break;}}}}
}
const baseAI=updateUnitAI;
updateUnitAI=function(u){if(u.type==='karim'){updateKarimMotion(u);return;}if(u.provokeKarim){const god=getKarim();if(god){u.task='Provoque KARIM';if(Math.hypot(u.x-god.x,u.y-god.y)<1.8){performHit(u,god);u.provokeKarim=false;}else moveTowards(u,god.x,god.y);return;}u.provokeKarim=false;}
 const k=kingdoms[u.kingdomId],boost=hasKarimAura(u),prior=k?[k.wood,k.stone,k.gold,k.food]:null;baseAI(u);if(k&&boost){['wood','stone','gold','food'].forEach((key,i)=>{const gain=k[key]-prior[i];if(gain>0)k[key]+=gain*(karimState.gift?2:1);});}if(boost&&tickCount%30===0){u.hp=Math.min(u.maxHp,u.hp+12);u.hunger=100;u.traits.delete('plague');}}
const baseMove=moveTowards;
moveTowards=function(u,x,y){const s=u.speed;if(hasKarimAura(u))u.speed*=1.25;baseMove(u,x,y);u.speed=s;};
const baseHit=performHit;
performHit=function(attacker,defender){if(!attacker||!defender||defender.hp<=0)return;if(defender.type==='karim'){provokeKarim(attacker);return;}const original=attacker.dmg;attacker.dmg=original*(hasKarimAura(attacker)?1.5:1)*(hasKarimAura(defender)?.6:1);baseHit(attacker,defender);attacker.dmg=original;};
updateProjectiles=function(){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];if(!p.target||p.target.hp<=0){projectiles.splice(i,1);continue;}const dx=p.target.x-p.x,dy=p.target.y-p.y,d=Math.hypot(dx,dy);if(d<=Math.max(.65,p.speed)){performHit(p.attacker,p.target);projectiles.splice(i,1);}else{p.x+=dx/d*p.speed;p.y+=dy/d*p.speed;}}};
const FALLING_SPECS={pow_grenade:[3,true,false,false,false],pow_bomb:[6,true,true,false,false],pow_napalm:[7,true,false,true,false],pow_meteor:[9,true,true,true,false],pow_nuke:[15,true,true,true,true],pow_tsar:[26,true,true,true,true]};
function dropObject(type,x,y,delay=0){if(fallingObjects.length>=70)return;fallingObjects.push({type,x:Math.round(x),y:Math.round(y),age:-delay,duration:type==='pow_meteor'?36:28,startX:x+(type==='pow_meteor'?-16:2),height:type==='pow_meteor'?50:38});}
function updateFalling(){for(let i=fallingObjects.length-1;i>=0;i--){const f=fallingObjects[i];f.age++;if(f.age<f.duration)continue;const spec=FALLING_SPECS[f.type]||FALLING_SPECS.pow_bomb;triggerExplosion(f.x,f.y,...spec);sfx.play(spec[4]?'nuke':'explosion');if(f.type==='pow_meteor')bump('meteors');else bump('bombs');if(spec[4])triggerScreenFlash(.55);fallingObjects.splice(i,1);borderDirty=true;}}
function hasKarimAura(u){const god=getKarim();return !!god&&!karimState.revenge&&u.type!=='karim'&&u.hp>0&&Math.hypot(u.x-god.x,u.y-god.y)<=11;}
function arriveKarim(){if(getKarim())return getKarim();const lands=[];for(let i=0;i<terrain.length;i++)if(walkable(i%GRID_W,Math.floor(i/GRID_W)))lands.push(i);if(!lands.length){karimState.nextArrival=tickCount+300;return null;}let i=lands[Math.floor(worldRandom()*lands.length)];const v=villages.filter(v=>v.alive);if(v.length&&worldRandom()<.8){const chosen=v[Math.floor(worldRandom()*v.length)];for(let j=0;j<40;j++){const x=Math.floor(chosen.x+(worldRandom()-.5)*12),y=Math.floor(chosen.y+(worldRandom()-.5)*12);if(walkable(x,y)){i=y*GRID_W+x;break;}}}const u=spawnUnit(i%GRID_W+.5,Math.floor(i/GRID_W)+.5,'karim');karimState.peaceTicks=0;karimState.gift=false;karimState.visits++;karimState.revenge=null;bump('karimSeen');spawnShockwave(u.x,u.y,14,'#f8cc16');notifyGold('KARIM EST PARMI VOUS','Sa présence protège et enrichit les êtres proches.');logChronicle('✦ KARIM apparaît. Que personne ne trouble sa paix.','text-amber-300');return u;}
function updateKarimMotion(u){if(karimState.revenge){u.task='Jugement divin';return;}if(tickCount%180===0){u.targetX=Math.max(2,Math.min(GRID_W-3,u.x+(worldRandom()-.5)*5));u.targetY=Math.max(2,Math.min(GRID_H-3,u.y+(worldRandom()-.5)*5));}if(walkable(u.targetX,u.targetY))baseMove(u,u.targetX,u.targetY);u.task=karimState.gift?'Âge d’or autour de lui':'Bénit les êtres proches';}
function grantGreatBlessing(){const god=getKarim();if(!god)return;karimState.gift=true;bump('greatGrace');let touched=0;for(const u of units)if(hasKarimAura(u)){addTraitToUnit(u,'karim_grace');u.hp=u.maxHp;u.traits.delete('plague');touched++;}const near=villages.filter(v=>v.alive&&Math.hypot(v.x-god.x,v.y-god.y)<20);for(const v of near){v.graceUntil=tickCount+3600;const k=kingdoms[v.kingdomId];k.wood+=300;k.stone+=200;k.gold+=100;k.food+=600;for(const b of villageBuildings(v))b.hp=b.maxHp;for(const u of villagePeople(v)){addTraitToUnit(u,'karim_grace');u.hp=u.maxHp;}}notifyGold('LA GRANDE BÉNÉDICTION','Récoltes ×3 près de KARIM, +100 PV et +20 dégâts pour les bénis.');logChronicle('✦ KARIM accorde la Grande Bénédiction à '+near.length+' village(s) et '+touched+' êtres proches.','text-amber-300');}
function provokeKarim(attacker){const god=getKarim();if(!god||karimState.revenge)return;const v=villages.find(v=>v.id===attacker.villageId&&v.alive)||nearestVillage(attacker.x,attacker.y,attacker.kingdomId>=0?attacker.kingdomId:-2);karimState.revenge={villageId:v?.id??-1,attackerId:attacker.id||null,at:tickCount+45,x:god.x,y:god.y};god.task='Jugement de '+(v?.name||'l’agresseur');notifyGold('LE JUGEMENT DE KARIM',v?v.name+' a osé le frapper. La sentence tombe.':'L’agresseur a brisé la paix divine.');logChronicle('⚡ '+(attacker.name||'Un agresseur')+' provoque KARIM.','text-rose-400');}
function executeKarimJudgment(){const judgment=karimState.revenge,god=getKarim();if(!judgment||!god)return;const v=villages.find(v=>v.id===judgment.villageId);if(v){const bs=villageBuildings(v).sort((a,b)=>(a.type==='hall'?-1:0)-(b.type==='hall'?-1:0));const count=Math.ceil(bs.length*.75);for(const b of bs.slice(0,count)){b.ruined=true;b.type='ruin';b.hp=0;fireTimer[b.y*GRID_W+b.x]=0;props[b.y*GRID_W+b.x]=PROP_NONE;spawnShockwave(b.x,b.y,3,'#f8cc16');lightningBolts.push({segments:[{x1:b.x-2,y1:b.y-25,x2:b.x+1,y2:b.y-12,main:true},{x1:b.x+1,y1:b.y-12,x2:b.x,y2:b.y,main:true}],tx:b.x,ty:b.y,life:18});}for(const u of villagePeople(v)){if(worldRandom()<.5)u.hp=0;else u.hp=Math.max(1,u.hp*.3);}const k=kingdoms[v.kingdomId];k.wood=Math.floor(k.wood*.25);k.stone=Math.floor(k.stone*.25);k.gold=Math.floor(k.gold*.25);k.food=Math.floor(k.food*.25);v.graceUntil=0;logChronicle('⚡ KARIM détruit '+count+' bâtiments de '+v.name+' puis disparaît.','text-rose-400');notifyGold('LE SILENCE APRÈS LA FOUDRE',v.name+' a perdu '+count+' bâtiments. KARIM est reparti.');}else{const a=units.find(u=>u.id===judgment.attackerId);if(a)a.hp=0;logChronicle('⚡ KARIM frappe son agresseur puis disparaît.','text-rose-400');}
 const attacker=units.find(u=>u.id===judgment.attackerId);if(attacker&&attacker.type!=='karim')attacker.hp=0;spawnShockwave(god.x,god.y,18,'#fff2a4');units=units.filter(u=>u.type!=='karim');karimRef=null;if(selectedUnit?.type==='karim')closeInspector();if(followTarget?.id===god.id)followTarget=null;karimState.nextArrival=tickCount+3600+Math.floor(worldRandom()*3600);karimState.revenge=null;karimState.peaceTicks=0;karimState.gift=false;projectiles=projectiles.filter(p=>p.target?.type!=='karim');sfx.play('lightning');triggerScreenFlash(.45);borderDirty=true;}
function updateKarim(){const god=getKarim();if(!god){if(tickCount>=karimState.nextArrival)arriveKarim();return;}if(karimState.revenge){if(tickCount>=karimState.revenge.at)executeKarimJudgment();return;}karimState.peaceTicks++;if(!karimState.gift&&karimState.peaceTicks>=1800)grantGreatBlessing();if(karimState.gift&&tickCount%120===0){for(const u of spatial.query(god.x,god.y,11)){if(u.type!=='karim'){addTraitToUnit(u,'karim_grace');u.hp=u.maxHp;}}}}
function challengeVillage(id){const v=villages.find(v=>v.id===id),god=getKarim();if(!god){notify('KARIM n’est pas présent pour le moment.');return;}const u=v&&villagePeople(v).find(u=>!u.isKing);if(!u){notify('Ce village n’a aucun habitant disponible pour le défier.');return;}u.provokeKarim=true;u.role='soldier';notify(u.name+' part provoquer KARIM. Un coup porté déclenchera sa vengeance.');logChronicle('⚠️ '+v.name+' envoie '+u.name+' défier KARIM.','text-rose-400');}
const baseApply=applyToolAt;
applyToolAt=function(x,y,first){if(x<0||x>=GRID_W||y<0||y>=GRID_H)return;if(activeTool==='find_karim'){if(first)locateKarim();return;}if(activeTool==='inspect'||activeTool==='inspect_village'){if(!first)return;spatial.rebuild();if(activeTool==='inspect'){let best=null,d=2.2;for(const u of spatial.query(x,y,2.2)){const n=Math.hypot(u.x-x,u.y-y);if(n<d){d=n;best=u;}}if(best){selectedVillage=null;document.getElementById('villagePanel').hidden=true;selectedUnit=best;updateInspectorUI();return;}}const b=buildings.filter(b=>Math.hypot(b.x-x,b.y-y)<3).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];const v=b?villages.find(v=>v.id===b.villageId):villages.find(v=>v.id===villageOwner[y*GRID_W+x]);if(v)inspectVillage(v.id);else notify('Aucun village ici. Cliquez sur un bâtiment ou un territoire.');return;}
 if(activeTool.startsWith('build_')){if(!first)return;let result;if(activeTool==='build_village')result=foundVillage(x,y);else result=buildStrategic(activeTool.slice(6),x,y);notify(result?'Construction ajoutée.':'Choisissez un emplacement libre sur terre, près d’un village. Une colonie doit être à plus de 19 cases des autres.');return;}
 if(activeTool==='div_provoke'){if(first){const v=nearestVillage(x,y,null,20);if(v)challengeVillage(v.id);else notify('Choisissez le village qui défiera KARIM.');}return;}
 if(FALLING_SPECS[activeTool]){if(first){dropObject(activeTool,x,y);notify(simSpeed===0?'Objet en attente dans le ciel. Reprenez le temps pour le voir tomber.':'Impact imminent.');}return;}
 if(activeTool==='pow_barrage'){if(first)for(let j=0;j<14;j++)dropObject('pow_bomb',Math.max(2,Math.min(GRID_W-3,x+Math.floor(worldRandom()*18-9))),Math.max(2,Math.min(GRID_H-3,y+Math.floor(worldRandom()*18-9))),j*4);return;}
 baseApply(x,y,first);if(activeTool.startsWith('t_')||activeTool.startsWith('shovel_')){bump('terrain',Math.max(1,brushRadius*2+1));borderDirty=true;}if(activeTool==='prop_oak'||activeTool==='prop_pine_snow')bump('trees',Math.max(1,brushRadius*2+1));if(activeTool==='div_war'&&first)bump('war');if(activeTool==='div_peace'&&first)bump('peace');if(selectedUnit){selectedVillage=null;document.getElementById('villagePanel').hidden=true;}};
const baseGenerate=generateWorld;
generateWorld=function(preset='winter_kingdom',seed=worldSeed){if(!generationInProgress&&!loadingWorld&&units.length)saveWorldState(true,'previous');worldSeed=String(seed).trim().slice(0,64)||'KREABOX';currentPreset=preset;randomState=seedNumber(worldSeed)||1;nextUnitId=0;karimRef=null;villages=[];nextVillageId=0;selectedVillage=null;followTarget=null;fallingObjects=[];progress={};unlocked=new Set();toastQueue=[];chronicleHistory=[];tickCount=0;worldYear=1;worldMonth=1;totalDeaths=0;tickAccumulator=0;document.getElementById('chronicleList').innerHTML='';generationInProgress=true;baseGenerate(preset);generationInProgress=false;for(const v of villages){strategicSpot(v,'tower');strategicSpot(v,'temple');}assignVillages();karimState={nextArrival:600+Math.floor(worldRandom()*600),peaceTicks:0,gift:false,visits:0,revenge:null};borderDirty=true;showTerritories=true;document.getElementById('villagePanel').hidden=true;document.getElementById('btnTerritory').classList.remove('opacity-40');spatial.rebuild();rebuildTerritories();refreshExpansionUI();};
const baseStep=stepSimulation;
stepSimulation=function(){spatial.rebuild();baseStep();updateFalling();updateKarim();updateDefenses();if(tickCount%15===0)updateVillages();if(tickCount%60===0){checkQuests();if(worldLaws.natureGrowth)for(let j=0;j<45;j++){const i=Math.floor(worldRandom()*terrain.length);if(!props[i]&&!fireTimer[i]&&(terrain[i]===T_FOREST||terrain[i]===T_GRASS||terrain[i]===T_SNOW)&&!buildings.some(b=>!b.ruined&&Math.hypot(b.x-i%GRID_W,b.y-Math.floor(i/GRID_W))<2))props[i]=terrain[i]===T_SNOW?PROP_PINE_SNOW:PROP_OAK_TREE;}}};

function drawSpecialBuilding(b,x,y,k,snow){if(b.ruined||!['tower','temple'].includes(b.type))return false;const roof=snow?'#dee8ec':(k?.color||'#6aa8d9'),key='hd_'+b.type+'_'+roof;const matrix=b.type==='tower'?[
'..GG...GG...GG..','..SSSSSSSSSSSS..','..SYYSSSSYYSSS..','...SSSSSSSSSS...','...SWSSSSSSSS...','...SWSSDDSSSS...','...SSSSDDSSSS...','...SSSSSSSSSS...','...SSSSSSSSSS...','...SWSSDDSSSS...','...SWSSDDSSSS...','...SSSSSSSSSS...','...SSSSSSSSSS...','...SSSSBBSSSS...','...SSSSBBSSSS...','..SSSSSBBSSSSS..','..LLLLLLLLLLLL..']:['.........G.........','........GGG........','.......RRRRR.......','......RRRRRRR......','....RRRRRRRRRRR....','..DDDDDDDDDDDDDDD..','...WGWGWWWWWGWGW...','...WGWGWYYYGWGWG...','...WGWGWYYYGWGWG...','...WGWGWWWWWGWGW...','...WGWGWWBWWGWGW...','...WGWGWWBWWGWGW...','..SSSSSSBBBSSSSSS..','.LLLLLLLLLLLLLLLLL.'];const width=Math.max(...matrix.map(s=>s.length));const sp=createPixelSprite(key,matrix.map(s=>s.padEnd(width,'.')),{G:roof,S:'#99a4ad',L:'#626f7d',W:'#e4e4d1',D:'#614c3f',R:roof,Y:'#f6df86',B:'#3d332e'},1,true);ctx.fillStyle='#0005';ctx.fillRect(x-4,y+8,23,5);ctx.drawImage(sp,x-5,y-(b.type==='tower'?16:10),sp.width,sp.height);if(b.type==='temple'){ctx.fillStyle='#ffdb7c';ctx.fillRect(x+5,y-10,2,2);}if(b.hp<b.maxHp){ctx.fillStyle='#1b1b27';ctx.fillRect(x-3,y-20,18,2);ctx.fillStyle='#e6c36d';ctx.fillRect(x-3,y-20,18*Math.max(0,b.hp/b.maxHp),2);}return true;}
function drawKarimGroundAura(){const u=getKarim();if(!u)return;const x=u.x*TILE_SIZE,y=u.y*TILE_SIZE,r=11*TILE_SIZE;ctx.save();const glow=ctx.createRadialGradient(x,y,5,x,y,r);glow.addColorStop(0,'#ffd76c28');glow.addColorStop(.7,'#e8bd2910');glow.addColorStop(1,'#f8cc1600');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.strokeStyle=karimState.revenge?'#ff745caa':'#f8cc1655';ctx.lineWidth=1.2/cam.zoom;ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#ffedb8aa';ctx.beginPath();ctx.ellipse(x,y+3,14+Math.sin(tickCount*.05)*2,6,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
function drawExpansionWorld(){for(const v of villages){if(!v.alive)continue;const k=kingdoms[v.kingdomId];if(!k?.alive)continue;const x=v.x*TILE_SIZE,y=v.y*TILE_SIZE-26;ctx.save();ctx.translate(x,y);ctx.scale(1/cam.zoom,1/cam.zoom);ctx.font='700 11px Montserrat, sans-serif';ctx.textAlign='center';const label=(k.atWarWith.size?'⚔ ':'')+v.name,width=Math.max(78,ctx.measureText(label).width+25);ctx.fillStyle='#0c1219dd';ctx.fillRect(-width/2,-16,width,23);ctx.fillStyle=k.color;ctx.fillRect(-width/2,-16,3,23);ctx.fillStyle='#f3eee1';ctx.fillText(label,2,-1);if(v.capture>0){ctx.fillStyle='#452a29';ctx.fillRect(-width/2,8,width,4);ctx.fillStyle='#f18569';ctx.fillRect(-width/2,8,width*v.capture/100,4);}if(v.graceUntil>tickCount){ctx.fillStyle='#f8cc16';ctx.fillText('✦',width/2+9,0);}ctx.restore();}
 for(const f of fallingObjects){if(f.age<0)continue;const p=Math.min(1,f.age/f.duration),fall=p*p,gx=f.x*TILE_SIZE,gy=f.y*TILE_SIZE,sx=(f.startX+(f.x-f.startX)*p)*TILE_SIZE,sy=gy-f.height*TILE_SIZE*(1-fall);ctx.fillStyle='rgba(0,0,0,'+(.15+p*.35)+')';ctx.beginPath();ctx.ellipse(gx,gy,4+12*p,2+5*p,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffb66188';ctx.lineWidth=1;ctx.beginPath();ctx.arc(gx,gy,6+4*p,0,Math.PI*2);ctx.stroke();if(f.type==='pow_meteor'){for(let j=5;j>0;j--){ctx.fillStyle=['#ffd67d','#f8ae50','#e4763b','#a84e3022','#a84e3011'][j-1];ctx.fillRect(sx-j*4,sy-j*6,8+j,8+j);}ctx.fillStyle='#93725a';ctx.fillRect(sx-5,sy-5,11,11);ctx.fillStyle='#ffd082';ctx.fillRect(sx-5,sy+2,9,4);ctx.fillStyle='#d8a46b';ctx.fillRect(sx-3,sy-3,4,4);}else{ctx.fillStyle=f.type==='pow_nuke'||f.type==='pow_tsar'?'#b5b364':'#768899';ctx.fillRect(sx-4,sy-8,8,14);ctx.fillRect(sx-7,sy-8,14,3);ctx.fillStyle='#2c3543';ctx.fillRect(sx-2,sy-3,4,4);ctx.fillStyle='#f8cc16';ctx.fillRect(sx-3,sy+5,6,2);}}
 const god=getKarim();if(god){const x=god.x*TILE_SIZE,y=god.y*TILE_SIZE;for(let j=0;j<7;j++){const a=tickCount*.02+j*.9;ctx.fillStyle=j%2?'#fff2b7':'#edbf3c';ctx.fillRect(x+Math.cos(a)*16,y-15+Math.sin(a)*9,1.6,1.6);}ctx.save();ctx.translate(x,y-43);ctx.scale(1/cam.zoom,1/cam.zoom);ctx.fillStyle='#281d0de8';ctx.fillRect(-39,-14,78,21);ctx.strokeStyle='#efc34e';ctx.lineWidth=1;ctx.strokeRect(-39,-14,78,21);ctx.fillStyle='#ffdc76';ctx.font='bold 11px Montserrat,sans-serif';ctx.textAlign='center';ctx.fillText('✦ KARIM ✦',0,0);ctx.restore();}}

const QUESTS=[
 ['shaper','La main du créateur','Façonner 25 cases.',25,()=>progress.terrain||0,'🌍'],
 ['forest','Une forêt renaît','Planter 20 arbres avec vos pouvoirs.',20,()=>progress.trees||0,'🌲'],
 ['people','Les premiers disciples','Faire apparaître 10 habitants.',10,()=>progress.spawned||0,'👥'],
 ['hundred','Un monde peuplé','Atteindre 100 habitants civilisés.',100,()=>units.filter(u=>u.category==='civ'&&u.hp>0).length,'🏘️'],
 ['villages','Trois foyers','Faire vivre 3 villages.',3,()=>villages.filter(v=>v.alive).length,'🏰'],
 ['builder','Les bâtisseurs','Atteindre 50 bâtiments intacts.',50,()=>buildings.filter(b=>!b.ruined).length,'🔨'],
 ['archer','La flèche du rempart','Faire tirer une tour sur un ennemi.',1,()=>progress.arrows||0,'🏹'],
 ['temple','Le sanctuaire veille','Faire soigner 10 fois par les temples.',10,()=>progress.healed||0,'⛩️'],
 ['war','Le fracas des royaumes','Déclarer une guerre avec le pouvoir divin.',1,()=>progress.war||0,'⚔️'],
 ['conquest','Une nouvelle bannière','Conquérir un village par un siège.',1,()=>progress.conquests||0,'🚩'],
 ['meteor','Un morceau du ciel','Faire tomber une météorite au sol.',1,()=>progress.meteors||0,'☄️'],
 ['bomb','L’impact','Faire exploser une bombe tombée du ciel.',1,()=>progress.bombs||0,'💣'],
 ['karim','La visite du dieu','Assister à l’apparition de KARIM.',1,()=>progress.karimSeen||0,'✦'],
 ['grace','L’âge d’or','Laisser KARIM en paix pendant 60 secondes de simulation.',1,()=>progress.greatGrace||0,'☀️']
];
function notify(message){const el=document.getElementById('hdToast');el.textContent=message;el.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('show'),4800);}
function notifyGold(title,body){toastQueue.push({title,body});pumpGold();}
function pumpGold(){if(toastActive||!toastQueue.length)return;toastActive=true;const q=toastQueue.shift(),el=document.getElementById('goldToast');el.querySelector('strong').textContent=q.title;el.querySelector('p').textContent=q.body;el.classList.add('show');setTimeout(()=>{el.classList.remove('show');toastActive=false;setTimeout(pumpGold,350);},4300);}
function checkQuests(){for(const q of QUESTS){if(!unlocked.has(q[0])&&q[4]()>=q[3]){unlocked.add(q[0]);notifyGold('SUCCÈS DÉBLOQUÉ · '+q[1],q[2]);logChronicle('🏆 '+q[1],'text-amber-300');}}document.getElementById('questCounter').textContent=unlocked.size+' / 14';if(document.getElementById('questDialog').open)renderQuests();}
function renderQuests(){document.getElementById('questList').innerHTML=QUESTS.map(q=>{const done=unlocked.has(q[0]),n=Math.min(q[3],q[4]());return `<article class="hd-quest ${done?'done':''}"><span class="hd-quest-icon">${q[5]}</span><div><strong>${q[1]}</strong><p>${q[2]}</p><div class="hd-progress"><i style="width:${done?100:n/q[3]*100}%"></i></div></div><span class="hd-quest-value">${done?'✓':Math.floor(n)+' / '+q[3]}</span></article>`;}).join('');document.getElementById('questTotal').textContent=unlocked.size+' succès sur 14';}
function openQuests(){renderQuests();document.getElementById('questDialog').showModal();}
function inspectVillage(id){selectedVillage=villages.find(v=>v.id===id)||null;if(!selectedVillage)return;selectedUnit=null;document.getElementById('inspectorPanel').classList.add('hidden');updateVillageInspector();}
function updateVillageInspector(){const el=document.getElementById('villagePanel'),v=selectedVillage;if(!v){el.hidden=true;return;}el.hidden=false;const k=kingdoms[v.kingdomId],bs=villageBuildings(v),people=villagePeople(v),towers=bs.filter(b=>b.type==='tower').length,temples=bs.filter(b=>b.type==='temple').length;el.innerHTML=`<div class="hd-panel-head"><span>INSPECTEUR · VILLAGE</span><button class="hd-button" onclick="closeVillage()" aria-label="Fermer l’inspecteur du village">✕</button></div><h2 style="color:${k.color}">${escapeHtml(v.name)}</h2><p>${escapeHtml(k.name)} ${k.atWarWith.size?'⚔️ En guerre':'· En paix'}</p><div class="hd-metrics"><div><b>${people.length}</b><span>Habitants</span></div><div><b>${bs.length}</b><span>Bâtiments</span></div><div><b>${towers}</b><span>Tours</span></div><div><b>${temples}</b><span>Temples</span></div></div><div class="hd-resources">Réserves du royaume<br>🌲 ${Math.floor(k.wood)} · 🪨 ${Math.floor(k.stone)} · 🪙 ${Math.floor(k.gold)} · 🌾 ${Math.floor(k.food)}</div>${v.capture>0?'<div class="hd-warning">Siège en cours : '+Math.floor(v.capture)+' %<div class="hd-progress"><i style="width:'+v.capture+'%"></i></div></div>':''}${v.graceUntil>tickCount?'<div class="hd-note">✦ Village béni par KARIM</div>':''}<button class="hd-button hd-full" onclick="followVillage(${v.id})">◎ ${followTarget?.kind==='village'&&followTarget.id===v.id?'Caméra en suivi':'Suivre par caméra'}</button><button class="hd-button hd-full" onclick="inspectVillageCitizen(${v.id})">♙ Inspecter un habitant</button><button class="hd-button hd-danger hd-full" onclick="challengeVillage(${v.id})">⚠ Défier KARIM</button><small class="hd-muted">Un coup porté au dieu condamne environ 75 % des bâtiments de ce village.</small>`;}
function closeVillage(){selectedVillage=null;document.getElementById('villagePanel').hidden=true;}
function followVillage(id){const v=villages.find(v=>v.id===id);if(!v)return;followTarget={kind:'village',id};cam.zoom=Math.max(cam.zoom,1.4);notify('Caméra fixée sur '+v.name+'. Glissez la carte pour arrêter.');updateVillageInspector();}
function inspectVillageCitizen(id){const v=villages.find(v=>v.id===id),u=v&&villagePeople(v)[0];if(!u){notify('Aucun habitant vivant dans ce village.');return;}closeVillage();selectedUnit=u;updateInspectorUI();}
function followInspectedUnit(){if(!selectedUnit)return;followTarget={kind:'unit',id:selectedUnit.id};cam.zoom=Math.max(cam.zoom,2);notify('La caméra suit '+selectedUnit.name+'.');}
function stopFollowing(){followTarget=null;refreshExpansionUI();}
function locateKarim(){const god=getKarim();if(!god){notify('KARIM apparaîtra spontanément sur une terre. Laissez le temps avancer.');return;}closeVillage();selectedUnit=god;cam.x=god.x*TILE_SIZE;cam.y=god.y*TILE_SIZE;cam.zoom=2.1;followTarget={kind:'unit',id:god.id};updateInspectorUI();}
const baseInspector=updateInspectorUI;
updateInspectorUI=function(){baseInspector();const extra=document.getElementById('karimUnitInfo');if(!selectedUnit){extra.hidden=true;return;}document.getElementById('followUnitBtn').textContent=followTarget?.id===selectedUnit.id?'◎ Caméra en suivi':'◎ Suivre par caméra';const u=selectedUnit;if(u.type==='karim'){document.getElementById('inspHpText').textContent='∞ · IMMORTEL';document.getElementById('inspAge').textContent='Éternel';document.getElementById('inspWeapon').textContent='✦ Aura de 11 cases · Ne peut pas mourir';extra.hidden=false;extra.textContent=karimState.gift?'Grande bénédiction active : récoltes ×3, +100 PV, +20 dégâts.':'Aura : soins, récoltes ×2, vitesse +25 %, dégâts +50 %, dégâts reçus −40 %. Paix : '+Math.floor(karimState.peaceTicks/SIM_HZ)+' / 60 s.';}else if(hasKarimAura(u)){extra.hidden=false;extra.textContent='✦ Sous l’aura de KARIM : soigne, récolte mieux et combat plus fort.';}else extra.hidden=true;};
const baseClose=closeInspector;
closeInspector=function(){baseClose();if(document.getElementById('karimUnitInfo'))document.getElementById('karimUnitInfo').hidden=true;};
const baseLawsDock=renderWorldLawsDock;
renderWorldLawsDock=function(dock){dock.innerHTML='';baseLawsDock(dock);};
const baseReset=resetCamera;
resetCamera=function(){followTarget=null;baseReset();};
function refreshExpansionUI(){document.getElementById('statPop').textContent=units.length;document.getElementById('statKingdoms').textContent=kingdoms.filter(k=>k.alive).length;document.getElementById('statBuildings').textContent=buildings.filter(b=>!b.ruined).length;document.getElementById('statYear').textContent='An '+worldYear+', M'+worldMonth;document.getElementById('statDeaths').textContent=totalDeaths.toLocaleString('fr-FR');document.getElementById('questCounter').textContent=unlocked.size+' / 14';const god=getKarim(),el=document.getElementById('karimStatus');el.classList.toggle('present',!!god);el.textContent=god?(karimState.revenge?'⚡ KARIM · Le jugement approche':karimState.gift?'✦ KARIM · Grande bénédiction active':'✦ KARIM · Paix '+Math.floor(karimState.peaceTicks/SIM_HZ)+' / 60 s'):'✦ KARIM · Son retour reste un mystère';if(selectedUnit)updateInspectorUI();if(selectedVillage)updateVillageInspector();const follow=document.getElementById('followBadge');follow.hidden=!followTarget;}

function serializeWorld(){return JSON.stringify({format:'KREAWORLD',version:2,savedAt:new Date().toISOString(),seed:worldSeed,rng:randomState,preset:currentPreset,nextUnitId,nextVillageId,tickCount,worldYear,worldMonth,totalDeaths,worldLaws:{...worldLaws},showTerritories,terrain:Array.from(terrain),tileVariant:Array.from(tileVariant),props:Array.from(props),fireTimer:Array.from(fireTimer),ownerKingdom:Array.from(ownerKingdom),units:units.map(u=>({...u,traits:[...u.traits]})),buildings:buildings.map(b=>({...b})),kingdoms:kingdoms.map(k=>({...k,king:k.king?.id||null,atWarWith:[...k.atWarWith]})),villages,fallingObjects,karimState,progress,unlocked:[...unlocked],clouds,tornadoes,lightningBolts,shockwaves,particles,projectiles:projectiles.map(p=>({x:p.x,y:p.y,speed:p.speed,dmg:p.dmg,color:p.color,kind:p.kind,targetId:p.target?.id,attackerId:p.attacker?.id,tower:p.attacker?.tower?{...p.attacker,traits:[]}:null})),chronicleHistory,cam:{...cam}});}
function validateSnapshot(raw){if(typeof raw!=='string'||raw.length>16000000)throw Error('Fichier trop volumineux.');const d=JSON.parse(raw),N=GRID_W*GRID_H;if(!['KREAWORLD','KREABOX-HD'].includes(d.format)||d.version!==2)throw Error('Ce fichier n’est pas une sauvegarde KREABOX HD compatible.');const ints=(a,max,min=0)=>Array.isArray(a)&&a.length===N&&a.every(n=>Number.isInteger(n)&&n>=min&&n<=max);if(!ints(d.terrain,12)||!ints(d.props,11)||!ints(d.fireTimer,255)||!ints(d.tileVariant,255))throw Error('Terrain invalide.');if(!Array.isArray(d.units)||d.units.length>MAX_UNITS+1||!Array.isArray(d.buildings)||d.buildings.length>2000||!Array.isArray(d.kingdoms)||d.kingdoms.length>1000||!Array.isArray(d.villages)||d.villages.length>1000)throw Error('Population ou bâtiments invalides.');if(!ints(d.ownerKingdom,d.kingdoms.length-1,-1))throw Error('Territoires invalides.');const finite=n=>Number.isFinite(n),position=o=>o&&finite(o.x)&&finite(o.y)&&o.x>=0&&o.y>=0&&o.x<GRID_W&&o.y<GRID_H;const ids=new Set();for(const u of d.units){if(!position(u)||!Object.hasOwn(UNIT_ARCHETYPES,u.type)||typeof u.id!=='string'||ids.has(u.id)||typeof u.name!=='string'||!Array.isArray(u.traits)||!u.traits.every(t=>TRAITS_CATALOG.some(d=>d.id===t))||!['hp','maxHp','dmg','speed','age','targetX','targetY','cooldown'].every(k=>finite(u[k]))||u.maxHp<=0||u.speed<0||u.speed>3||!Number.isInteger(u.kingdomId)||u.kingdomId< -1||u.kingdomId>=d.kingdoms.length)throw Error('Une unité est invalide.');ids.add(u.id);}if(d.units.filter(u=>u.type==='karim').length>1)throw Error('KARIM doit rester unique.');for(const [i,k] of d.kingdoms.entries())if(k.id!==i||typeof k.name!=='string'||!/^#[\da-f]{6}$/i.test(k.color)||!Array.isArray(k.atWarWith)||!k.atWarWith.every(n=>Number.isInteger(n)&&n>=0&&n<d.kingdoms.length)||!['wood','stone','gold','food','centerX','centerY'].every(n=>finite(k[n])))throw Error('Royaume invalide.');const vs=new Set();for(const v of d.villages){if(!position(v)||!Number.isInteger(v.id)||vs.has(v.id)||typeof v.name!=='string'||!d.kingdoms[v.kingdomId]||!finite(v.capture)||!finite(v.graceUntil))throw Error('Village invalide.');vs.add(v.id);}const btypes=['library','market','workshop','barracks','hospital','reactor','observatory','port','hall','house','campfire','fountain','windmill','well','mine','ruin','tower','temple'];for(const b of d.buildings)if(!position(b)||!Number.isInteger(b.x)||!Number.isInteger(b.y)||!btypes.includes(b.type)||!d.kingdoms[b.kingdomId]||!finite(b.hp)||!finite(b.maxHp))throw Error('Bâtiment invalide.');for(const key of ['tickCount','worldYear','worldMonth','nextUnitId','nextVillageId','rng','totalDeaths'])if(!Number.isSafeInteger(d[key])||d[key]<0)throw Error('Compteurs invalides.');if(typeof d.seed!=='string'||!['winter_kingdom','archipelago','volcanic','empty'].includes(d.preset)||!d.karimState||!['nextArrival','peaceTicks','visits'].every(k=>finite(d.karimState[k])))throw Error('État du monde invalide.');for(const key of ['clouds','tornadoes','lightningBolts','shockwaves','particles','fallingObjects','projectiles'])if(!Array.isArray(d[key])||d[key].length>4000)throw Error('Effets invalides.');for(const f of d.fallingObjects)if(!position(f)||!Object.hasOwn(FALLING_SPECS,f.type)||!['age','duration','startX','height'].every(k=>finite(f[k]))||f.duration<=0)throw Error('Objet céleste invalide.');if(!Array.isArray(d.unlocked)||!d.unlocked.every(id=>QUESTS.some(q=>q[0]===id))||!d.progress||!Object.values(d.progress).every(n=>finite(n)&&n>=0))throw Error('Quêtes invalides.');return d;}
function restoreWorld(raw){const d=validateSnapshot(raw);loadingWorld=true;terrain.set(d.terrain);tileVariant.set(d.tileVariant);props.set(d.props);fireTimer.set(d.fireTimer);ownerKingdom.set(d.ownerKingdom);worldSeed=d.seed;randomState=d.rng;currentPreset=d.preset;nextUnitId=d.nextUnitId;nextVillageId=d.nextVillageId;tickCount=d.tickCount;worldYear=d.worldYear;worldMonth=d.worldMonth;totalDeaths=d.totalDeaths;for(const k of Object.keys(worldLaws))if(typeof d.worldLaws?.[k]==='boolean')worldLaws[k]=d.worldLaws[k];units=d.units.map(u=>({...u,traits:new Set(u.traits),category:UNIT_ARCHETYPES[u.type].category}));karimRef=units.find(u=>u.type==='karim')||null;for(const u of units)if(u.type==='karim')makeKarimImmortal(u);const byId=new Map(units.map(u=>[u.id,u]));kingdoms=d.kingdoms.map(k=>({...k,king:byId.get(k.king)||null,atWarWith:new Set(k.atWarWith)}));buildings=d.buildings;villages=d.villages;fallingObjects=d.fallingObjects;karimState=d.karimState;progress=d.progress;unlocked=new Set(d.unlocked);clouds=d.clouds;tornadoes=d.tornadoes;lightningBolts=d.lightningBolts;shockwaves=d.shockwaves;particles=d.particles;projectiles=d.projectiles.map(p=>({...p,target:byId.get(p.targetId),attacker:byId.get(p.attackerId)||(p.tower?{...p.tower,traits:new Set()}:null)})).filter(p=>p.target&&p.attacker);showTerritories=d.showTerritories!==false;selectedUnit=null;selectedVillage=null;followTarget=null;closeInspector();closeVillage();tickAccumulator=0;frameStamp=0;chronicleHistory=[];document.getElementById('chronicleList').innerHTML='';for(const e of (d.chronicleHistory||[]).slice(0,25).reverse())if(typeof e.msg==='string')logChronicle(e.msg,/^text-(?:amber|rose|emerald|slate|blue|red|green|yellow|purple|cyan|orange|white)(?:-[1-9]00)?$/.test(e.color)?e.color:'text-slate-300',e.year);if(d.cam&&['x','y','zoom'].every(k=>Number.isFinite(d.cam[k]))){cam.x=d.cam.x;cam.y=d.cam.y;cam.zoom=Math.max(.3,Math.min(4.8,d.cam.zoom));}borderDirty=true;spatial.rebuild();assignVillages();rebuildTerritories();renderFullBuffer();updateMinimap();refreshExpansionUI();loadingWorld=false;return true;}
saveWorldState=function(silent=false,slot='auto'){try{const text=serializeWorld();localStorage.setItem(slot==='previous'?SAVE_KEY+'-previous':SAVE_KEY,text);if(!silent)localStorage.setItem(MANUAL_KEY,text);if(!silent)notify('Monde complet sauvegardé : habitants, villages, KARIM et quêtes.');document.getElementById('saveStatus').textContent='Sauvegardé à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});return true;}catch(e){if(!silent)notify('Sauvegarde locale indisponible. Exportez votre monde en fichier.');document.getElementById('saveStatus').textContent='Stockage indisponible : export conseillé';return false;}};
loadWorldState=function(slot='auto'){try{const raw=localStorage.getItem(slot==='manual'?MANUAL_KEY:slot==='previous'?SAVE_KEY+'-previous':SAVE_KEY);if(!raw){notify('Aucune sauvegarde dans cet emplacement.');return false;}restoreWorld(raw);document.getElementById('worldDialog').close();notify('Monde restauré, avec ses habitants et ses villages.');return true;}catch(e){notify('Chargement refusé : '+e.message);return false;}};
function exportWorld(){const blob=new Blob([serializeWorld()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='KREAWORLD-'+worldSeed.replace(/[^a-z0-9_-]/gi,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Monde exporté. Ce fichier peut être réimporté.');}
function openWorldDialog(){document.getElementById('seedInput').value=worldSeed;document.getElementById('presetInput').value=currentPreset;document.getElementById('worldDialog').showModal();}
function randomizeSeed(){document.getElementById('seedInput').value='KREA-'+Date.now().toString(36).toUpperCase();}
function generateFromDialog(){const preset=document.getElementById('presetInput').value,seed=document.getElementById('seedInput').value;document.getElementById('worldDialog').close();generateWorld(preset,seed);resetCamera();saveWorldState(true);notify('Nouveau monde créé avec la graine '+worldSeed+'.');}
document.getElementById('importWorldFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>16000000)throw Error('Le fichier dépasse 16 Mo.');const raw=await f.text();validateSnapshot(raw);saveWorldState(true,'previous');restoreWorld(raw);saveWorldState(true);document.getElementById('worldDialog').close();notify('Monde importé.');}catch(err){notify('Import refusé : '+err.message);}e.target.value='';});
document.addEventListener('keydown',e=>{if(e.target.matches('input, textarea, select')||document.querySelector('dialog[open]'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveWorldState();}if(e.key.toLowerCase()==='k')locateKarim();if(e.key.toLowerCase()==='p')setSimSpeed(simSpeed?0:1);if(e.key.toLowerCase()==='b')toggleTerritoryOverlay();if(e.key==='Escape')stopFollowing();});
document.addEventListener('visibilitychange',()=>{frameStamp=0;tickAccumulator=0;if(document.hidden&&!loadingWorld)saveWorldState(true);});
window.addEventListener('beforeunload',()=>saveWorldState(true));
setInterval(()=>{if(!generationInProgress&&!loadingWorld)saveWorldState(true);},20000);
window.onload=()=>{handleResize();initStaticSprites();switchTab('terrain');let loaded=false;try{const raw=localStorage.getItem(SAVE_KEY);if(raw){restoreWorld(raw);loaded=true;}}catch(err){notify('Sauvegarde précédente non chargée : '+err.message);}if(!loaded){generateWorld('archipelago','KREAWORLD');cam.zoom=Math.min(1.45,Math.max(.65,canvas.width/(GRID_W*TILE_SIZE)*1.5));}refreshExpansionUI();requestAnimationFrame(gameLoop);};

/* City growth, individual decisions and long-term environmental consequences. */
const PERSONAS=[
 {id:'builder',name:'Bâtisseur ambitieux',icon:'🔨',motto:'Je veux construire quelque chose qui dure.'},
 {id:'farmer',name:'Cultivateur prévoyant',icon:'🌾',motto:'Le village doit pouvoir manger demain.'},
 {id:'explorer',name:'Explorateur curieux',icon:'🧭',motto:'Qu’y a-t-il derrière cette montagne ?'},
 {id:'guardian',name:'Protecteur loyal',icon:'🛡️',motto:'Je veille sur les miens.'},
 {id:'healer',name:'Altruiste attentionné',icon:'💚',motto:'Personne ne devrait rester seul face au danger.'},
 {id:'scholar',name:'Érudit patient',icon:'📚',motto:'Comprendre nous aidera à progresser.'},
 {id:'merchant',name:'Marchand sociable',icon:'🤝',motto:'Une rencontre peut changer une journée.'}
];
const CITY_NAMES=['Hameau','Village','Bourg','Ville','Métropole'];
let scarAge=new Uint32Array(GRID_W*GRID_H),scarKind=new Uint8Array(GRID_W*GRID_H),scarMoisture=new Uint8Array(GRID_W*GRID_H),scarGround=new Uint8Array(GRID_W*GRID_H),scarCells=new Set(),landEvents=[];
let lifeStats={births:0,upgrades:0,rebuilds:0,recovered:0,friendships:0};
worldLaws.urbanDevelopment=true;worldLaws.individualLife=true;
function ensurePerson(u){if(u.category!=='civ')return;if(!u.personality){const h=seedNumber(worldSeed+':'+u.id);u.personality={kind:PERSONAS[h%PERSONAS.length].id,courage:20+(h>>>4)%81,empathy:20+(h>>>10)%81,curiosity:20+(h>>>16)%81,ambition:20+(h>>>22)%81};u.mood=70;u.energy=90;u.memories=[];u.friends=[];u.thought=PERSONAS[h%PERSONAS.length].motto;u.lifeGoal=null;u.role=u.personality.kind==='guardian'?'soldier':'worker';}u.memories??=[];u.friends??=[];u.energy=Number.isFinite(u.energy)?u.energy:90;u.mood=Number.isFinite(u.mood)?u.mood:70;}
function ensureUrban(v){v.urban??={level:0,knowledge:0,founded:tickCount,prosperity:60,mood:70,lastBirth:tickCount,lastProject:tickCount,disasters:0};return v.urban;}
function remember(u,text,impact=0){if(u.category!=='civ')return;ensurePerson(u);if(u.memories[0]?.text===text&&tickCount-u.memories[0].tick<300)return;u.memories.unshift({text,tick:tickCount});u.memories=u.memories.slice(0,5);u.mood=Math.max(0,Math.min(100,u.mood+impact));u.thought=text;}
function capacity(v){return villageBuildings(v).reduce((n,b)=>n+(b.type==='house'?[0,4,10,24,48][b.tier||1]:b.type==='hall'?8:0),0);}
function nearestStructure(u,types){let found=null,dist=Infinity;for(const b of buildings)if(!b.ruined&&b.kingdomId===u.kingdomId&&types.includes(b.type)){const d=Math.hypot(b.x-u.x,b.y-u.y);if(d<dist){found=b;dist=d;}}return found;}
function markProject(v,b,tier,rebuild=false){const k=kingdoms[v.kingdomId],wood=rebuild?18:25*tier,stone=rebuild?12:18*tier,gold=tier>=3?8*tier:0;if(b.construction||k.wood<wood||k.stone<stone||k.gold<gold)return false;k.wood-=wood;k.stone-=stone;k.gold-=gold;b.construction={tier,work:0,required:rebuild?100:90*tier,restore:rebuild,type:rebuild?(b.originalType&&b.originalType!=='ruin'?b.originalType:'house'):b.type,started:tickCount};return true;}
function completeProject(b){const c=b.construction;if(!c)return;b.tier=c.tier;b.type=c.type;b.originalType=b.type;b.ruined=false;b.maxHp=b.type==='house'?160+b.tier*100:Math.max(200,b.maxHp||200);b.hp=b.maxHp;b.construction=null;const v=villages.find(v=>v.id===b.villageId);if(c.restore){lifeStats.rebuilds++;logChronicle('🔨 '+(v?.name||'Un village')+' reconstruit un bâtiment détruit.','text-emerald-300');}else{lifeStats.upgrades++;if(b.tier>=3)logChronicle('🏢 Un '+(b.tier===4?'grand immeuble':'immeuble')+' est achevé à '+(v?.name||'la ville')+'.','text-amber-300');}if(v)for(const u of villagePeople(v))if(Math.hypot(u.x-b.x,u.y-b.y)<8)remember(u,c.restore?'Nous reconstruisons ce que nous avons perdu.':'Notre ville grandit. Je suis fier d’y vivre.',8);props[b.y*GRID_W+b.x]=PROP_NONE;borderDirty=true;}
function planCityProject(id){const v=villages.find(v=>v.id===id);if(!v)return false;const city=ensureUrban(v),ruin=buildings.find(b=>b.villageId===id&&b.ruined&&!b.construction);if(ruin&&markProject(v,ruin,Math.min(ruin.tier||1,Math.max(1,city.level)),true))return true;const next=Math.min(4,Math.max(1,city.level));const house=villageBuildings(v).filter(b=>b.type==='house'&&!b.construction&&(b.tier||1)<next).sort((a,b)=>(b.tier||1)-(a.tier||1)||Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];if(house&&markProject(v,house,(house.tier||1)+1))return true;return false;}
function orderCityProject(id){const v=villages.find(v=>v.id===id);if(!v)return;notify(planCityProject(id)?'Chantier ouvert. Les bâtisseurs vont y travailler.':'Aucun projet disponible : il faut davantage de ressources, un bâtiment à reconstruire ou le niveau de ville suivant.');updateVillageInspector();}
const previousSpawn=spawnUnit;
spawnUnit=function(x,y,type){const u=previousSpawn(x,y,type);if(u)ensurePerson(u);return u;};
const previousGenerate=generateWorld;
generateWorld=function(preset,seed){scarAge.fill(0);scarKind.fill(0);scarMoisture.fill(0);scarGround.fill(0);scarCells.clear();landEvents=[];lifeStats={births:0,upgrades:0,rebuilds:0,recovered:0,friendships:0};previousGenerate(preset,seed);for(const v of villages)ensureUrban(v);for(const u of units)ensurePerson(u);for(const b of buildings){b.tier??=1;b.originalType??=b.type;}refreshEvolutionPanel();};
function chooseIntention(u){const v=villages.find(v=>v.id===u.villageId),k=kingdoms[u.kingdomId];if(!v||!k)return;const city=ensureUrban(v);u.lifeGoal=null;
 if(u.hunger<40){const food=nearestStructure(u,['windmill','hall']);if(food){u.lifeGoal={type:'eat',x:food.x,y:food.y};u.thought='J’ai faim. Je vais chercher de quoi manger.';return;}}
 if(u.energy<25){const house=nearestStructure(u,['house','hall']);if(house){u.lifeGoal={type:'rest',x:house.x,y:house.y};u.thought='J’ai besoin de me reposer à l’abri.';return;}}
 const projects=buildings.filter(b=>b.villageId===v.id&&b.construction);
 if(projects.length&&(u.personality.kind==='builder'||u.personality.ambition>70)){const b=projects[0];u.lifeGoal={type:'build',x:b.x,y:b.y};u.thought=b.construction.restore?'Je vais aider à reconstruire notre quartier.':'Je travaille sur le prochain bâtiment de notre ville.';return;}
 if(u.personality.kind==='healer'){const other=[...spatial.query(u.x,u.y,12)].find(n=>n!==u&&n.kingdomId===u.kingdomId&&n.hp<n.maxHp*.8);if(other){u.lifeGoal={type:'help',target:other.id,x:other.x,y:other.y};u.thought='Quelqu’un a besoin de mon aide.';return;}}
 if(u.personality.kind==='scholar'){const b=nearestStructure(u,['temple','hall']);if(b){u.lifeGoal={type:'study',x:b.x,y:b.y};u.thought='Je cherche de nouvelles façons de bâtir et de vivre.';return;}}
 if(u.personality.kind==='merchant'&&u.mood<85){const other=[...spatial.query(u.x,u.y,9)].find(n=>n!==u&&n.category==='civ'&&n.kingdomId===u.kingdomId);if(other){u.lifeGoal={type:'social',target:other.id,x:other.x,y:other.y};u.thought='Je vais prendre des nouvelles de '+other.name+'.';return;}}
 if(u.personality.kind==='explorer'&&tickCount%180<90){const x=Math.max(2,Math.min(GRID_W-3,u.x+(worldRandom()-.5)*22)),y=Math.max(2,Math.min(GRID_H-3,u.y+(worldRandom()-.5)*22));u.lifeGoal={type:'explore',x,y};u.thought='Je veux découvrir les terres voisines.';return;}
 const wantFood=u.personality.kind==='farmer'||k.food<60;for(let j=0;j<26;j++){const x=Math.floor(v.x+(worldRandom()-.5)*28),y=Math.floor(v.y+(worldRandom()-.5)*28);if(!walkable(x,y))continue;const p=props[y*GRID_W+x];if(wantFood?[PROP_WHEAT,PROP_BERRY].includes(p):[PROP_OAK_TREE,PROP_PINE_SNOW,PROP_PINE_GREEN,PROP_PALM,PROP_STONE,PROP_IRON,PROP_GOLD].includes(p)){u.targetX=x+.5;u.targetY=y+.5;u.thought=wantFood?'Je prépare les réserves de nourriture.':'Je rapporte des matériaux au village.';return;}}
 u.thought=u.personality.kind==='guardian'?'Je surveille les frontières du village.':PERSONAS.find(p=>p.id===u.personality.kind).motto;
}
function enactIntention(u){const goal=u.lifeGoal;if(!goal)return false;const k=kingdoms[u.kingdomId];if(!k)return false;const target=goal.target?units.find(n=>n.id===goal.target&&n.hp>0):null;if(goal.target&&!target){u.lifeGoal=null;return false;}const x=target?.x??goal.x,y=target?.y??goal.y;const names={eat:'Cherche à manger',rest:'Rentre se reposer',build:'Travaille au chantier',help:'Aide un voisin',study:'Étudie',social:'Discute',explore:'Explore les environs'};u.task=names[goal.type];if(Math.hypot(x-u.x,y-u.y)>1.5){moveTowards(u,x,y);return true;}
 if(goal.type==='build'){const b=buildings.find(b=>b.x===goal.x&&b.y===goal.y&&b.construction);if(!b){u.lifeGoal=null;return false;}b.construction.work+=u.personality.kind==='builder'?.6:.3;if(b.construction.work>=b.construction.required){completeProject(b);u.lifeGoal=null;}}
 else if(goal.type==='rest'){u.energy=Math.min(100,u.energy+1);u.hp=Math.min(u.maxHp,u.hp+.04);if(u.energy>90)u.lifeGoal=null;}
 else if(goal.type==='eat'){if(k.food>=2){k.food-=2;u.hunger=Math.min(100,u.hunger+45);u.mood=Math.min(100,u.mood+4);}else remember(u,'Nos réserves de nourriture sont presque vides.',-3);u.lifeGoal=null;}
 else if(goal.type==='help'){if(tickCount%15===0){target.hp=Math.min(target.maxHp,target.hp+4);remember(target,u.name+' m’a aidé quand j’étais blessé.',3);}if(target.hp>=target.maxHp)u.lifeGoal=null;}
 else if(goal.type==='study'){if(tickCount%30===0){const v=villages.find(v=>v.id===u.villageId);if(v)ensureUrban(v).knowledge+=2.5;}if(u.energy<40)u.lifeGoal=null;}
 else if(goal.type==='social'){if(!u.friends.includes(target.id)){u.friends.push(target.id);u.friends=u.friends.slice(-4);ensurePerson(target);target.friends.push(u.id);target.friends=[...new Set(target.friends)].slice(-4);lifeStats.friendships++;remember(u,'Je me suis lié d’amitié avec '+target.name+'.',8);remember(target,u.name+' est devenu un ami.',8);}u.mood=Math.min(100,u.mood+8);u.lifeGoal=null;}
 else u.lifeGoal=null;return true;
}
const previousAI=updateUnitAI;
updateUnitAI=function(u){if(u.category!=='civ'||!worldLaws.individualLife||u.provokeKarim||u.traits.has('madness')){previousAI(u);return;}ensurePerson(u);if(u.age<16){u.role='child';u.task='Grandit au village';u.thought='J’observe les adultes et je découvre mon village.';const home=villages.find(v=>v.id===u.villageId);if(home){if(tickCount%120===0){u.targetX=home.x+(worldRandom()-.5)*6;u.targetY=home.y+(worldRandom()-.5)*6;}moveTowards(u,u.targetX,u.targetY);const k=kingdoms[u.kingdomId];if(u.hunger<50&&k?.food>=2){k.food-=2;u.hunger=90;}}return;}if(u.role==='child')u.role=u.personality.kind==='guardian'?'soldier':'worker';const threats=[...spatial.query(u.x,u.y,6)].filter(other=>other.type!=='karim'&&areHostile(u,other));if(threats.length&&(u.personality.courage<45||u.hp<u.maxHp*.35)){const enemy=threats[0];u.task='Se met à l’abri';u.thought='C’est trop dangereux. Je dois survivre.';const dx=u.x-enemy.x,dy=u.y-enemy.y,l=Math.hypot(dx,dy)||1;moveTowards(u,Math.max(2,Math.min(GRID_W-3,u.x+dx/l*8)),Math.max(2,Math.min(GRID_H-3,u.y+dy/l*8)));return;}
 const idx=Math.floor(u.y)*GRID_W+Math.floor(u.x);if(!threats.length&&u.role!=='soldier'&&terrain[idx]!==T_LAVA&&!fireTimer[idx]){if((tickCount+(parseInt(u.id.slice(1),10)||0))%90===0)chooseIntention(u);if(enactIntention(u)){if(hasKarimAura(u)&&tickCount%30===0){u.hp=Math.min(u.maxHp,u.hp+12);u.hunger=100;}return;}}
 const k=kingdoms[u.kingdomId],food=k?.food;previousAI(u);if(k&&u.personality.kind==='farmer'&&k.food>food)k.food+=(k.food-food)*.35;
};
const previousDeath=handleUnitDeath;
handleUnitDeath=function(u,i){if(u.type!=='karim')for(const friend of units)if(friend.friends?.includes(u.id))remember(friend,'Mon ami '+u.name+' a disparu.',-16);previousDeath(u,i);};
function updateCityLife(){for(const u of units){if(u.category!=='civ'||u.hp<=0)continue;ensurePerson(u);u.hunger=Math.max(0,u.hunger-.7);u.energy=Math.max(0,u.energy-(u.task==='Travaille au chantier'?1.3:.45));if(u.hunger<15){u.hp-=1;u.mood=Math.max(0,u.mood-1);}else u.mood=Math.min(90,u.mood+.12);if(hasKarimAura(u))u.mood=Math.min(100,u.mood+.8);}
 for(const v of villages){if(!v.alive)continue;const city=ensureUrban(v),people=villagePeople(v),k=kingdoms[v.kingdomId],bs=villageBuildings(v);city.mood=people.length?Math.round(people.reduce((s,u)=>s+(u.mood||70),0)/people.length):0;city.prosperity=Math.min(100,Math.round(city.mood*.55+Math.min(45,(k.food+k.wood+k.stone)/35)));city.knowledge+=people.length*.12;const previous=city.level;const thresholds=[0,12,25,50,100],knowledge=[0,10,60,180,450];let level=0;for(let j=1;j<=4;j++)if(people.length>=thresholds[j]&&city.knowledge>=knowledge[j]&&bs.length>=j*3)level=j;city.level=Math.max(city.level,level);if(city.level>previous){logChronicle('🏙️ '+v.name+' devient '+(city.level===4?'une métropole':city.level===3?'une ville':city.level===2?'un bourg':'un village')+'.','text-amber-300');notifyGold('LA VILLE ÉVOLUE',v.name+' · '+CITY_NAMES[city.level]);for(const u of people)remember(u,'Notre '+v.name+' est maintenant '+CITY_NAMES[city.level].toLowerCase()+'.',8);}
 if(worldLaws.urbanDevelopment){if(tickCount-city.lastProject>=240){city.lastProject=tickCount;planCityProject(v.id);}for(const b of buildings)if(b.villageId===v.id&&b.construction){b.construction.work+=Math.min(1,people.length*.035);if(b.construction.work>=b.construction.required)completeProject(b);}}
 if(worldLaws.expansion&&people.length>=2&&people.length<capacity(v)&&city.mood>35&&k.food>25&&tickCount-city.lastBirth>=240&&units.length<MAX_UNITS){city.lastBirth=tickCount;const baby=spawnUnit(v.x+(worldRandom()-.5)*3,v.y+(worldRandom()-.5)*3,k.race);if(baby){baby.kingdomId=k.id;baby.villageId=v.id;baby.age=0;baby.thought='Je découvre le monde autour de moi.';k.food-=15;lifeStats.births++;}}
 }
}
function rememberDisaster(x,y,radius){for(const u of units)if(u.category==='civ'&&Math.hypot(u.x-x,u.y-y)<radius*1.7){remember(u,'J’ai survécu à une catastrophe. Notre terre a changé.',-25);u.lifeGoal=null;}for(const v of villages)if(Math.hypot(v.x-x,v.y-y)<radius+8)ensureUrban(v).disasters++;}
const previousExplosion=triggerExplosion;
triggerExplosion=function(x,y,radius,burn,crater,lava,nuke){x=Math.round(x);y=Math.round(y);for(const b of buildings)if(Math.hypot(b.x-x,b.y-y)<radius){b.originalType??=b.type;b.tier??=1;}
 const prior=new Map();for(let yy=Math.max(0,y-radius);yy<=Math.min(GRID_H-1,y+radius);yy++)for(let xx=Math.max(0,x-radius);xx<=Math.min(GRID_W-1,x+radius);xx++)if(Math.hypot(xx-x,yy-y)<=radius)prior.set(yy*GRID_W+xx,terrain[yy*GRID_W+xx]);previousExplosion(x,y,radius,burn,crater,lava,nuke);
 for(const [i,ground] of prior){if(terrain[i]===T_LAVA||terrain[i]===T_WASTELAND||terrain[i]===T_SAND||fireTimer[i]){scarAge[i]=tickCount+1;scarKind[i]=crater&&Math.hypot(i%GRID_W-x,Math.floor(i/GRID_W)-y)<radius*.65?3:terrain[i]===T_LAVA?2:1;scarGround[i]=ground;scarMoisture[i]=0;scarCells.add(i);}}
 if(radius>=6){landEvents.unshift({x,y,radius,tick:tickCount,type:nuke?'Explosion majeure':lava&&crater?'Impact de météorite':'Explosion',cooled:false,recovered:false});landEvents=landEvents.slice(0,14);logChronicle('🌋 La terre gardera les traces de cet impact.','text-amber-300');}rememberDisaster(x,y,radius);
};
const previousTiles=updateWorldTiles;
updateWorldTiles=function(){previousTiles();if(tickCount%30===0){for(let i=0;i<terrain.length;i++)if(terrain[i]===T_WASTELAND&&!scarCells.has(i)){scarAge[i]=tickCount+1;scarKind[i]=1;scarGround[i]=T_GRASS;scarCells.add(i);}}};
function updateLandscape(){let dirty=false;for(const cloud of clouds)if(cloud.type==='rain')for(let y=Math.max(0,Math.floor(cloud.y)-3);y<=Math.min(GRID_H-1,cloud.y+3);y++)for(let x=Math.max(0,Math.floor(cloud.x)-5);x<=Math.min(GRID_W-1,cloud.x+5);x++){const i=y*GRID_W+x;if(scarCells.has(i))scarMoisture[i]=Math.min(255,scarMoisture[i]+1);}
 for(const i of scarCells){const age=tickCount-(scarAge[i]-1),x=i%GRID_W,y=Math.floor(i/GRID_W),t=terrain[i];if(fireTimer[i])continue;if(![T_LAVA,T_WASTELAND,T_SAND,T_SHALLOW_WATER].includes(t)){scarCells.delete(i);scarKind[i]=0;continue;}
 if(t===T_LAVA&&(age>450||scarMoisture[i]>=3)){terrain[i]=T_WASTELAND;dirty=true;drawTileToBuffer(x,y);}
 else if(scarKind[i]===3&&age>1200&&scarMoisture[i]>=5){terrain[i]=T_SHALLOW_WATER;props[i]=PROP_NONE;scarKind[i]=4;dirty=true;drawTileToBuffer(x,y);}
 else if(scarKind[i]!==4&&age>2400&&worldLaws.natureGrowth){const original=scarGround[i];if(original===T_DEEP_WATER||original===T_SHALLOW_WATER){terrain[i]=T_SHALLOW_WATER;props[i]=PROP_NONE;}else{terrain[i]=original===T_SNOW||original===T_SNOW_PEAK?T_SNOW:T_GRASS;if(!buildings.some(b=>!b.ruined&&Math.hypot(b.x-x,b.y-y)<2)&&worldRandom()<.14)props[i]=terrain[i]===T_SNOW?PROP_PINE_SNOW:PROP_BERRY;}scarCells.delete(i);scarKind[i]=0;lifeStats.recovered++;dirty=true;drawTileToBuffer(x,y);}
 }
 for(const e of landEvents){const age=tickCount-e.tick;if(!e.cooled&&age>480){e.cooled=true;logChronicle('🪨 Le sol refroidit autour de l’impact. Les cendres restent visibles.','text-slate-300');}if(!e.recovered&&age>2400&&worldLaws.natureGrowth){e.recovered=true;logChronicle('🌱 La végétation reprend autour de l’ancien impact.','text-emerald-300');}}
 if(dirty){borderDirty=true;updateMinimap();}}
const previousApply=applyToolAt;
applyToolAt=function(x,y,first){previousApply(x,y,first);if(activeTool.startsWith('t_')||activeTool.startsWith('shovel_'))for(let yy=Math.max(0,y-brushRadius);yy<=Math.min(GRID_H-1,y+brushRadius);yy++)for(let xx=Math.max(0,x-brushRadius);xx<=Math.min(GRID_W-1,x+brushRadius);xx++){const i=yy*GRID_W+xx;scarCells.delete(i);scarKind[i]=0;}};
const previousStep=stepSimulation;
stepSimulation=function(){previousStep();if(tickCount%30===0){updateCityLife();updateLandscape();}};

const previousSpecialBuilding=drawSpecialBuilding;
drawSpecialBuilding=function(b,x,y,k,snow){if(b.ruined||b.type!=='house'||(b.tier||1)<2)return previousSpecialBuilding(b,x,y,k,snow);const tier=b.tier,width=tier===4?24:20,floors=tier===4?9:tier===3?6:3,height=floors*6+7,left=x-width/2+5,top=y-height+10,color=k?.color||'#588ac1';ctx.fillStyle='#0005';ctx.fillRect(left+4,y+9,width+6,5);ctx.fillStyle='#637584';ctx.fillRect(left+3,top,width-3,height);ctx.fillStyle='#c9d4d8';ctx.fillRect(left,top,width-5,height);ctx.fillStyle='#9baeb8';ctx.fillRect(left+width-5,top,5,height);ctx.fillStyle=snow?'#edf4f4':color;ctx.fillRect(left-1,top-3,width+2,5);ctx.fillStyle='#293b48';ctx.fillRect(left+3,top-5,width-6,2);for(let floor=0;floor<floors;floor++){const yy=top+4+floor*6;ctx.fillStyle='#667f8b';ctx.fillRect(left,yy+4,width-5,1);for(let col=0;col<(tier===4?4:3);col++){ctx.fillStyle=(floor+col+b.x)%4===0?'#4c6b7d':'#f3d685';ctx.fillRect(left+2+col*5,yy,3,3);ctx.fillStyle='#fff0c0';if((floor+col)%3===0)ctx.fillRect(left+2+col*5,yy,1,2);}}ctx.fillStyle='#293c49';ctx.fillRect(left+width/2-2,y+3,4,7);if(tier===4){ctx.fillStyle='#83949c';ctx.fillRect(left+width-7,top-10,1,7);ctx.fillStyle='#e9c666';ctx.fillRect(left+width-8,top-11,3,2);}return true;};
const previousDrawExpansion=drawExpansionWorld;
drawExpansionWorld=function(){previousDrawExpansion();for(const b of buildings){if(!b.construction)continue;const x=b.x*TILE_SIZE,y=b.y*TILE_SIZE,c=b.construction,p=Math.min(1,c.work/c.required);ctx.strokeStyle='#d6ab58';ctx.lineWidth=1;ctx.strokeRect(x-8,y-25,25,34);for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(x-8,y-j*8);ctx.lineTo(x+17,y-j*8);ctx.stroke();}ctx.fillStyle='#18232a';ctx.fillRect(x-8,y-30,25,3);ctx.fillStyle='#f8cc16';ctx.fillRect(x-8,y-30,25*p,3);}for(const v of villages){const city=ensureUrban(v);if(city.level<2)continue;ctx.save();ctx.translate(v.x*TILE_SIZE,v.y*TILE_SIZE-48);ctx.scale(1/cam.zoom,1/cam.zoom);ctx.font='600 9px Montserrat,sans-serif';ctx.textAlign='center';ctx.fillStyle='#a2e1cd';ctx.fillText(CITY_NAMES[city.level].toUpperCase(),0,0);ctx.restore();}};

const previousInspector=updateInspectorUI;
updateInspectorUI=function(){previousInspector();let panel=document.getElementById('personalityPanel');if(!panel){panel=document.createElement('div');panel.id='personalityPanel';panel.className='hd-personality';document.getElementById('inspectorPanel').appendChild(panel);}const u=selectedUnit;if(!u||u.category!=='civ'){panel.hidden=true;return;}ensurePerson(u);panel.hidden=false;const p=PERSONAS.find(p=>p.id===u.personality.kind);panel.innerHTML=`<h3>${p.icon} ${p.name}</h3><div class="hd-person-thought">« ${escapeHtml(u.thought)} »</div><div class="hd-person-needs"><span>Humeur <b>${Math.round(u.mood)}%</b></span><span>Énergie <b>${Math.round(u.energy)}%</b></span><span>Faim satisfaite <b>${Math.round(u.hunger)}%</b></span></div><div class="hd-person-traits"><span>Courage ${u.personality.courage}</span><span>Empathie ${u.personality.empathy}</span><span>Curiosité ${u.personality.curiosity}</span><span>Ambition ${u.personality.ambition}</span></div><small>${u.friends.length} ami(s) · ${u.role==='soldier'?'Défenseur':u.role==='child'?'Enfant':'Vie civile'}</small><h4>Souvenirs récents</h4>${u.memories.length?u.memories.filter((m,i,all)=>all.findIndex(other=>other.text===m.text)===i).map(m=>'<p>'+escapeHtml(m.text)+'</p>').join(''):'<p>Son histoire commence.</p>'}`;};
const previousVillageInspector=updateVillageInspector;
updateVillageInspector=function(){previousVillageInspector();if(!selectedVillage)return;const v=selectedVillage,city=ensureUrban(v),panel=document.getElementById('villagePanel');const box=document.createElement('div');box.className='hd-city-info';box.innerHTML=`<h3>🏙️ ${CITY_NAMES[city.level]} · niveau ${city.level}</h3><p>${capacity(v)} places de logement · Bien-être ${city.mood}%<br>Connaissances : ${Math.floor(city.knowledge)} · Prospérité ${city.prosperity}%<br>${buildings.filter(b=>b.villageId===v.id&&b.construction).length} chantier(s) en cours</p><div class="hd-note">${city.level<4?'Prochain palier : '+[12,25,50,100][city.level]+' habitants, '+[10,60,180,450][city.level]+' connaissances et '+((city.level+1)*3)+' bâtiments.':'La métropole peut construire de grandes tours résidentielles.'}</div><button class="hd-button hd-full" onclick="orderCityProject(${v.id})">🔨 Ouvrir un chantier</button>`;panel.appendChild(box);};
function refreshEvolutionPanel(){const el=document.getElementById('evolutionSummary');if(!el)return;const high=buildings.filter(b=>!b.ruined&&b.type==='house'&&(b.tier||1)>=3).length,projects=buildings.filter(b=>b.construction).length;el.innerHTML='<span>🏙️ '+high+' immeuble(s) · '+projects+' chantier(s)</span><small>🌱 '+scarCells.size+' cases en évolution · '+lifeStats.recovered+' régénérées</small>';}
const previousRefresh=refreshExpansionUI;
refreshExpansionUI=function(){previousRefresh();refreshEvolutionPanel();};
const previousLawsDock=renderWorldLawsDock;
renderWorldLawsDock=function(dock){previousLawsDock(dock);for(const [key,label] of [['urbanDevelopment','🏙️ Évolution des villes'],['individualLife','🧠 Vie individuelle']]){const b=document.createElement('button');b.className='hd-button';b.textContent=label+' : '+(worldLaws[key]?'OUI':'NON');b.onclick=()=>{worldLaws[key]=!worldLaws[key];renderWorldLawsDock(dock);};dock.appendChild(b);}};
const previousSerialize=serializeWorld;
serializeWorld=function(){const data=JSON.parse(previousSerialize());data.evolution={version:1,scarAge:Array.from(scarAge),scarKind:Array.from(scarKind),scarMoisture:Array.from(scarMoisture),scarGround:Array.from(scarGround),landEvents,lifeStats};return JSON.stringify(data);};
const previousValidate=validateSnapshot;
validateSnapshot=function(raw){const d=previousValidate(raw),e=d.evolution;if(e){const N=GRID_W*GRID_H;for(const key of ['scarAge','scarKind','scarMoisture','scarGround'])if(!Array.isArray(e[key])||e[key].length!==N||!e[key].every(n=>Number.isInteger(n)&&n>=0&&n<=4294967295))throw Error('Historique du terrain invalide.');if(!Array.isArray(e.landEvents)||e.landEvents.length>100||!e.lifeStats)throw Error('Chronique du terrain invalide.');}for(const u of d.units){if(u.personality&&(!PERSONAS.some(p=>p.id===u.personality.kind)||!['courage','empathy','curiosity','ambition'].every(k=>Number.isFinite(u.personality[k]))))throw Error('Personnalité invalide.');if(u.memories&&(!Array.isArray(u.memories)||u.memories.length>10||!u.memories.every(m=>typeof m.text==='string')))throw Error('Souvenirs invalides.');}return d;};
const previousRestore=restoreWorld;
restoreWorld=function(raw){const d=validateSnapshot(raw);previousRestore(raw);if(d.evolution){const e=d.evolution;scarAge=Uint32Array.from(e.scarAge);scarKind=Uint8Array.from(e.scarKind);scarMoisture=Uint8Array.from(e.scarMoisture);scarGround=Uint8Array.from(e.scarGround);landEvents=e.landEvents;lifeStats=e.lifeStats;scarCells=new Set();for(let i=0;i<scarKind.length;i++)if(scarKind[i])scarCells.add(i);}else{scarAge.fill(0);scarKind.fill(0);scarMoisture.fill(0);scarGround.fill(0);scarCells.clear();landEvents=[];lifeStats={births:0,upgrades:0,rebuilds:0,recovered:0,friendships:0};}for(const u of units)ensurePerson(u);for(const v of villages)ensureUrban(v);refreshEvolutionPanel();return true;};

