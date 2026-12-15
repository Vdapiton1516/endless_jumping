(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const muteBtn = document.getElementById("mute-btn");
  const muteLabel = document.getElementById("mute-label");
  const themeBtn = document.getElementById("theme-btn");
  const themeLabel = document.getElementById("theme-label");
  const biomeLabel = document.getElementById("biome-label");
  const touchJump = document.getElementById("touch-jump");
  const touchDuck = document.getElementById("touch-duck");

  // Logical pixel grid: 900x270 canvas, 3px per art pixel (300x90 art grid)
  const WIDTH = 900;
  const HEIGHT = 270;
  const PX = 3;
  const GROUND_Y = 231;

  // Physics constants (tuned to Chrome Dino feel, normalized to 60 FPS)
  const GRAVITY = 0.62;
  const JUMP_VELOCITY = -12.6;
  const JUMP_CUT_MULTIPLIER = 0.48;
  const FAST_FALL_GRAVITY = 2.1;
  const BASE_SPEED = 6.6;
  const MAX_SPEED = 14.5;
  const SPEED_INCREMENT = 0.0014;
  const BIOME_SCORE_STEP = 150;

  const STORAGE_HI = "baby_dragon_hi_score_v1";
  const STORAGE_MUTE = "baby_dragon_muted_v1";
  const STORAGE_THEME = "baby_dragon_color_mode_v1";

  // ---------------------------------------------------------------------------
  // Foreground Sprite Palettes (Light & Dark Sky Variants) & 6 Background Biomes
  // ---------------------------------------------------------------------------
  const SPRITE_PALETTES = {
    color: {
      light: {
        text: "#535353",
        textMuted: "#7f7f7f",
        B: "#f28bb8", // pink scales
        D: "#8f3d67", // deep rose outline / ridge
        L: "#ffd6e7", // pale pink belly & wing membrane
        F: "#ff5d9e", // vivid pink horns & wing tip
        W: "#ffffff", // eye white
        S: "#474a57", // obsidian spire body
        K: "#252730", // obsidian dark edge
        G: "#ff6b35", // magma crystal glow
        V: "#5e4b75", // bat body
        M: "#312442", // bat outline
        R: "#ff5a5f", // bat eye
      },
      dark: {
        text: "#f2e5de",
        textMuted: "#b89f96",
        B: "#ffb4d1",
        D: "#74304f",
        L: "#ffe0ed",
        F: "#ff78ad",
        W: "#ffffff",
        S: "#7c7280",
        K: "#3a323b",
        G: "#ff8c5a",
        V: "#9e82c4",
        M: "#453559",
        R: "#ff758f",
      },
    },
    classic: {
      light: {
        text: "#535353",
        textMuted: "#888888",
        B: "#535353",
        D: "#383838",
        L: "#d4d4d4",
        F: "#535353",
        W: "#f7f7f7",
        S: "#535353",
        K: "#383838",
        G: "#9e9e9e",
        V: "#535353",
        M: "#383838",
        R: "#f7f7f7",
      },
      dark: {
        text: "#e6e6e6",
        textMuted: "#9095a0",
        B: "#dcdcdc",
        D: "#9e9e9e",
        L: "#6e727c",
        F: "#ffffff",
        W: "#181a20",
        S: "#dcdcdc",
        K: "#9e9e9e",
        G: "#ffffff",
        V: "#dcdcdc",
        M: "#9e9e9e",
        R: "#181a20",
      },
    },
  };

  const BIOMES = [
    {
      id: "plains",
      name: "Plains",
      dark: false,
      color: {
        bg: "#f7f7f7",
        ground: "#535353",
        pebble: "#9a9a9a",
        cloud: "#dcdcdc",
        hill: "#dbe8d3",
        hillAccent: "#bfd4b2",
        sun: "#f4d38c",
      },
      classic: {
        bg: "#f7f7f7",
        ground: "#535353",
        pebble: "#8f8f8f",
        cloud: "#dcdcdc",
        hill: "#e8e8e8",
        hillAccent: "#d4d4d4",
        sun: "#dcdcdc",
      },
    },
    {
      id: "forest",
      name: "Forest",
      dark: false,
      color: {
        bg: "#edf5ea",
        ground: "#3f5439",
        pebble: "#7b9672",
        cloud: "#d2e0cd",
        hill: "#bed5b7",
        hillAccent: "#779f6d",
        sun: "#f4d38c",
      },
      classic: {
        bg: "#f0f0f0",
        ground: "#484848",
        pebble: "#858585",
        cloud: "#d4d4d4",
        hill: "#dcdcdc",
        hillAccent: "#b8b8b8",
        sun: "#d0d0d0",
      },
    },
    {
      id: "desert",
      name: "Desert",
      dark: false,
      color: {
        bg: "#fdf2df",
        ground: "#946233",
        pebble: "#c79a6b",
        cloud: "#f2dec0",
        hill: "#edd4ad",
        hillAccent: "#dba972",
        sun: "#f2a65a",
      },
      classic: {
        bg: "#f5f5f5",
        ground: "#535353",
        pebble: "#9a9a9a",
        cloud: "#e0e0e0",
        hill: "#e6e6e6",
        hillAccent: "#cccccc",
        sun: "#d8d8d8",
      },
    },
    {
      id: "beach",
      name: "Beach",
      dark: false,
      color: {
        bg: "#e8f6fc",
        ground: "#b58b4c",
        pebble: "#d9b77c",
        cloud: "#ffffff",
        hill: "#7bc8e2",
        hillAccent: "#ffffff",
        sun: "#ffd166",
      },
      classic: {
        bg: "#f7f7f7",
        ground: "#535353",
        pebble: "#999999",
        cloud: "#ffffff",
        hill: "#dcdcdc",
        hillAccent: "#ffffff",
        sun: "#e0e0e0",
      },
    },
    {
      id: "snow",
      name: "Snowy Mountain",
      dark: false,
      color: {
        bg: "#e9f0f8",
        ground: "#5a6b80",
        pebble: "#9eb0c4",
        cloud: "#ffffff",
        hill: "#bccbde",
        hillAccent: "#ffffff",
        sun: "#dce7f3",
      },
      classic: {
        bg: "#f2f2f2",
        ground: "#4d4d4d",
        pebble: "#909090",
        cloud: "#ffffff",
        hill: "#d2d2d2",
        hillAccent: "#ffffff",
        sun: "#e4e4e4",
      },
    },
    {
      id: "volcano",
      name: "Volcano",
      dark: true,
      color: {
        bg: "#23191e",
        ground: "#d6b8aa",
        pebble: "#7c5e58",
        cloud: "#4a383c",
        hill: "#412a2f",
        hillAccent: "#ff5e2b",
        sun: "#ff784f",
      },
      classic: {
        bg: "#1a1a1f",
        ground: "#dcdcdc",
        pebble: "#75757d",
        cloud: "#2f2f38",
        hill: "#2c2c34",
        hillAccent: "#b8b8c0",
        sun: "#dcdcdc",
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Pixel Art Sprites (drawn via 1-char legend -> PX blocks)
  // ---------------------------------------------------------------------------
  const DRAGON_IDLE = [
    "..........F....F........",
    ".........DFD..DFD.......",
    "........DBBBBBBBBD......",
    ".......DBBBBBWWBBBBD....",
    ".......DBBBBBWDBBBBBBD..",
    ".......DBBBBBBBBBBBDBD..",
    ".......DBBBBBBBBBBBBBD..",
    "........DBBBBBBBLLLLD...",
    "........DBBBBBBB........",
    "...DFD.DBBBBBBBB........",
    "..DFLLFDBBBBBLLLB.......",
    "D.DFFLFDBBBBBLLLBD......",
    "DD.DDD.DBBBBBLLLBD......",
    ".DD...DBBBBBBLLLB.......",
    "..DDD.DBBBBBBLLLB.......",
    "....DDBBBBBBBBBBD.......",
    ".....DBBBBBBBBBD........",
    "......DBBB..DBBB........",
    "......DBB....DBB........",
    "......DDD....DDD........",
  ];

  const DRAGON_RUN_1 = [
    "..........F....F........",
    ".........DFD..DFD.......",
    "........DBBBBBBBBD......",
    ".......DBBBBBWWBBBBD....",
    ".......DBBBBBWDBBBBBBD..",
    ".......DBBBBBBBBBBBDBD..",
    ".......DBBBBBBBBBBBBBD..",
    "........DBBBBBBBLLLLD...",
    "........DBBBBBBB........",
    "..DFD..DBBBBBBBB........",
    ".DFLLF.DBBBBBLLLB.......",
    "D.DFFLFDBBBBBLLLBD......",
    "DD.DDD.DBBBBBLLLBD......",
    ".DD...DBBBBBBLLLB.......",
    "..DDD.DBBBBBBLLLB.......",
    "....DDBBBBBBBBBBD.......",
    ".....DBBBBBBBBBD........",
    "......DBBB..DBBB........",
    "......DBB....DDD........",
    "......DDD...............",
  ];

  const DRAGON_RUN_2 = [
    "..........F....F........",
    ".........DFD..DFD.......",
    "........DBBBBBBBBD......",
    ".......DBBBBBWWBBBBD....",
    ".......DBBBBBWDBBBBBBD..",
    ".......DBBBBBBBBBBBDBD..",
    ".......DBBBBBBBBBBBBBD..",
    "........DBBBBBBBLLLLD...",
    "...DFD..DBBBBBBB........",
    "..DFLLFDBBBBBBBB........",
    "..DFFLFDBBBBBLLLB.......",
    "D..DDD.DBBBBBLLLBD......",
    "DD....DBBBBBBLLLBD......",
    ".DD..DBBBBBBBLLLB.......",
    "..DDD.DBBBBBBLLLB.......",
    "....DDBBBBBBBBBBD.......",
    ".....DBBBBBBBBBD........",
    "......DBBB..DBBB........",
    "......DDD....DBB........",
    ".............DDD........",
  ];

  const DRAGON_JUMP = [
    "....DF....F....F........",
    "...DFD...DFD..DFD.......",
    "..DFLLF.DBBBBBBBBD......",
    "..DFLLFDBBBBBWWBBBBD....",
    "...DFFLDBBBBBWDBBBBBBD..",
    "....DDDDBBBBBBBBBBBDBD..",
    ".......DBBBBBBBBBBBBBD..",
    "........DBBBBBBBLLLLD...",
    "........DBBBBBBB........",
    ".......DBBBBBBBB........",
    "......DBBBBBBLLLB.......",
    "D....DBBBBBBBLLLBD......",
    "DD..DBBBBBBBBLLLBD......",
    ".DDDBBBBBBBBBLLLB.......",
    "..DDBBBBBBBBBLLLB.......",
    "....DDBBBBBBBBBBD.......",
    ".....DBBBBBBBBBD........",
    "......DBB....DBB........",
    "......DDD....DDD........",
    "........................",
  ];

  const DRAGON_CRASH = [
    "..........F....F........",
    ".........DFD..DFD.......",
    "........DBBBBBBBBD......",
    ".......DBBBBWWWBBBBD....",
    ".......DBBBBWDWBBBBBBD..",
    ".......DBBBBWWWBBBBDBD..",
    ".......DBBBBBBBBBBBBBD..",
    "........DBBBBBBBLLLLD...",
    "........DBBBBBBB........",
    "...DFD.DBBBBBBBB........",
    "..DFLLFDBBBBBLLLB.......",
    "D.DFFLFDBBBBBLLLBD......",
    "DD.DDD.DBBBBBLLLBD......",
    ".DD...DBBBBBBLLLB.......",
    "..DDD.DBBBBBBLLLB.......",
    "....DDBBBBBBBBBBD.......",
    ".....DBBBBBBBBBD........",
    "......DBBB..DBBB........",
    "......DBB....DBB........",
    "......DDD....DDD........",
  ];

  // Low swooping / ducking baby dragon (28x13)
  const DRAGON_DUCK_1 = [
    "...........DFD....F....F....",
    "..........DFLLF..DFD..DFD...",
    "..........DFFLF.DBBBBBBBBD..",
    "D.....DDD..DDD.DBBBBBWWBBBBD",
    "DD..DDBBBBBBBBBBBBBBBWDBBBBD",
    ".DDDBBBBBBBBBBBBBBBBBBBBBBBD",
    "..DDBBBBBBBBBBBBBBLLLLLLLLD.",
    "....DBBBBBBBBBBBBBLLLLD.....",
    ".....DBBBBBBBBBBBBBBD.......",
    "......DBBBBBBBBBBBBD........",
    ".......DBBB....DBBB.........",
    ".......DBB......DDD.........",
    ".......DDD..................",
  ];

  const DRAGON_DUCK_2 = [
    "..........DFD.....F....F....",
    ".........DFLLF...DFD..DFD...",
    ".........DFFLF..DBBBBBBBBD..",
    "D.....DDD.DDD..DBBBBBWWBBBBD",
    "DD..DDBBBBBBBBBBBBBBBWDBBBBD",
    ".DDDBBBBBBBBBBBBBBBBBBBBBBBD",
    "..DDBBBBBBBBBBBBBBLLLLLLLLD.",
    "....DBBBBBBBBBBBBBLLLLD.....",
    ".....DBBBBBBBBBBBBBBD.......",
    "......DBBBBBBBBBBBBD........",
    ".......DBBB....DBBB.........",
    ".......DDD......DBB.........",
    "................DDD.........",
  ];

  // Ground Obstacles: Obsidian Crystal Spires
  const SPIRE_SMALL = [
    "....KK....",
    "...KSSK...",
    "...KSGK...",
    "..KSSGSK..",
    "..KSSSSK..",
    ".KSSSSGSK.",
    ".KSSSSSSK.",
    "KSSGSSSSSK",
    "KSSSSSSSSK",
    "KSSSSSSSSK",
    "KKKKKKKKKK",
  ];

  const SPIRE_TALL = [
    ".....KK.....",
    "....KSSK....",
    "....KSGK....",
    "...KSSGSK...",
    "...KSSSSK...",
    "..KSSSGSSK..",
    "..KSSSSSSK..",
    ".KSSGSSSSSK.",
    ".KSSSSSSSSK.",
    ".KSSSSSSGSK.",
    "KSSSSSSSSSSK",
    "KSSGSSSSSSSK",
    "KSSSSSSSSSSK",
    "KSSSSSSSSSSK",
    "KSSSSSSSSSSK",
    "KKKKKKKKKKKK",
  ];

  const SPIRE_DOUBLE = [
    "....KK........KK...",
    "...KSSK......KSSK..",
    "...KSGK......KSGK..",
    "..KSSGSK....KSSGSK.",
    "..KSSSSK....KSSSSK.",
    ".KSSSSGSK..KSSSGSSK",
    ".KSSSSSSK..KSSSSSSK",
    "KSSGSSSSSKKSSSSSSSS",
    "KSSSSSSSSKKSSSSSSGK",
    "KSSSSSSSSKKSSSSSSSS",
    "KKKKKKKKKKKKKKKKKKK",
  ];

  const SPIRE_TRIPLE = [
    "....KK.......KK.......KK...",
    "...KSSK.....KSSK.....KSSK..",
    "...KSGK.....KSGK.....KSGK..",
    "..KSSGSK...KSSGSK...KSSGSK.",
    "..KSSSSK...KSSSSK...KSSSSK.",
    ".KSSSSGSK.KSSSGSSK.KSSSGSSK",
    ".KSSSSSSK.KSSSSSSK.KSSSSSSK",
    "KSSGSSSSSKKSSSSSSKKSSGSSSSK",
    "KSSSSSSSSKKSSSSGSKKSSSSSSSK",
    "KSSSSSSSSKKSSSSSSKKSSSSSSSK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKK",
  ];

  // Flying Obstacles: Sky Gargoyle Bats (2 frames)
  const BAT_UP = [
    ".MM..............MM.",
    "MVVM............MVVM",
    "MVVVM...MMMM...MVVVM",
    ".MVVVM.MVVVVM.MVVVM.",
    "..MVVVMVRVVRVMVVVM..",
    "...MVVVVVVVVVVVVM...",
    "....MMVVVVVVVVMM....",
    "......MMVVVVMM......",
    ".......MV..VM.......",
    "....................",
    "....................",
    "....................",
  ];

  const BAT_DOWN = [
    "....................",
    "....................",
    "........MMMM........",
    ".......MVVVVM.......",
    "......MVRVVRVM......",
    "....MMVVVVVVVVMM....",
    "..MMVVVVVVVVVVVVMM..",
    ".MVVVM.MVVVVM.MVVVM.",
    "MVVVM...MMMM...MVVVM",
    "MVVM............MVVM",
    ".MM..............MM.",
    "....................",
  ];

  // ---------------------------------------------------------------------------
  // Retro 8-bit Web Audio Synth (zero external assets)
  // ---------------------------------------------------------------------------
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(STORAGE_MUTE) === "1";
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem(STORAGE_MUTE, this.muted ? "1" : "0");
      return this.muted;
    }

    playTone(freqStart, freqEnd, duration, type = "square", gainVal = 0.08, delay = 0) {
      const audio = this.ensureContext();
      if (!audio) return;

      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(audio.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    playJump() {
      this.playTone(340, 680, 0.09, "square", 0.06);
    }

    playMilestone() {
      this.playTone(587.33, 587.33, 0.08, "square", 0.06, 0);
      this.playTone(880, 880, 0.16, "square", 0.06, 0.085);
    }

    playCrash() {
      this.playTone(220, 75, 0.22, "sawtooth", 0.09);
    }
  }

  const sfx = new RetroAudio();

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  let colorMode = localStorage.getItem(STORAGE_THEME) !== "classic";
  let gameState = "ready"; // "ready" | "playing" | "gameover"
  let speed = BASE_SPEED;
  let distance = 0;
  let score = 0;
  let hiScore = Number(localStorage.getItem(STORAGE_HI) || 0);
  let lastMilestone = 0;
  let milestoneFlashTimer = 0;
  let milestoneDisplayScore = 0;
  let biomeIndex = 0;
  let prevBiomeIndex = 0;
  let biomeBlend = 1;
  let biomeBannerTimer = 0;
  let spawnTimer = 45;
  let animTick = 0;
  let lastTimestamp = 0;

  const keys = {
    jumpHeld: false,
    duckHeld: false,
  };

  // Dragon object
  const dragon = {
    x: 66,
    y: GROUND_Y - DRAGON_IDLE.length * PX,
    vy: 0,
    onGround: true,
    ducking: false,
    width: DRAGON_IDLE[0].length * PX,
    height: DRAGON_IDLE.length * PX,
  };

  // World entities
  let obstacles = [];
  let clouds = [];
  let landmarks = [];
  let pebbles = [];
  let weatherParticles = [];
  let particles = [];

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function lerpHex(hexA, hexB, t) {
    if (t >= 1) return hexB;
    if (t <= 0) return hexA;
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function getPalette() {
    const modeKey = colorMode ? "color" : "classic";
    const prevBiome = BIOMES[prevBiomeIndex];
    const currBiome = BIOMES[biomeIndex];
    const prevEnv = prevBiome[modeKey];
    const currEnv = currBiome[modeKey];
    const prevSprites = SPRITE_PALETTES[modeKey][prevBiome.dark ? "dark" : "light"];
    const sprites = SPRITE_PALETTES[modeKey][currBiome.dark ? "dark" : "light"];

    return {
      ...sprites,
      text: lerpHex(prevSprites.text, sprites.text, biomeBlend),
      textMuted: lerpHex(prevSprites.textMuted, sprites.textMuted, biomeBlend),
      bg: lerpHex(prevEnv.bg, currEnv.bg, biomeBlend),
      ground: lerpHex(prevEnv.ground, currEnv.ground, biomeBlend),
      pebble: lerpHex(prevEnv.pebble, currEnv.pebble, biomeBlend),
      cloud: lerpHex(prevEnv.cloud, currEnv.cloud, biomeBlend),
      hill: lerpHex(prevEnv.hill, currEnv.hill, biomeBlend),
      hillAccent: lerpHex(prevEnv.hillAccent, currEnv.hillAccent, biomeBlend),
      sun: lerpHex(prevEnv.sun, currEnv.sun, biomeBlend),
    };
  }

  function syncThemeUI() {
    const currBiome = BIOMES[biomeIndex];
    document.body.classList.toggle("dark-biome", currBiome.dark);
    biomeLabel.textContent = `Offline Mode · Baby Dragon · ${currBiome.name}`;
    themeLabel.textContent = colorMode ? "Color" : "Classic";
    muteLabel.textContent = sfx.muted ? "Sound: Off" : "Sound: On";
  }

  function drawSprite(matrix, x, y, palette) {
    const startX = Math.round(x);
    const startY = Math.round(y);
    for (let row = 0; row < matrix.length; row++) {
      const line = matrix[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === ".") continue;
        const fill = palette[ch];
        if (!fill) continue;
        ctx.fillStyle = fill;
        ctx.fillRect(startX + col * PX, startY + row * PX, PX, PX);
      }
    }
  }

  function formatScore(val) {
    return String(Math.min(99999, Math.floor(val))).padStart(5, "0");
  }

  function initEnvironment() {
    clouds = [
      { x: 180, y: 48, w: 48, speedFactor: 0.18 },
      { x: 460, y: 72, w: 60, speedFactor: 0.14 },
      { x: 760, y: 38, w: 42, speedFactor: 0.22 },
    ];

    landmarks = [
      { x: 70, w: 170, h: 42, variant: 0, speedFactor: 0.26 },
      { x: 290, w: 130, h: 56, variant: 1, speedFactor: 0.26 },
      { x: 510, w: 200, h: 48, variant: 2, speedFactor: 0.26 },
      { x: 770, w: 150, h: 62, variant: 0, speedFactor: 0.26 },
    ];

    pebbles = [];
    for (let i = 0; i < 28; i++) {
      pebbles.push({
        x: Math.random() * WIDTH,
        y: GROUND_Y + 6 + Math.floor(Math.random() * 4) * 3,
        w: Math.random() < 0.3 ? 6 : 3,
      });
    }

    weatherParticles = [];
    for (let i = 0; i < 26; i++) {
      weatherParticles.push({
        x: Math.random() * WIDTH,
        y: Math.random() * GROUND_Y,
        vx: -0.6 - Math.random() * 0.9,
        vy: 0.7 + Math.random() * 1.1,
        size: i % 3 === 0 ? 3 : 2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnParticles(x, y, count, colorKey = "F") {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: -1.5 - Math.random() * 2.5,
        vy: -0.6 - Math.random() * 2.2,
        life: 16 + Math.random() * 12,
        maxLife: 28,
        colorKey,
      });
    }
  }

  function resetGame() {
    speed = BASE_SPEED;
    distance = 0;
    score = 0;
    lastMilestone = 0;
    milestoneFlashTimer = 0;
    biomeIndex = 0;
    prevBiomeIndex = 0;
    biomeBlend = 1;
    biomeBannerTimer = 0;
    spawnTimer = 42;
    obstacles = [];
    particles = [];
    dragon.y = GROUND_Y - DRAGON_IDLE.length * PX;
    dragon.vy = 0;
    dragon.onGround = true;
    dragon.ducking = false;
    gameState = "playing";
    syncThemeUI();
  }

  // ---------------------------------------------------------------------------
  // Input Actions
  // ---------------------------------------------------------------------------
  function triggerJump() {
    sfx.ensureContext();
    if (gameState === "ready") {
      resetGame();
      dragon.vy = JUMP_VELOCITY;
      dragon.onGround = false;
      sfx.playJump();
      spawnParticles(dragon.x + 24, GROUND_Y - 4, 6, "L");
      return;
    }

    if (gameState === "gameover") {
      resetGame();
      return;
    }

    if (gameState === "playing" && dragon.onGround) {
      dragon.ducking = false;
      dragon.vy = JUMP_VELOCITY;
      dragon.onGround = false;
      sfx.playJump();
      spawnParticles(dragon.x + 24, GROUND_Y - 4, 6, "F");
    }
  }

  function releaseJump() {
    keys.jumpHeld = false;
    if (gameState === "playing" && dragon.vy < -3) {
      dragon.vy *= JUMP_CUT_MULTIPLIER;
    }
  }

  function setDuck(active) {
    keys.duckHeld = active;
    if (gameState !== "playing") return;
    dragon.ducking = active && dragon.onGround;
  }

  // Keyboard listeners
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (!e.repeat) {
        keys.jumpHeld = true;
        triggerJump();
      }
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      setDuck(true);
    } else if (e.code === "KeyM") {
      sfx.toggleMute();
      syncThemeUI();
    } else if (e.code === "Enter" && gameState !== "playing") {
      e.preventDefault();
      triggerJump();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      releaseJump();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      setDuck(false);
    }
  });

  // Pointer / Canvas click & touch
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    keys.jumpHeld = true;
    triggerJump();
  });

  window.addEventListener("pointerup", () => {
    if (keys.jumpHeld) releaseJump();
  });

  // On-screen mobile controls
  touchJump.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    keys.jumpHeld = true;
    triggerJump();
  });
  touchJump.addEventListener("pointerup", (e) => {
    e.preventDefault();
    releaseJump();
  });

  touchDuck.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDuck(true);
  });
  touchDuck.addEventListener("pointerup", (e) => {
    e.preventDefault();
    setDuck(false);
  });
  touchDuck.addEventListener("pointerleave", () => {
    setDuck(false);
  });

  // UI buttons
  muteBtn.addEventListener("click", () => {
    sfx.toggleMute();
    syncThemeUI();
    canvas.focus?.();
  });

  themeBtn.addEventListener("click", () => {
    colorMode = !colorMode;
    localStorage.setItem(STORAGE_THEME, colorMode ? "color" : "classic");
    syncThemeUI();
  });

  // ---------------------------------------------------------------------------
  // Spawning & Collision
  // ---------------------------------------------------------------------------
  function spawnObstacle() {
    const canSpawnBat = score >= 160;
    const roll = Math.random();

    if (canSpawnBat && roll < 0.28) {
      // Three distinct heights: low (jump), mid (jump or duck), high (run/duck safe, jump hits)
      const heights = [GROUND_Y - 38, GROUND_Y - 62, GROUND_Y - 90];
      const y = heights[Math.floor(Math.random() * heights.length)];
      obstacles.push({
        type: "bat",
        x: WIDTH + 24,
        y,
        w: BAT_UP[0].length * PX,
        h: BAT_UP.length * PX,
        speedOffset: (Math.random() - 0.3) * 0.9,
      });
    } else {
      const variants = [SPIRE_SMALL, SPIRE_TALL, SPIRE_DOUBLE];
      if (score > 80) variants.push(SPIRE_TRIPLE);
      const sprite = variants[Math.floor(Math.random() * variants.length)];
      const h = sprite.length * PX;
      const w = sprite[0].length * PX;
      obstacles.push({
        type: "spire",
        sprite,
        x: WIDTH + 24,
        y: GROUND_Y - h,
        w,
        h,
        speedOffset: 0,
      });
    }

    // Gap scales fairly with speed so every jump remains possible
    const minGap = 42 + speed * 3.6;
    const maxGap = minGap + 38;
    spawnTimer = minGap + Math.random() * (maxGap - minGap);
  }

  function getDragonHitboxes() {
    if (dragon.ducking && dragon.onGround) {
      // Low stretched ducking box
      return [
        {
          x: dragon.x + 12,
          y: dragon.y + 8,
          w: 66,
          h: 26,
        },
      ];
    }

    // Two tight hitboxes (head/snout + torso/legs) excluding tail & wing tips
    return [
      {
        x: dragon.x + 26,
        y: dragon.y + 6,
        w: 36,
        h: 22,
      },
      {
        x: dragon.x + 18,
        y: dragon.y + 26,
        w: 32,
        h: 28,
      },
    ];
  }

  function getObstacleHitbox(obs) {
    if (obs.type === "bat") {
      return {
        x: obs.x + 9,
        y: obs.y + 9,
        w: obs.w - 18,
        h: obs.h - 16,
      };
    }
    return {
      x: obs.x + 6,
      y: obs.y + 6,
      w: obs.w - 12,
      h: obs.h - 6,
    };
  }

  function boxesOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // ---------------------------------------------------------------------------
  // Update Loop
  // ---------------------------------------------------------------------------
  function update(dt) {
    animTick += dt;

    if (gameState !== "playing") {
      // Gently drift clouds in idle state
      for (const c of clouds) {
        c.x -= 0.35 * dt;
        if (c.x + c.w < -20) c.x = WIDTH + 30;
      }
      return;
    }

    // Speed ramp & score (~10 pts/sec at base speed, matching Chrome Dino pacing)
    speed = Math.min(MAX_SPEED, speed + SPEED_INCREMENT * dt);
    distance += speed * dt;
    score = Math.floor(distance * 0.025);

    // 100-point milestone chime & flash
    const currentHundred = Math.floor(score / 100);
    if (currentHundred > lastMilestone && score >= 100) {
      lastMilestone = currentHundred;
      milestoneDisplayScore = currentHundred * 100;
      milestoneFlashTimer = 60;
      sfx.playMilestone();
      spawnParticles(dragon.x + 36, dragon.y + 18, 8, "F");
    }
    if (milestoneFlashTimer > 0) {
      milestoneFlashTimer = Math.max(0, milestoneFlashTimer - dt);
    }

    // Biome rotation every BIOME_SCORE_STEP points
    const nextBiomeIndex = Math.floor(score / BIOME_SCORE_STEP) % BIOMES.length;
    if (nextBiomeIndex !== biomeIndex) {
      prevBiomeIndex = biomeIndex;
      biomeIndex = nextBiomeIndex;
      biomeBlend = 0;
      biomeBannerTimer = 110;
      syncThemeUI();
    }
    if (biomeBlend < 1) {
      biomeBlend = Math.min(1, biomeBlend + 0.018 * dt);
    }
    if (biomeBannerTimer > 0) {
      biomeBannerTimer = Math.max(0, biomeBannerTimer - dt);
    }

    // Dragon physics
    const standingHeight = DRAGON_IDLE.length * PX;
    const duckHeight = DRAGON_DUCK_1.length * PX;

    if (!dragon.onGround) {
      const grav = keys.duckHeld ? FAST_FALL_GRAVITY : GRAVITY;
      dragon.vy += grav * dt;
      dragon.y += dragon.vy * dt;

      const targetGroundY = GROUND_Y - standingHeight;
      if (dragon.y >= targetGroundY) {
        dragon.y = targetGroundY;
        dragon.vy = 0;
        dragon.onGround = true;
        dragon.ducking = keys.duckHeld;
        spawnParticles(dragon.x + 26, GROUND_Y - 2, 4, "L");
      }
    } else {
      dragon.ducking = keys.duckHeld;
      dragon.y = dragon.ducking ? GROUND_Y - duckHeight : GROUND_Y - standingHeight;
    }

    // Parallax scrolling
    for (const c of clouds) {
      c.x -= speed * c.speedFactor * dt;
      if (c.x + c.w < -20) {
        c.x = WIDTH + 20 + Math.random() * 80;
        c.y = 30 + Math.random() * 75;
      }
    }

    for (const lm of landmarks) {
      lm.x -= speed * lm.speedFactor * dt;
      if (lm.x + lm.w < -40) {
        lm.x = WIDTH + 30 + Math.random() * 80;
      }
    }

    const activeBiomeId = BIOMES[biomeIndex].id;
    for (const wp of weatherParticles) {
      if (activeBiomeId === "volcano") {
        // Rising embers
        wp.x += (wp.vx * 1.4 - speed * 0.12) * dt;
        wp.y -= (wp.vy * 1.2) * dt;
        if (wp.y < 0 || wp.x < -10) {
          wp.x = Math.random() * (WIDTH + 120);
          wp.y = GROUND_Y - 4;
        }
      } else {
        // Falling snow or drifting forest leaves
        wp.x += (wp.vx - speed * 0.18 + Math.sin(animTick * 0.05 + wp.phase) * 0.4) * dt;
        wp.y += wp.vy * dt;
        if (wp.y > GROUND_Y || wp.x < -10) {
          wp.x = Math.random() * (WIDTH + 120);
          wp.y = -6;
        }
      }
    }

    for (const p of pebbles) {
      p.x -= speed * dt;
      if (p.x + p.w < 0) {
        p.x = WIDTH + Math.random() * 40;
        p.y = GROUND_Y + 6 + Math.floor(Math.random() * 4) * 3;
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 0.08 * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        particles.splice(i, 1);
      }
    }

    // Obstacles
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.x -= (speed + obs.speedOffset) * dt;
      if (obs.x + obs.w < -30) {
        obstacles.splice(i, 1);
      }
    }

    // Collision check
    const dragonBoxes = getDragonHitboxes();
    for (const obs of obstacles) {
      const obsBox = getObstacleHitbox(obs);
      for (const dBox of dragonBoxes) {
        if (boxesOverlap(dBox, obsBox)) {
          gameState = "gameover";
          if (score > hiScore) {
            hiScore = score;
            localStorage.setItem(STORAGE_HI, String(hiScore));
          }
          sfx.playCrash();
          spawnParticles(dragon.x + 36, dragon.y + 20, 12, "F");
          return;
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Render Loop
  // ---------------------------------------------------------------------------
  function drawCloud(x, y, w, color) {
    ctx.fillStyle = color;
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillRect(rx + 6, ry, w - 12, 6);
    ctx.fillRect(rx, ry + 6, w, 9);
    ctx.fillRect(rx + 12, ry - 6, w * 0.45, 6);
  }

  function drawBiomeSky(biomeId, pal) {
    if (biomeId === "desert" || biomeId === "beach" || biomeId === "volcano") {
      // Crisp stepped pixel sun / volcanic moon
      const sx = biomeId === "volcano" ? 730 : 750;
      const sy = 36;
      ctx.fillStyle = pal.sun;
      ctx.fillRect(sx + 6, sy, 18, 3);
      ctx.fillRect(sx + 3, sy + 3, 24, 3);
      ctx.fillRect(sx, sy + 6, 30, 15);
      ctx.fillRect(sx + 3, sy + 21, 24, 3);
      ctx.fillRect(sx + 6, sy + 24, 18, 3);
    }

    if (biomeId === "beach") {
      // Distant turquoise ocean strip & animated pixel wave crests
      const seaY = GROUND_Y - 18;
      ctx.fillStyle = pal.hill;
      ctx.fillRect(0, seaY, WIDTH, 18);

      ctx.fillStyle = pal.hillAccent;
      const waveShift = Math.floor(animTick * 0.7) % 48;
      for (let wx = -waveShift; wx < WIDTH; wx += 48) {
        ctx.fillRect(wx + 6, seaY + 3, 18, 3);
        ctx.fillRect(wx + 24, seaY + 9, 15, 3);
      }
    }
  }

  function drawBiomeLandmark(lm, biomeId, pal) {
    const x = Math.round(lm.x);

    if (biomeId === "plains") {
      const steps = 4;
      const stepH = lm.h / steps;
      for (let i = 0; i < steps; i++) {
        const inset = (steps - 1 - i) * 18;
        const w = Math.max(24, lm.w - inset * 2);
        const y = Math.round(GROUND_Y - (steps - i) * stepH);
        ctx.fillStyle = i === steps - 1 ? pal.hillAccent : pal.hill;
        ctx.fillRect(x + inset, y, w, Math.ceil(stepH));
      }
      return;
    }

    if (biomeId === "forest") {
      // Distant forest canopy ridge + stepped pine tree silhouettes
      ctx.fillStyle = pal.hill;
      ctx.fillRect(x + 12, GROUND_Y - 18, lm.w - 24, 18);
      const treeOffsets = [22, 68, 114];
      for (let t = 0; t < treeOffsets.length; t++) {
        const tx = x + treeOffsets[t];
        if (tx > x + lm.w - 28) break;
        const th = 36 + ((t + lm.variant) % 2) * 12;
        ctx.fillStyle = pal.hill;
        ctx.fillRect(tx + 9, GROUND_Y - 12, 6, 12);
        ctx.fillStyle = pal.hillAccent;
        ctx.fillRect(tx, GROUND_Y - 21, 24, 9);
        ctx.fillRect(tx + 3, GROUND_Y - 30, 18, 9);
        ctx.fillRect(tx + 6, GROUND_Y - th, 12, th - 30);
        ctx.fillRect(tx + 9, GROUND_Y - th - 6, 6, 6);
      }
      return;
    }

    if (biomeId === "desert") {
      // Flat-topped stepped sandstone mesas & dunes
      const h = lm.h + 8;
      ctx.fillStyle = pal.hill;
      ctx.fillRect(x, GROUND_Y - 16, lm.w, 16);
      ctx.fillRect(x + 18, GROUND_Y - 30, lm.w - 36, 14);
      ctx.fillRect(x + 36, GROUND_Y - h, lm.w - 72, h - 30);
      ctx.fillStyle = pal.hillAccent;
      ctx.fillRect(x + 36, GROUND_Y - h, lm.w - 72, 6);
      ctx.fillRect(x + 18, GROUND_Y - 30, 18, 4);
      return;
    }

    if (biomeId === "beach") {
      // Stepped pixel palm trees behind the shoreline
      const px = x + Math.floor(lm.w * 0.4);
      const topY = GROUND_Y - 54;
      ctx.fillStyle = pal.pebble;
      ctx.fillRect(px + 6, GROUND_Y - 33, 6, 15);
      ctx.fillRect(px + 3, GROUND_Y - 45, 6, 12);
      ctx.fillRect(px, topY, 6, 9);
      ctx.fillStyle = pal.hillAccent;
      ctx.fillRect(px - 15, topY - 3, 15, 3);
      ctx.fillRect(px + 6, topY - 3, 18, 3);
      ctx.fillRect(px - 18, topY, 12, 3);
      ctx.fillRect(px + 12, topY, 15, 3);
      ctx.fillRect(px - 6, topY - 6, 18, 3);
      return;
    }

    if (biomeId === "snow") {
      // Tall jagged alpine peaks with stepped snow caps
      const peakH = lm.h + 24;
      const steps = 6;
      const stepH = peakH / steps;
      for (let i = 0; i < steps; i++) {
        const inset = (steps - 1 - i) * 12;
        const w = Math.max(18, lm.w - inset * 2);
        const y = Math.round(GROUND_Y - (steps - i) * stepH);
        ctx.fillStyle = i >= steps - 2 ? pal.hillAccent : pal.hill;
        ctx.fillRect(x + inset, y, w, Math.ceil(stepH));
      }
      return;
    }

    if (biomeId === "volcano") {
      // Steep volcanic cone with glowing magma crater & lava streak
      const peakH = lm.h + 26;
      const steps = 5;
      const stepH = peakH / steps;
      for (let i = 0; i < steps; i++) {
        const inset = (steps - 1 - i) * 11;
        const w = Math.max(28, lm.w - inset * 2);
        const y = Math.round(GROUND_Y - (steps - i) * stepH);
        ctx.fillStyle = pal.hill;
        ctx.fillRect(x + inset, y, w, Math.ceil(stepH));
      }
      const craterW = Math.max(28, lm.w - (steps - 1) * 22);
      const craterX = x + (steps - 1) * 11;
      const craterY = Math.round(GROUND_Y - peakH);
      ctx.fillStyle = pal.hillAccent;
      ctx.fillRect(craterX + 3, craterY, craterW - 6, 5);
      // Lava vein running down slope
      ctx.fillRect(craterX + Math.floor(craterW / 2), craterY + 5, 4, 14);
      ctx.fillRect(craterX + Math.floor(craterW / 2) + 4, craterY + 19, 4, 14);
    }
  }

  function drawBiomeScenery(biomeId, alpha, pal) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawBiomeSky(biomeId, pal);
    for (const lm of landmarks) {
      drawBiomeLandmark(lm, biomeId, pal);
    }
    ctx.restore();
  }

  function drawWeather(biomeId, pal) {
    if (biomeId !== "snow" && biomeId !== "volcano" && biomeId !== "forest") return;

    if (biomeId === "snow") {
      ctx.fillStyle = "#ffffff";
    } else if (biomeId === "volcano") {
      ctx.fillStyle = pal.hillAccent;
    } else {
      ctx.fillStyle = pal.hillAccent;
    }

    for (const wp of weatherParticles) {
      ctx.globalAlpha = biomeId === "forest" ? 0.55 : 0.8;
      ctx.fillRect(Math.round(wp.x), Math.round(wp.y), wp.size, wp.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHUD(pal) {
    const currBiome = BIOMES[biomeIndex];

    // Top-left biome pill inside canvas
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = pal.textMuted;
    ctx.fillText(currBiome.name.toUpperCase(), 20, 18);

    // Brief centered toast when entering a new biome
    if (biomeBannerTimer > 0 && gameState === "playing") {
      const fade = Math.min(1, biomeBannerTimer / 25);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.textAlign = "center";
      ctx.fillStyle = pal.text;
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(`ENTERING ${currBiome.name.toUpperCase()}`, WIDTH / 2, 22);
      ctx.restore();
    }

    // Top-right score & high score
    ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textBaseline = "top";
    ctx.textAlign = "right";

    const rightEdge = WIDTH - 24;
    const scoreY = 18;

    // Blinking score on 100-pt milestone
    const showScore =
      milestoneFlashTimer <= 0 || Math.floor(milestoneFlashTimer / 6) % 2 === 0;
    const displayVal =
      milestoneFlashTimer > 0 ? milestoneDisplayScore : score;

    if (showScore) {
      ctx.fillStyle = pal.text;
      ctx.fillText(formatScore(displayVal), rightEdge, scoreY);
    }

    if (hiScore > 0) {
      ctx.fillStyle = pal.textMuted;
      ctx.fillText(`HI ${formatScore(hiScore)}`, rightEdge - 78, scoreY);
    }
  }

  function drawBanner(pal) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (gameState === "ready") {
      ctx.fillStyle = pal.text;
      ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText("PRESS SPACE OR TAP TO FLY", WIDTH / 2, 108);
      ctx.fillStyle = pal.textMuted;
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText("JUMP OVER OBSIDIAN SPIRES · DUCK UNDER SKY BATS", WIDTH / 2, 134);
      return;
    }

    if (gameState === "gameover") {
      ctx.fillStyle = pal.text;
      ctx.font = 'bold 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText("G A M E   O V E R", WIDTH / 2, 92);

      // Pixel restart icon button
      const bx = WIDTH / 2 - 20;
      const by = 114;
      ctx.fillStyle = pal.ground;
      ctx.fillRect(bx, by, 40, 34);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(bx + 3, by + 3, 34, 28);

      // Circular arrow inside button
      ctx.fillStyle = pal.ground;
      ctx.fillRect(bx + 13, by + 10, 14, 3);
      ctx.fillRect(bx + 10, by + 13, 3, 9);
      ctx.fillRect(bx + 13, by + 22, 14, 3);
      ctx.fillRect(bx + 24, by + 13, 3, 4);
      // Arrowhead
      ctx.fillRect(bx + 23, by + 7, 3, 3);
      ctx.fillRect(bx + 26, by + 10, 3, 3);
      ctx.fillRect(bx + 23, by + 13, 3, 3);

      ctx.fillStyle = pal.textMuted;
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText("Press Space or Tap to Retry", WIDTH / 2, 166);
    }
  }

  function render() {
    const pal = getPalette();
    const prevBiomeId = BIOMES[prevBiomeIndex].id;
    const currBiomeId = BIOMES[biomeIndex].id;

    // Sky background
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Biome landmarks & sky elements (cross-fade smoothly on transitions)
    if (biomeBlend < 1 && prevBiomeId !== currBiomeId) {
      drawBiomeScenery(prevBiomeId, 1 - biomeBlend, pal);
      drawBiomeScenery(currBiomeId, biomeBlend, pal);
    } else {
      drawBiomeScenery(currBiomeId, 1, pal);
    }

    // Clouds & ambient weather
    for (const c of clouds) {
      drawCloud(c.x, c.y, c.w, pal.cloud);
    }
    drawWeather(currBiomeId, pal);

    // Ground horizon line & pebbles
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, GROUND_Y, WIDTH, 3);

    ctx.fillStyle = pal.pebble;
    for (const p of pebbles) {
      ctx.fillRect(Math.round(p.x), p.y, p.w, 3);
    }

    // Obstacles
    const batFrame = Math.floor(animTick / 9) % 2 === 0 ? BAT_UP : BAT_DOWN;
    for (const obs of obstacles) {
      const sprite = obs.type === "bat" ? batFrame : obs.sprite;
      drawSprite(sprite, obs.x, obs.y, pal);
    }

    // Baby Dragon sprite selection
    let dragonSprite = DRAGON_IDLE;
    if (gameState === "gameover") {
      dragonSprite = DRAGON_CRASH;
    } else if (!dragon.onGround) {
      dragonSprite = DRAGON_JUMP;
    } else if (dragon.ducking) {
      dragonSprite = Math.floor(animTick / 6) % 2 === 0 ? DRAGON_DUCK_1 : DRAGON_DUCK_2;
    } else if (gameState === "playing") {
      dragonSprite = Math.floor(animTick / 6) % 2 === 0 ? DRAGON_RUN_1 : DRAGON_RUN_2;
    }

    drawSprite(dragonSprite, dragon.x, dragon.y, pal);

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pal[pt.colorKey] || pal.F;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), PX, PX);
    }
    ctx.globalAlpha = 1;

    drawHUD(pal);
    drawBanner(pal);
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const elapsedMs = Math.min(48, timestamp - lastTimestamp);
    lastTimestamp = timestamp;
    const dt = elapsedMs / (1000 / 60);

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Boot
  initEnvironment();
  syncThemeUI();
  requestAnimationFrame(loop);
})();
