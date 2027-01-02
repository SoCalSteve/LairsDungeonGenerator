/**
 * Lairs random map generator
 *
 * Coordinates:
 *  - Rows:    A–H  (y index 0–7, A = top)
 *  - Columns: 1–6  (x index 0–5, 1 = left)
 *
 * A Cell is [colIndex, rowIndex] (both 0-based).
 * A regular Wall is a canonical pair [Cell, Cell] with the lesser cell first.
 */

export const WIDTH = 6;
export const STD_HEIGHT = 6;
export const DEEP_HEIGHT = 8;
export const ALL_COLUMNS = "ABCDEFGH";

export const MONSTER_TYPES = ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM", "MOB", "HULK", "SAW", "CACTI", "GOB", "HOUND", "CARPET", "BAT", "POT"] as const;
export const TRAP_TYPES = ["PIT", "BLINK", "SWARM", "WALLS", "MAD", "FLARE", "HOWL", "SPORE", "SNARE", "SIREN"] as const;
export const TERRAIN_TYPES = ["CHASM", "FLOOD", "LAVA", "MIST"] as const;
export const BOSS_TYPES = ["BKING", "VOID", "CHRONO", "PEDE"] as const;

export type MonsterType = typeof MONSTER_TYPES[number];
export type TrapType = typeof TRAP_TYPES[number];
export type TerrainType = typeof TERRAIN_TYPES[number];
export type BossType = typeof BOSS_TYPES[number];

export type Cell = readonly [number, number];
export type Wall = readonly [Cell, Cell];

export type FeatureCategory = "START" | "GOAL" | "HAZARD" | "FEATURE";
export type GoalType = "EXIT" | "TREASURE" | "CHALLENGE" | "KEY" | "BOSS" | "BURROW" | "GEAR";
export type HazardType = "MONSTER" | "TRAP" | "TERRAIN";
export type ObjectCategory = FeatureCategory;
export type ObjectSubtype = "START" | GoalType | HazardType | "WARD";
export type ChallengeType = "DART" | "MIRROR" | "OOZE";
export type SpecificType = string;

export const FEATURES = {
  START: ["START"],
  GOAL: ["EXIT", "TREASURE", "CHALLENGE", "KEY", "BOSS", "BURROW", "GEAR"],
  HAZARD: ["MONSTER", "TRAP", "TERRAIN"],
} as const;

export interface MapObject {
  category: ObjectCategory;
  subtype: ObjectSubtype;
  specificType: SpecificType;
  name: string;
}

export type ChestDifficulty = "RANDOM" | "EASY" | "MEDIUM" | "HARD" | "BRUTAL";
export type ChestSpread = "BALANCED" | "SWINGY";
export type FunLevel = "ANY" | "REWARDING" | "BALANCED" | "CRUEL";
export type HazardDifficultyTier = "EASY" | "MEDIUM" | "HARD";
export type HazardSlotPreset = "RANDOM" | HazardDifficultyTier;

/**
 * Single editable difficulty-tier mapping for all Monsters, Traps, and Terrains.
 * Derived from physical card targets/effects, Stage 2 simulator-measured costs, and terrain rules.
 */
export const HAZARD_DIFFICULTY_TIERS: {
  monsters: Record<MonsterType, HazardDifficultyTier>;
  traps: Record<TrapType, HazardDifficultyTier>;
  terrain: Record<TerrainType, HazardDifficultyTier>;
} = {
  monsters: {
    BLOB: "EASY",
    BAT: "EASY",
    MOB: "EASY",
    TANGLETHORN: "EASY",
    CARPET: "MEDIUM",
    AUTOFLAIL: "MEDIUM",
    GOLEM: "MEDIUM",
    HOUND: "MEDIUM",
    POT: "MEDIUM",
    CACTI: "HARD",
    SAW: "HARD",
    GOB: "HARD",
    HULK: "HARD",
  },
  traps: {
    PIT: "EASY",
    SNARE: "EASY",
    SPORE: "EASY",
    SWARM: "MEDIUM",
    HOWL: "MEDIUM",
    MAD: "MEDIUM",
    BLINK: "HARD",
    FLARE: "HARD",
    WALLS: "HARD",
    SIREN: "HARD",
  },
  terrain: {
    MIST: "EASY",
    LAVA: "MEDIUM",
    CHASM: "MEDIUM",
    FLOOD: "HARD",
  },
};

export const HAZARD_SLOT_PRESETS: readonly HazardSlotPreset[] = ["RANDOM", "EASY", "MEDIUM", "HARD"] as const;

export function isHazardSlotPreset(value: string): value is HazardSlotPreset {
  return value === "RANDOM" || value === "EASY" || value === "MEDIUM" || value === "HARD";
}

export function mixPresetSlots(count: number): HazardSlotPreset[] {
  if (count <= 1) return ["MEDIUM"];
  if (count === 2) return ["EASY", "HARD"];
  if (count === 3) return ["EASY", "MEDIUM", "HARD"];
  return ["EASY", "MEDIUM", "MEDIUM", "HARD"];
}

export interface MapFunSummary {
  requested: FunLevel;
  achieved: Exclude<FunLevel, "ANY">;
  score: number;
  payoffs: number;
  fakeouts: number;
  explanation: string;
}
export type ChallengeSelection = "NONE" | "RANDOM" | ChallengeType;
export type WeirdWallSelection = "NONE" | "SECRET" | "PORTCULLIS" | "GATE_KEY" | "RANDOM";
export type WeirdWallType = "SECRET" | "PORTCULLIS" | "GATE" | "VEIL";
export type BossSelection = "NONE" | "RANDOM" | BossType;
export type TerrainSelection = "RANDOM" | "Chasm" | "Flood" | "Lava" | "Mist" | TerrainType;

export interface ChestDifficultyScore {
  cell: Cell;
  name: string;
  distance: number;
  turns: number;
  routeWallPressure: number;
  nearbyEmptyScrounge: number;
  routeHazards: number;
  score: number;
  explanation: string;
}

export interface ChestDifficultySummary {
  requested: ChestDifficulty;
  achieved: ChestDifficulty;
  average: number;
  easiest: number;
  hardest: number;
  spread: number;
  downgraded: boolean;
  notice: string | null;
}

export interface GeneratedMap {
  objects: Map<string, MapObject>;
  walls: Set<string>;
  weirdWalls: Map<string, WeirdWallType>;
  linePaths: Map<string, Cell[]>;
  attempts: number;
  seed: number | null;
  height: number;
  progressionLevel: ProgressionLevel;
  kickstarterEnabled: boolean;
  challengeType: ChallengeSelection;
  terrainEnabled: boolean;
  terrainTypes: string[];
  weirdWallsSelection: WeirdWallSelection;
  bossMonster: BossSelection;
  biggerDungeons: boolean;
  chestDifficulty: ChestDifficulty;
  requestedChestDifficulty: ChestDifficulty;
  chestSpread: ChestSpread;
  chestDifficultyScores: ChestDifficultyScore[];
  chestDifficultySummary: ChestDifficultySummary;
  funLevel: FunLevel;
  funSummary: MapFunSummary;
  blinkGuardedGoals: Map<string, string>;
}

export interface GenerateOptions {
  seed?: number | null;
  monsterTypes?: string[];
  trapTypes?: string[];
  minWalls?: number;
  maxWalls?: number;
  exactWalls?: number | null;
  maxAttempts?: number;
  deeperDungeon?: boolean;
  biggerDungeons?: boolean;
  progressionLevel?: ProgressionLevel;
  kickstarterEnabled?: boolean;
  challengeType?: ChallengeSelection;
  terrainEnabled?: boolean;
  terrainTypes?: string[];
  weirdWalls?: WeirdWallSelection | string;
  bossMonster?: BossSelection | string;
  chestDifficulty?: ChestDifficulty;
  chestSpread?: ChestSpread;
  funLevel?: FunLevel;
}

// ─── Box/Envelope Progression ─────────────────────────────────────────────────

export const PROGRESSION_ORDER = [
  "BASE", "1", "A", "B", "2", "C", "D", "3", "E", "F", "4", "VAULT", "DEEPER",
] as const;
export type ProgressionLevel = typeof PROGRESSION_ORDER[number];

export function progressionLabel(level: ProgressionLevel): string {
  switch (level) {
    case "BASE": return "Base Game";
    case "VAULT": return "Vault";
    case "DEEPER": return "Deeper";
    case "1":
    case "2":
    case "3":
    case "4": return `Box ${level}`;
    default: return `Envelope ${level}`;
  }
}

export function isProgressionAtLeast(level: ProgressionLevel, target: ProgressionLevel): boolean {
  return PROGRESSION_ORDER.indexOf(level) >= PROGRESSION_ORDER.indexOf(target);
}

export type UnlockIntroduction = {
  monsters?: MonsterType[];
  traps?: TrapType[];
  mechanics?: string[];
  challenges?: ChallengeType[];
  note?: string;
};

export const UNLOCK_INTRODUCTIONS: Record<ProgressionLevel, UnlockIntroduction> = {
  BASE: { mechanics: ["Base map generation", "Three monsters", "Three traps", "One exit", "Three chests"] },
  "1": { monsters: ["TANGLETHORN"], mechanics: ["Know-How cubes", "Junk cards", "SCROUNGE rule"] },
  A: { traps: ["BLINK"], mechanics: ["Appraise rule"] },
  B: { mechanics: ["Scavenge rule"] },
  "2": { monsters: ["AUTOFLAIL"], mechanics: ["Drawn cubes", "Adaptation rule"] },
  C: { mechanics: ["Charge rule"] },
  D: { traps: ["SWARM"] },
  "3": { monsters: ["GOLEM"], traps: ["WALLS"], mechanics: ["Guile cubes", "Sneak rule", "Box 3+ hazard choices must be unique"] },
  E: { traps: ["MAD"], mechanics: ["Engaging status"] },
  F: { mechanics: ["Recover rule", "Improvise rule"] },
  "4": { monsters: ["MOB", "HULK"], mechanics: ["Monster Dice rule"] },
  VAULT: {
    monsters: ["SAW", "CACTI", "GOB", "HOUND", "CARPET", "BAT", "POT"],
    traps: ["FLARE", "HOWL", "SPORE", "SNARE", "SIREN"],
    note: "Vault adds additional hazards. Crackpot and Siren’s Sycamore require KSE.",
  },
  DEEPER: { challenges: ["DART", "MIRROR", "OOZE"], mechanics: ["Challenges", "Terrain", "Weird Walls", "Boss Monsters"] },
};

export const STANDARD_VAULT_MONSTERS: MonsterType[] = ["SAW", "CACTI", "GOB", "HOUND", "CARPET", "BAT"];
export const STANDARD_VAULT_TRAPS: TrapType[] = ["FLARE", "HOWL", "SPORE", "SNARE"];
export const KSE_MONSTERS: MonsterType[] = ["POT"];
export const KSE_TRAPS: TrapType[] = ["SIREN"];

export const PROGRESSION_UNLOCKS: Record<ProgressionLevel, { monsters: MonsterType[]; traps: TrapType[] }> = {
  BASE:  { monsters: ["BLOB"], traps: ["PIT"] },
  "1":   { monsters: ["BLOB", "TANGLETHORN"], traps: ["PIT"] },
  A:     { monsters: ["BLOB", "TANGLETHORN"], traps: ["PIT", "BLINK"] },
  B:     { monsters: ["BLOB", "TANGLETHORN"], traps: ["PIT", "BLINK"] },
  "2":   { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "BLINK"] },
  C:     { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "BLINK"] },
  D:     { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "BLINK", "SWARM"] },
  "3":   { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM"], traps: ["PIT", "BLINK", "SWARM", "WALLS"] },
  E:     { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM"], traps: ["PIT", "BLINK", "SWARM", "WALLS", "MAD"] },
  F:     { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM"], traps: ["PIT", "BLINK", "SWARM", "WALLS", "MAD"] },
  "4":   { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM", "MOB", "HULK"], traps: ["PIT", "BLINK", "SWARM", "WALLS", "MAD"] },
  VAULT: { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM", "MOB", "HULK", ...STANDARD_VAULT_MONSTERS, ...KSE_MONSTERS], traps: ["PIT", "BLINK", "SWARM", "WALLS", "MAD", ...STANDARD_VAULT_TRAPS, ...KSE_TRAPS] },
  DEEPER:{ monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL", "GOLEM", "MOB", "HULK", ...STANDARD_VAULT_MONSTERS, ...KSE_MONSTERS], traps: ["PIT", "BLINK", "SWARM", "WALLS", "MAD", ...STANDARD_VAULT_TRAPS, ...KSE_TRAPS] },
};

export function getUnlockedHazards(level: ProgressionLevel, kickstarterEnabled = false): { monsters: MonsterType[]; traps: TrapType[] } {
  const unlocked = PROGRESSION_UNLOCKS[level];
  return {
    monsters: unlocked.monsters.filter(m => kickstarterEnabled || !KSE_MONSTERS.includes(m)),
    traps: unlocked.traps.filter(t => kickstarterEnabled || !KSE_TRAPS.includes(t)),
  };
}

export const CHALLENGE_TYPES = ["DART", "MIRROR", "OOZE"] as const;
export const CHALLENGE_DISPLAY_NAMES: Record<ChallengeType, string> = {
  DART: "Darting Whispers",
  MIRROR: "Mirror Maze",
  OOZE: "Ooze Crossing",
};

export const TERRAIN_DISPLAY_NAMES: Record<string, string> = {
  CHASM: "Chasm",
  FLOOD: "Flood",
  LAVA: "Lava",
  MIST: "Mist",
  SLIME: "Slime",
};

export const BOSS_DISPLAY_NAMES: Record<string, string> = {
  NONE: "None",
  RANDOM: "Random",
  BKING: "Blob King",
  VOID: "Voidlord",
  CHRONO: "Chronoclast",
  PEDE: "Skelepede",
};

export const WEIRD_WALL_DISPLAY_NAMES: Record<string, string> = {
  NONE: "None",
  SECRET: "Secret Door",
  PORTCULLIS: "Portcullis",
  GATE_KEY: "Gate & Key",
  GATE: "Gate",
  VEIL: "Veil",
};

export type FixedComposition = { monsters: [MonsterType, MonsterType, MonsterType]; traps: [TrapType, TrapType, TrapType] };
export const FIXED_COMPOSITIONS: Partial<Record<ProgressionLevel, FixedComposition>> = {
  BASE: { monsters: ["BLOB", "BLOB", "BLOB"], traps: ["PIT", "PIT", "PIT"] },
  "1":  { monsters: ["BLOB", "BLOB", "TANGLETHORN"], traps: ["PIT", "PIT", "PIT"] },
  A:    { monsters: ["BLOB", "BLOB", "TANGLETHORN"], traps: ["PIT", "PIT", "BLINK"] },
  B:    { monsters: ["BLOB", "BLOB", "TANGLETHORN"], traps: ["PIT", "PIT", "BLINK"] },
  "2":  { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "PIT", "BLINK"] },
  C:    { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "PIT", "BLINK"] },
  D:    { monsters: ["BLOB", "TANGLETHORN", "AUTOFLAIL"], traps: ["PIT", "BLINK", "SWARM"] },
};

export const MONSTER_DISPLAY_NAMES: Record<MonsterType, string> = {
  BLOB: "Hungry Blob",
  TANGLETHORN: "Tanglethorn",
  AUTOFLAIL: "Autoflail",
  GOLEM: "Furniture Golem",
  MOB: "Whispering Mob",
  HULK: "Forge Hulk",
  SAW: "Spinblade Scuttler",
  CACTI: "Rootless Cactoid",
  GOB: "Fright Gobbler",
  HOUND: "Gear Hound",
  CARPET: "Devil’s Carpet",
  BAT: "Gloombat",
  POT: "Crackpot",
};

export const TRAP_DISPLAY_NAMES: Record<TrapType, string> = {
  PIT: "Greased Pit",
  BLINK: "Blink Runes",
  SWARM: "Gremling Swarm",
  WALLS: "Crushing Walls",
  MAD: "Maddening Mantle",
  FLARE: "Dazzling Flares",
  HOWL: "Howling Beetles",
  SPORE: "Befuddling Spores",
  SNARE: "Chain Snares",
  SIREN: "Siren’s Sycamore",
};

function fillToCount<T>(base: T[], count: number): T[] {
  const out = [...base];
  let i = 0;
  while (out.length < count && base.length > 0) out.push(base[i++ % base.length]);
  return out.slice(0, count);
}

function randomSample<T>(rng: ReturnType<typeof createRng>, items: readonly T[], count: number): T[] {
  const shuffled = rng.shuffle([...items]);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function defaultMonsterSelection(level: ProgressionLevel, count = 3, kickstarterEnabled = false): MonsterType[] {
  const fixed = FIXED_COMPOSITIONS[level];
  if (fixed) return fillToCount([...fixed.monsters], count);
  const available = getUnlockedHazards(level, kickstarterEnabled).monsters;
  return available.slice(0, count);
}

export function defaultTrapSelection(level: ProgressionLevel, count = 3, kickstarterEnabled = false): TrapType[] {
  const fixed = FIXED_COMPOSITIONS[level];
  if (fixed) return fillToCount([...fixed.traps], count);
  const available = getUnlockedHazards(level, kickstarterEnabled).traps;
  return available.slice(0, count);
}

export function boardProfile(biggerDungeons = false) {
  return biggerDungeons
    ? { height: DEEP_HEIGHT, chestCount: 4, monsterCount: 4, trapCount: 4, minWalls: 20, maxWalls: 25 }
    : { height: STD_HEIGHT, chestCount: 3, monsterCount: 3, trapCount: 3, minWalls: 17, maxWalls: 20 };
}

// ─── Coordinate helpers ───────────────────────────────────────────────────────

export function cellKey(cell: Cell): string { return `${cell[0]},${cell[1]}`; }
export function parseKey(key: string): Cell { const [x, y] = key.split(",").map(Number); return [x, y]; }
export function coord(cell: Cell): string { return `${ALL_COLUMNS[cell[1]]}${cell[0] + 1}`; }
export function parseCoord(text: string, height = STD_HEIGHT): Cell {
  const s = text.trim().toUpperCase();
  const row = ALL_COLUMNS.slice(0, height).indexOf(s[0]);
  const col = parseInt(s.slice(1), 10) - 1;
  if (row === -1 || col < 0 || col >= WIDTH) throw new Error(`Invalid coord: ${text}`);
  return [col, row];
}
export function wallKey(wall: Wall): string { return `${cellKey(wall[0])}|${cellKey(wall[1])}`; }
export function wallName(wall: Wall): string { return `${coord(wall[0])}-${coord(wall[1])}`; }
function cellLess(a: Cell, b: Cell): boolean { return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]); }
export function normalizeWall(a: Cell, b: Cell): Wall { return cellLess(a, b) ? [a, b] : [b, a]; }
function manhattan(a: Cell, b: Cell): number { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
function* orthogonalNeighbors(cell: Cell, height: number): Iterable<Cell> {
  const [x, y] = cell;
  for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as [number, number][]) {
    if (nx >= 0 && nx < WIDTH && ny >= 0 && ny < height) yield [nx, ny];
  }
}
export function allCells(height = STD_HEIGHT): Cell[] {
  const cells: Cell[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < WIDTH; x++) cells.push([x, y]);
  return cells;
}
function allPossibleInternalWalls(height: number): Wall[] {
  const walls: Wall[] = [];
  for (const cell of allCells(height)) {
    const [x, y] = cell;
    if (x + 1 < WIDTH) walls.push(normalizeWall(cell, [x + 1, y]));
    if (y + 1 < height) walls.push(normalizeWall(cell, [x, y + 1]));
  }
  return walls;
}

// ─── Seeded RNG ───────────────────────────────────────────────────────────────

function createRng(seed: number) {
  let s = seed >>> 0;
  return {
    next(): number {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    nextInt(n: number): number { return Math.floor(this.next() * n); },
    shuffle<T>(arr: T[]): T[] { for (let i = arr.length - 1; i > 0; i--) { const j = this.nextInt(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
    randInt(min: number, max: number): number { return min + this.nextInt(max - min + 1); },
  };
}

const TIER_FALLBACK_ORDER: Record<HazardDifficultyTier, HazardDifficultyTier[]> = {
  EASY: ["EASY", "MEDIUM", "HARD"],
  MEDIUM: ["MEDIUM", "EASY", "HARD"],
  HARD: ["HARD", "MEDIUM", "EASY"],
};

/**
 * Resolves per-slot hazard selections (specific IDs or RANDOM / EASY / MEDIUM / HARD presets)
 * into concrete unlocked hazards, avoiding duplicates when required and falling back gracefully
 * if a requested tier runs out of unused unlocked options.
 */
export function resolveHazardSlotSelections<T extends string>(
  slots: readonly string[],
  available: readonly T[],
  tiers: Record<T, HazardDifficultyTier>,
  count: number,
  uniqueRequired: boolean,
  rng: ReturnType<typeof createRng>,
): T[] {
  const availSet = new Set<string>(available);
  const normalizedSlots: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = (slots[i] ?? "RANDOM").toUpperCase();
    normalizedSlots.push(raw);
  }
  const out: (T | null)[] = Array(count).fill(null);
  const used = new Set<string>();

  // Pass 1: lock in explicit specific picks first
  for (let i = 0; i < count; i++) {
    const s = normalizedSlots[i];
    if (!isHazardSlotPreset(s) && availSet.has(s) && (!uniqueRequired || !used.has(s))) {
      out[i] = s as T;
      used.add(s);
    }
  }

  // Pass 2: resolve EASY / MEDIUM / HARD presets with graceful adjacent-tier fallback
  for (let i = 0; i < count; i++) {
    if (out[i] !== null) continue;
    const s = normalizedSlots[i];
    if (s === "EASY" || s === "MEDIUM" || s === "HARD") {
      let picked: T | null = null;
      for (const tier of TIER_FALLBACK_ORDER[s]) {
        const pool = available.filter(item => tiers[item] === tier && (!uniqueRequired || !used.has(item)));
        if (pool.length > 0) {
          picked = pool[rng.nextInt(pool.length)];
          break;
        }
      }
      if (!picked && available.length > 0) {
        const pool = available.filter(item => !uniqueRequired || !used.has(item));
        const fallback = pool.length > 0 ? pool : available;
        picked = fallback[rng.nextInt(fallback.length)];
      }
      if (picked) { out[i] = picked; used.add(picked); }
    }
  }

  // Pass 3: resolve remaining RANDOM / fallback slots
  for (let i = 0; i < count; i++) {
    if (out[i] !== null) continue;
    const pool = available.filter(item => !uniqueRequired || !used.has(item));
    const fallback = pool.length > 0 ? pool : available;
    if (fallback.length > 0) {
      const picked = fallback[rng.nextInt(fallback.length)];
      out[i] = picked;
      used.add(picked);
    }
  }

  return out.filter((x): x is T => x !== null);
}

// ─── Object placement ─────────────────────────────────────────────────────────

function popFreeCell(cells: Cell[], objects: Map<string, MapObject>): Cell {
  while (cells.length > 0) {
    const c = cells.pop()!;
    if (!objects.has(cellKey(c))) return c;
  }
  throw new Error("Not enough empty cells to place all features.");
}

function setObject(objects: Map<string, MapObject>, cell: Cell, obj: MapObject) {
  const k = cellKey(cell);
  if (objects.has(k)) throw new Error(`Cell ${coord(cell)} is already occupied.`);
  objects.set(k, obj);
}

function chooseBoss(bossMonster: BossSelection, kickstarterEnabled: boolean, rng: ReturnType<typeof createRng>): BossSelection {
  if (bossMonster !== "RANDOM") return bossMonster;
  const choices: BossSelection[] = ["BKING", "VOID", "CHRONO"];
  if (kickstarterEnabled) choices.push("PEDE");
  return choices[rng.nextInt(choices.length)];
}

function placeBaseObjects(
  rng: ReturnType<typeof createRng>,
  monsterTypes: string[],
  trapTypes: string[],
  height: number,
  chestCount: number,
  challengeType: ChallengeSelection,
  bossMonster: BossSelection,
  kickstarterEnabled: boolean,
): { objects: Map<string, MapObject>; resolvedBoss: BossSelection } {
  const cells = rng.shuffle(allCells(height));
  const objects = new Map<string, MapObject>();

  setObject(objects, popFreeCell(cells, objects), { category: "START", subtype: "START", specificType: "START", name: "START" });
  setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "EXIT", specificType: "EXIT", name: "EXIT" });
  for (let i = 1; i <= chestCount; i++) setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "TREASURE", specificType: "TREASURE", name: `CHEST ${i}` });

  if (challengeType !== "NONE") {
    const selected = challengeType === "RANDOM" ? CHALLENGE_TYPES[rng.nextInt(CHALLENGE_TYPES.length)] : challengeType;
    setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "CHALLENGE", specificType: selected, name: CHALLENGE_DISPLAY_NAMES[selected] });
  }

  const resolvedBoss = chooseBoss(bossMonster, kickstarterEnabled, rng);
  if (resolvedBoss === "BKING") {
    setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "BOSS", specificType: "BKING", name: "Blob King" });
  } else if (resolvedBoss === "VOID") {
    // Voidlord must be on an interior cell with all 4 orthogonal neighbors free for its 4 Wards & 4 Veils.
    const interior = allCells(height).filter(c =>
      c[0] > 0 && c[0] < WIDTH - 1 && c[1] > 0 && c[1] < height - 1
      && !objects.has(cellKey(c))
      && [...orthogonalNeighbors(c, height)].every(n => !objects.has(cellKey(n)))
    );
    rng.shuffle(interior);
    const bossCell = interior[0];
    if (!bossCell) throw new Error("No interior cell with 4 free neighbors for Voidlord.");
    setObject(objects, bossCell, { category: "GOAL", subtype: "BOSS", specificType: "VOID", name: "Voidlord" });
    for (const n of orthogonalNeighbors(bossCell, height)) {
      setObject(objects, n, { category: "FEATURE", subtype: "WARD", specificType: "WARD", name: "Ward" });
    }
  } else if (resolvedBoss === "CHRONO") {
    setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "BOSS", specificType: "CHRONO", name: "Chronoclast" });
    for (let i = 1; i <= 3; i++) setObject(objects, popFreeCell(cells, objects), { category: "GOAL", subtype: "GEAR", specificType: "GEAR", name: `Gear ${i}` });
  } else if (resolvedBoss === "PEDE") {
    const burrowCells: Cell[] = [];
    for (let i = 1; i <= 3; i++) {
      const cell = popFreeCell(cells, objects);
      burrowCells.push(cell);
      setObject(objects, cell, { category: "GOAL", subtype: "BURROW", specificType: "BURROW", name: `Burrow ${i}` });
    }
    const occupied = burrowCells[rng.nextInt(burrowCells.length)];
    objects.set(cellKey(occupied), { category: "GOAL", subtype: "BURROW", specificType: "PEDE", name: "Skelepede / Burrow" });
  }

  for (const monsterType of monsterTypes) {
    setObject(objects, popFreeCell(cells, objects), {
      category: "HAZARD", subtype: "MONSTER", specificType: monsterType,
      name: MONSTER_DISPLAY_NAMES[monsterType as MonsterType] ?? monsterType,
    });
  }
  for (let i = 0; i < trapTypes.length; i++) {
    const trapType = trapTypes[i];
    const duplicateCount = trapTypes.filter(t => t === trapType).length;
    setObject(objects, popFreeCell(cells, objects), {
      category: "HAZARD", subtype: "TRAP", specificType: trapType,
      name: `${TRAP_DISPLAY_NAMES[trapType as TrapType] ?? trapType}${duplicateCount > 1 ? ` ${i + 1}` : ""}`,
    });
  }

  return { objects, resolvedBoss };
}

function getStartCell(objects: Map<string, MapObject>): Cell {
  for (const [key, obj] of objects) if (obj.category === "START") return parseKey(key);
  throw new Error("No START cell found");
}
function getGoalCells(objects: Map<string, MapObject>): Cell[] {
  const goals: Cell[] = [];
  for (const [key, obj] of objects) if (obj.category === "GOAL") goals.push(parseKey(key));
  return goals;
}
function getCellsBySpecificType(objects: Map<string, MapObject>, specificType: SpecificType): Cell[] {
  const matches: Cell[] = [];
  for (const [key, obj] of objects) if (obj.specificType === specificType) matches.push(parseKey(key));
  return matches;
}
function getBlinkCells(objects: Map<string, MapObject>): Cell[] { return getCellsBySpecificType(objects, "BLINK"); }
function getCrushingWallCells(objects: Map<string, MapObject>): Cell[] { return getCellsBySpecificType(objects, "WALLS"); }
function getWhisperingMobCells(objects: Map<string, MapObject>): Cell[] { return getCellsBySpecificType(objects, "MOB"); }
function getTerrainCells(objects: Map<string, MapObject>): Cell[] {
  const out: Cell[] = [];
  for (const [key, obj] of objects) if (obj.subtype === "TERRAIN") out.push(parseKey(key));
  return out;
}

// ─── Walls ────────────────────────────────────────────────────────────────────

function wallExistsBetween(a: Cell, b: Cell, walls: Set<string>, weirdWalls?: Map<string, WeirdWallType>): boolean {
  const key = wallKey(normalizeWall(a, b));
  if (walls.has(key)) return true;
  // Weird Walls are validated separately as meaningful blockers. For generation/path validation,
  // treat them as openable passages so Gate/Portcullis cut-edges do not make the map impossible.
  // Terrain adjacency is still protected by weirdWallTouchesTerrain().
  return false;
}

function wallIfNeighbor(cell: Cell, dx: number, dy: number, height: number): string | null {
  const [x, y] = cell;
  const next: Cell = [x + dx, y + dy];
  if (next[0] < 0 || next[0] >= WIDTH || next[1] < 0 || next[1] >= height) return null;
  return wallKey(normalizeWall(cell, next));
}
function crushingWallPairs(cell: Cell, height: number): string[][] {
  const west = wallIfNeighbor(cell, -1, 0, height);
  const east = wallIfNeighbor(cell, 1, 0, height);
  const north = wallIfNeighbor(cell, 0, -1, height);
  const south = wallIfNeighbor(cell, 0, 1, height);
  const pairs: string[][] = [];
  if (west && east) pairs.push([west, east]);
  if (north && south) pairs.push([north, south]);
  return pairs;
}
export function crushingWallsPlacementIsValid(objects: Map<string, MapObject>, walls: Set<string>, height: number): boolean {
  for (const cell of getCrushingWallCells(objects)) {
    const pairs = crushingWallPairs(cell, height);
    if (!pairs.some(pair => pair.every(w => walls.has(w)))) return false;
  }
  return true;
}
function blockedSidesForDeadEnd(cell: Cell, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): number {
  const [x, y] = cell;
  let blocked = 0;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as [number, number][]) {
    const neighbor: Cell = [x + dx, y + dy];
    const outside = neighbor[0] < 0 || neighbor[0] >= WIDTH || neighbor[1] < 0 || neighbor[1] >= height;
    if (outside || wallExistsBetween(cell, neighbor, walls, weirdWalls)) blocked++;
  }
  return blocked;
}
export function whisperingMobPlacementIsValid(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): boolean {
  for (const cell of getWhisperingMobCells(objects)) if (blockedSidesForDeadEnd(cell, walls, height, weirdWalls) < 3) return false;
  return true;
}

function placeWalls(rng: ReturnType<typeof createRng>, objects: Map<string, MapObject>, wallCount: number, height: number): Set<string> {
  const allWalls = new Set(allPossibleInternalWalls(height).map(wallKey));
  const start = getStartCell(objects);
  const required = new Set<string>();

  for (const blink of getBlinkCells(objects)) if (manhattan(start, blink) === 1) required.add(wallKey(normalizeWall(start, blink)));
  for (const wallsTrap of getCrushingWallCells(objects)) {
    const pairs = crushingWallPairs(wallsTrap, height);
    if (pairs.length > 0) pairs[rng.nextInt(pairs.length)].forEach(w => required.add(w));
  }

  if (required.size > wallCount) throw new Error(`Required walls (${required.size}) exceed target wall count (${wallCount}).`);
  const remaining = [...allWalls].filter(w => !required.has(w));
  rng.shuffle(remaining);
  const walls = new Set(required);
  for (let i = 0; i < wallCount - required.size && i < remaining.length; i++) walls.add(remaining[i]);
  return walls;
}

function weirdWallTouchesTerrain(wallKeyString: string, objects: Map<string, MapObject>): boolean {
  const [ak, bk] = wallKeyString.split("|");
  return objects.get(ak)?.subtype === "TERRAIN" || objects.get(bk)?.subtype === "TERRAIN";
}

function wallEndpoints(wallKeyString: string): [Cell, Cell] {
  const [ak, bk] = wallKeyString.split("|");
  return [parseKey(ak), parseKey(bk)];
}

function componentFromWithClosedEdges(start: Cell, walls: Set<string>, height: number, closedEdges: Set<string>): Set<string> {
  const seen = new Set<string>([cellKey(start)]);
  const q: Cell[] = [start];
  while (q.length) {
    const current = q.shift()!;
    for (const n of orthogonalNeighbors(current, height)) {
      const edge = wallKey(normalizeWall(current, n));
      if (walls.has(edge) || closedEdges.has(edge)) continue;
      const nk = cellKey(n);
      if (!seen.has(nk)) { seen.add(nk); q.push(n); }
    }
  }
  return seen;
}

function isCutEdge(edge: string, walls: Set<string>, height: number): boolean {
  const [a, b] = wallEndpoints(edge);
  const closed = new Set<string>([edge]);
  return !componentFromWithClosedEdges(a, walls, height, closed).has(cellKey(b));
}

function requiredPocketWalls(pocket: Set<string>, doorEdge: string, height: number): Set<string> {
  const required = new Set<string>();
  for (const key of pocket) {
    const c = parseKey(key);
    for (const n of orthogonalNeighbors(c, height)) {
      const nk = cellKey(n);
      if (pocket.has(nk)) continue;
      const edge = wallKey(normalizeWall(c, n));
      if (edge !== doorEdge) required.add(edge);
    }
  }
  return required;
}

function preserveWallCount(walls: Set<string>, required: Set<string>, targetCount: number, rng: ReturnType<typeof createRng>) {
  if (walls.size <= targetCount) return;
  const removable = [...walls].filter(w => !required.has(w));
  rng.shuffle(removable);
  for (const w of removable) {
    if (walls.size <= targetCount) break;
    walls.delete(w);
  }
}

function hasGoalOrMonster(objects: Map<string, MapObject>, region: Set<string>): boolean {
  for (const key of region) {
    const obj = objects.get(key);
    if (obj?.category === "GOAL" || obj?.subtype === "MONSTER") return true;
  }
  return false;
}

function hasAnyFeature(objects: Map<string, MapObject>, region: Set<string>): boolean {
  for (const key of region) if (objects.has(key)) return true;
  return false;
}

function hasGoal(objects: Map<string, MapObject>, region: Set<string>): boolean {
  for (const key of region) if (objects.get(key)?.category === "GOAL") return true;
  return false;
}

function replaceSetContents(target: Set<string>, source: Set<string>) {
  target.clear();
  for (const value of source) target.add(value);
}

function makePocketShapes(height: number): Cell[][] {
  const shapes: Cell[][] = [];
  for (const c of allCells(height)) shapes.push([c]);
  for (const c of allCells(height)) {
    const [x, y] = c;
    if (x + 1 < WIDTH) shapes.push([c, [x + 1, y]]);
    if (y + 1 < height) shapes.push([c, [x, y + 1]]);
  }
  return shapes;
}

function makeRectangularRegionShapes(height: number, minArea: number, maxArea: number): Cell[][] {
  const shapes: Cell[][] = [];
  for (let w = 1; w <= WIDTH; w++) {
    for (let h = 1; h <= height; h++) {
      const area = w * h;
      if (area < minArea || area > maxArea) continue;
      for (let x = 0; x <= WIDTH - w; x++) {
        for (let y = 0; y <= height - h; y++) {
          const shape: Cell[] = [];
          for (let dx = 0; dx < w; dx++) {
            for (let dy = 0; dy < h; dy++) {
              shape.push([x + dx, y + dy]);
            }
          }
          shapes.push(shape);
        }
      }
    }
  }
  return shapes;
}

type PocketContentRule = "GOAL_OR_MONSTER" | "GOAL" | "ANY_FEATURE";

function pocketMatchesContent(objects: Map<string, MapObject>, pocket: Set<string>, rule: PocketContentRule): boolean {
  if (rule === "GOAL_OR_MONSTER") return hasGoalOrMonster(objects, pocket);
  if (rule === "GOAL") return hasGoal(objects, pocket);
  return hasAnyFeature(objects, pocket);
}

// Secret Door pocket odds. Every candidate used to be shuffled together, which made
// one-space rooms ~27% and left ~88% of two-space rooms with one empty cell, simply
// because there are more two-space candidates. Now each seed picks a bucket up front.
/** Chance that a Secret Door encloses 2 spaces rather than 1. */
export const SECRET_DOOR_TWO_SPACE_CHANCE = 0.5;
/** Chance that a 2-space Secret Door room has both spaces filled (vs exactly one filled). */
export const SECRET_DOOR_BOTH_FILLED_CHANCE = 0.5;

type SecretDoorPocketBucket = "ONE" | "TWO_ONE_FILLED" | "TWO_BOTH_FILLED";

/**
 * Picks the target Secret Door pocket for a map from its seed alone, using a separate
 * RNG stream, so every generation attempt and validation retry for that seed aims at
/** Avalanche hash so consecutive seeds get well-spread values in [0, 1). */
function seedUnitHash(seed: number, salt: number): number {
  let h = (seed ^ salt) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

function chooseSecretDoorPocketPreference(seed: number): SecretDoorPocketBucket {
  // Two independent hashes, so the size and fill decisions do not share a stream.
  if (seedUnitHash(seed, 0x5ec4e7d0) >= SECRET_DOOR_TWO_SPACE_CHANCE) return "ONE";
  return seedUnitHash(seed, 0x1b873593) < SECRET_DOOR_BOTH_FILLED_CHANCE ? "TWO_BOTH_FILLED" : "TWO_ONE_FILLED";
}

function secretDoorPocketBucket(objects: Map<string, MapObject>, shape: Cell[]): SecretDoorPocketBucket {
  if (shape.length === 1) return "ONE";
  const filled = shape.filter(c => objects.has(cellKey(c))).length;
  return filled >= 2 ? "TWO_BOTH_FILLED" : "TWO_ONE_FILLED";
}

/**
 * Orders candidate pockets so the preferred bucket is tried first, then the other
 * buckets, so a Secret Door is still placed whenever the old search would find one.
 * Without a preference the shapes keep their plain shuffled order.
 */
function orderSecretDoorPocketShapes(
  rng: ReturnType<typeof createRng>,
  shapes: Cell[][],
  objects: Map<string, MapObject>,
  preference: SecretDoorPocketBucket | undefined,
): Cell[][] {
  rng.shuffle(shapes);
  if (!preference) return shapes;
  const all: SecretDoorPocketBucket[] = ["ONE", "TWO_ONE_FILLED", "TWO_BOTH_FILLED"];
  const order = [preference, ...all.filter(b => b !== preference)];
  return order.flatMap(bucket => shapes.filter(shape => secretDoorPocketBucket(objects, shape) === bucket));
}

function findForcedPocketWeirdWallPlacement(
  rng: ReturnType<typeof createRng>,
  objects: Map<string, MapObject>,
  regularWalls: Set<string>,
  height: number,
  options: {
    contentRule: PocketContentRule;
    outsideMustBeEmpty?: boolean;
    /** Secret Door only: try this pocket bucket first (see orderSecretDoorPocketShapes). */
    pocketPreference?: SecretDoorPocketBucket;
    forbiddenCells?: Set<string>;
    forbiddenEdges?: Set<string>;
    lockedRegularWalls?: Set<string>;
  },
): { edge: string; required: Set<string>; pocket: Set<string>; outside: Cell; inside: Cell; walls: Set<string> } | null {
  const targetWallCount = regularWalls.size;
  const shapes = orderSecretDoorPocketShapes(rng, makePocketShapes(height), objects, options.pocketPreference);
  const forbiddenCells = options.forbiddenCells ?? new Set<string>();
  const forbiddenEdges = options.forbiddenEdges ?? new Set<string>();
  const lockedRegularWalls = options.lockedRegularWalls ?? new Set<string>();

  for (const shape of shapes) {
    const pocket = new Set(shape.map(cellKey));
    if ([...pocket].some(k => forbiddenCells.has(k))) continue;
    if ([...pocket].some(k => objects.get(k)?.category === "START")) continue;
    if (!pocketMatchesContent(objects, pocket, options.contentRule)) continue;

    const doorOptions: string[] = [];
    for (const key of pocket) {
      const cell = parseKey(key);
      for (const n of orthogonalNeighbors(cell, height)) {
        const nk = cellKey(n);
        if (pocket.has(nk)) continue;
        if (options.outsideMustBeEmpty && objects.has(nk)) continue;
        const edge = wallKey(normalizeWall(cell, n));
        if (forbiddenEdges.has(edge)) continue;
        if (weirdWallTouchesTerrain(edge, objects)) continue;
        doorOptions.push(edge);
      }
    }
    rng.shuffle(doorOptions);

    for (const doorEdge of doorOptions) {
      const tempWalls = new Set(regularWalls);
      tempWalls.delete(doorEdge);
      const req = requiredPocketWalls(pocket, doorEdge, height);
      for (const w of req) tempWalls.add(w);
      const protectedWalls = new Set([...lockedRegularWalls, ...req]);
      preserveWallCount(tempWalls, protectedWalls, targetWallCount, rng);
      if (tempWalls.size !== targetWallCount) continue;
      const [a, b] = wallEndpoints(doorEdge);
      const start = getStartCell(objects);
      const closed = new Set<string>([doorEdge]);
      const startSide = componentFromWithClosedEdges(start, tempWalls, height, closed);
      const aIn = startSide.has(cellKey(a));
      const bIn = startSide.has(cellKey(b));
      if (aIn === bIn) continue;
      const outside = aIn ? a : b;
      const inside = aIn ? b : a;
      const insideRegion = componentFromWithClosedEdges(inside, tempWalls, height, closed);
      if (insideRegion.size !== pocket.size) continue;
      if ([...insideRegion].some(k => !pocket.has(k))) continue;
      if (!pocketMatchesContent(objects, insideRegion, options.contentRule)) continue;
      return { edge: doorEdge, required: req, pocket: insideRegion, outside, inside, walls: tempWalls };
    }
  }
  return null;
}

function findForcedRegionWeirdWallPlacement(
  rng: ReturnType<typeof createRng>,
  objects: Map<string, MapObject>,
  regularWalls: Set<string>,
  height: number,
  options: {
    contentRule: PocketContentRule;
    minRegionSize: number;
    maxRegionSize: number;
    forbiddenCells?: Set<string>;
    forbiddenEdges?: Set<string>;
    lockedRegularWalls?: Set<string>;
  },
): { edge: string; required: Set<string>; region: Set<string>; outside: Cell; inside: Cell; walls: Set<string> } | null {
  const targetWallCount = regularWalls.size;
  const shapes = makeRectangularRegionShapes(height, options.minRegionSize, options.maxRegionSize);
  rng.shuffle(shapes);
  const forbiddenCells = options.forbiddenCells ?? new Set<string>();
  const forbiddenEdges = options.forbiddenEdges ?? new Set<string>();
  const lockedRegularWalls = options.lockedRegularWalls ?? new Set<string>();

  for (const shape of shapes) {
    const region = new Set(shape.map(cellKey));
    if ([...region].some(k => forbiddenCells.has(k))) continue;
    if ([...region].some(k => objects.get(k)?.category === "START")) continue;
    if (!pocketMatchesContent(objects, region, options.contentRule)) continue;

    const doorOptions: string[] = [];
    for (const key of region) {
      const cell = parseKey(key);
      for (const n of orthogonalNeighbors(cell, height)) {
        const nk = cellKey(n);
        if (region.has(nk)) continue;
        const edge = wallKey(normalizeWall(cell, n));
        if (forbiddenEdges.has(edge)) continue;
        if (weirdWallTouchesTerrain(edge, objects)) continue;
        doorOptions.push(edge);
      }
    }
    rng.shuffle(doorOptions);

    for (const doorEdge of doorOptions) {
      const tempWalls = new Set(regularWalls);
      tempWalls.delete(doorEdge);
      const req = requiredPocketWalls(region, doorEdge, height);
      for (const w of req) tempWalls.add(w);
      const protectedWalls = new Set([...lockedRegularWalls, ...req]);
      preserveWallCount(tempWalls, protectedWalls, targetWallCount, rng);
      if (tempWalls.size !== targetWallCount) continue;
      const [a, b] = wallEndpoints(doorEdge);
      const start = getStartCell(objects);
      const closed = new Set<string>([doorEdge]);
      const startSide = componentFromWithClosedEdges(start, tempWalls, height, closed);
      const aIn = startSide.has(cellKey(a));
      const bIn = startSide.has(cellKey(b));
      if (aIn === bIn) continue;
      const outside = aIn ? a : b;
      const inside = aIn ? b : a;
      const insideRegion = componentFromWithClosedEdges(inside, tempWalls, height, closed);
      if (insideRegion.size !== region.size) continue;
      if ([...insideRegion].some(k => !region.has(k))) continue;
      if (!pocketMatchesContent(objects, insideRegion, options.contentRule)) continue;
      return { edge: doorEdge, required: req, region: insideRegion, outside, inside, walls: tempWalls };
    }
  }
  return null;
}

function findSecretDoorPlacement(
  rng: ReturnType<typeof createRng>,
  objects: Map<string, MapObject>,
  regularWalls: Set<string>,
  height: number,
  pocketPreference?: SecretDoorPocketBucket,
): { edge: string; required: Set<string> } | null {
  // Secret Doors card: the enclosed area is 1 or 2 spaces, and "Anything is fair game to hide
  // in the enclosed area, following normal placement rules", so a lone trap is allowed.
  // ANY_FEATURE still requires at least one hidden feature, since an empty pocket hides nothing.
  // The card does not require the space outside the door to be empty, so that is not required.
  const placement = findForcedPocketWeirdWallPlacement(rng, objects, regularWalls, height, {
    contentRule: "ANY_FEATURE",
    pocketPreference,
  });
  if (!placement) return null;
  replaceSetContents(regularWalls, placement.walls);
  return { edge: placement.edge, required: placement.required };
}

export interface GateKeyPlacementMetrics {
  keyCell: Cell;
  gateEdge: string;
  gateOutside: Cell;
  distStartToKey: number;
  distKeyToGate: number;
  distStartToGate: number;
  detour: number;
  forcedHazardScore: number;
  adjacentGuardScore: number;
  alcoveScore: number;
  distanceScore: number;
  detourScore: number;
  score: number;
}

const GATE_KEY_TARGET_SCORES: Record<Exclude<ChestDifficulty, "RANDOM">, { min: number; max: number; center: number }> = {
  EASY: { min: 0, max: 3.0, center: 1.5 },
  MEDIUM: { min: 3.0, max: 6.5, center: 4.75 },
  HARD: { min: 6.5, max: 10.5, center: 8.5 },
  BRUTAL: { min: 10.5, max: Number.POSITIVE_INFINITY, center: 13.0 },
};

export function scoreGateKeyPlacement(
  keyCell: Cell,
  start: Cell,
  gateEdge: string,
  gateOutside: Cell,
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  weirdWalls?: Map<string, WeirdWallType>,
): GateKeyPlacementMetrics {
  const closedWalls = new Set(walls);
  closedWalls.add(gateEdge);

  const distStartToKey = wallAwareDistance(start, keyCell, closedWalls, height, weirdWalls).distance;
  const distKeyToGate = wallAwareDistance(keyCell, gateOutside, closedWalls, height, weirdWalls).distance;
  const distStartToGate = wallAwareDistance(start, gateOutside, closedWalls, height, weirdWalls).distance;
  const detour = Number.isFinite(distStartToKey) && Number.isFinite(distKeyToGate) && Number.isFinite(distStartToGate)
    ? Math.max(0, distStartToKey + distKeyToGate - distStartToGate)
    : 0;

  const startKey = cellKey(start);
  const keyCellKey = cellKey(keyCell);

  const canBypassAll = canReachAvoiding(start, keyCell, closedWalls, height, weirdWalls, c => cellHazardKind(c, objects, startKey, keyCellKey) !== null);
  const mustCrossMonster = !canReachAvoiding(start, keyCell, closedWalls, height, weirdWalls, c => cellHazardKind(c, objects, startKey, keyCellKey) === "MONSTER");
  const mustCrossTrap = !canReachAvoiding(start, keyCell, closedWalls, height, weirdWalls, c => cellHazardKind(c, objects, startKey, keyCellKey) === "TRAP");
  const mustCrossTerrain = !canReachAvoiding(start, keyCell, closedWalls, height, weirdWalls, c => cellHazardKind(c, objects, startKey, keyCellKey) === "TERRAIN");
  const mustCrossCombat = !canReachAvoiding(start, keyCell, closedWalls, height, weirdWalls, c => {
    const kind = cellHazardKind(c, objects, startKey, keyCellKey);
    return kind === "MONSTER" || kind === "TRAP";
  });

  let forcedHazardScore = 0;
  if (mustCrossMonster && mustCrossTrap) forcedHazardScore = 5.5 + (mustCrossTerrain ? 1.0 : 0);
  else if (mustCrossMonster || mustCrossTrap) forcedHazardScore = 3.0 + (mustCrossTerrain ? 1.0 : 0);
  else if (mustCrossCombat) forcedHazardScore = 2.2 + (mustCrossTerrain ? 0.8 : 0);
  else if (mustCrossTerrain) forcedHazardScore = 1.5;
  else if (!canBypassAll) forcedHazardScore = 1.0;

  let adjMonsters = 0;
  let adjTraps = 0;
  for (const n of orthogonalNeighbors(keyCell, height)) {
    if (wallExistsBetween(keyCell, n, closedWalls, weirdWalls)) continue;
    const kind = cellHazardKind(n, objects, startKey, keyCellKey);
    if (kind === "MONSTER") adjMonsters++;
    else if (kind === "TRAP") adjTraps++;
  }
  const adjacentGuardScore = Math.min(2.5, (adjMonsters + adjTraps) * 1.25) + (adjMonsters > 0 && adjTraps > 0 ? 1.5 : 0);

  const blockedSides = blockedSidesForDeadEnd(keyCell, closedWalls, height, weirdWalls);
  const alcoveScore = blockedSides >= 3 ? 2.0 : blockedSides === 2 ? 0.5 : 0;

  const distanceScore = Number.isFinite(distStartToKey) ? Math.min(distStartToKey, 8) * 0.45 : 0;
  const detourScore = Math.min(detour, 10) * 0.55;
  const score = Number((forcedHazardScore + adjacentGuardScore + alcoveScore + distanceScore + detourScore).toFixed(2));

  return {
    keyCell,
    gateEdge,
    gateOutside,
    distStartToKey,
    distKeyToGate,
    distStartToGate,
    detour,
    forcedHazardScore,
    adjacentGuardScore,
    alcoveScore,
    distanceScore,
    detourScore,
    score,
  };
}

export function evaluateMapGateKey(
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  weirdWalls: Map<string, WeirdWallType>,
): GateKeyPlacementMetrics | null {
  let gateEdge: string | null = null;
  for (const [edge, type] of weirdWalls) {
    if (type === "GATE") { gateEdge = edge; break; }
  }
  if (!gateEdge) return null;
  const keyCell = getCellsBySpecificType(objects, "KEY")[0];
  if (!keyCell) return null;
  const start = getStartCell(objects);
  const [a, b] = wallEndpoints(gateEdge);
  const startSide = componentFromWithClosedEdges(start, walls, height, new Set([gateEdge]));
  const aIn = startSide.has(cellKey(a));
  const bIn = startSide.has(cellKey(b));
  if (aIn === bIn) return null;
  const gateOutside = aIn ? a : b;
  return scoreGateKeyPlacement(keyCell, start, gateEdge, gateOutside, objects, walls, height, weirdWalls);
}

function gateKeyFitScore(
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  weirdWalls: Map<string, WeirdWallType>,
  requested: ChestDifficulty,
): number {
  if (requested === "RANDOM") return 0;
  const metrics = evaluateMapGateKey(objects, walls, height, weirdWalls);
  if (!metrics) return 0;
  const target = GATE_KEY_TARGET_SCORES[requested];
  const inRange = metrics.score >= target.min && metrics.score < target.max;
  if (requested === "EASY") {
    const detourPenalty = metrics.detour * 1.25;
    const hazardPenalty = metrics.forcedHazardScore * 1.5;
    return (inRange ? 6 : 0) - Math.abs(metrics.score - target.center) * 1.5 - detourPenalty - hazardPenalty;
  }
  if (requested === "BRUTAL") {
    const bonus = Math.min(metrics.score, 16) * 0.9 + (metrics.forcedHazardScore > 0 ? 3 : 0) + (metrics.alcoveScore >= 2 ? 2 : 0) + Math.min(metrics.detour, 6) * 0.5;
    return (inRange ? 6 : 0) + bonus;
  }
  return (inRange ? 5 : 0) - Math.abs(metrics.score - target.center) * 1.5;
}

function pickGateKeyCandidate(
  rng: ReturnType<typeof createRng>,
  candidates: GateKeyPlacementMetrics[],
  chestDifficulty: ChestDifficulty,
): GateKeyPlacementMetrics | null {
  if (candidates.length === 0) return null;
  if (chestDifficulty === "RANDOM") return candidates[rng.nextInt(candidates.length)];

  const target = GATE_KEY_TARGET_SCORES[chestDifficulty];
  const ranked = [...candidates].sort((a, b) => {
    if (chestDifficulty === "EASY") {
      const aPenalty = a.score + a.detour * 0.6 + a.forcedHazardScore * 1.2;
      const bPenalty = b.score + b.detour * 0.6 + b.forcedHazardScore * 1.2;
      return aPenalty - bPenalty;
    }
    if (chestDifficulty === "BRUTAL") {
      const aVal = a.score + (a.forcedHazardScore > 0 ? 2.5 : 0) + (a.alcoveScore >= 2 ? 1.5 : 0);
      const bVal = b.score + (b.forcedHazardScore > 0 ? 2.5 : 0) + (b.alcoveScore >= 2 ? 1.5 : 0);
      return bVal - aVal;
    }
    const aInRange = a.score >= target.min && a.score < target.max ? 0 : 1;
    const bInRange = b.score >= target.min && b.score < target.max ? 0 : 1;
    if (aInRange !== bInRange) return aInRange - bInRange;
    return Math.abs(a.score - target.center) - Math.abs(b.score - target.center);
  });

  const poolSize = Math.min(ranked.length, chestDifficulty === "EASY" || chestDifficulty === "BRUTAL" ? 2 : 3);
  return ranked[rng.nextInt(poolSize)];
}

function placeWeirdWalls(
  rng: ReturnType<typeof createRng>,
  selection: WeirdWallSelection,
  objects: Map<string, MapObject>,
  regularWalls: Set<string>,
  height: number,
  chestDifficulty: ChestDifficulty = "MEDIUM",
  secretDoorPocketPreference?: SecretDoorPocketBucket,
): Map<string, WeirdWallType> {
  const weird = new Map<string, WeirdWallType>();
  // Voidlord is always surrounded by 4 Veils (one on each orthogonal edge to its 4 Wards).
  const voidCell = getCellsBySpecificType(objects, "VOID")[0];
  if (voidCell) {
    const voidEdges = new Set<string>();
    for (const n of orthogonalNeighbors(voidCell, height)) {
      const ek = wallKey([voidCell, n]);
      voidEdges.add(ek);
      weird.set(ek, "VEIL");
    }
    let removed = 0;
    for (const ek of voidEdges) {
      if (regularWalls.delete(ek)) removed++;
    }
    if (removed > 0) {
      // Restore removed regular walls elsewhere while keeping board connected and respecting special edges
      const allEdges: string[] = [];
      for (let y = 0; y < height; y++) for (let x = 0; x < WIDTH; x++) {
        if (x + 1 < WIDTH) allEdges.push(wallKey([[x, y], [x + 1, y]]));
        if (y + 1 < height) allEdges.push(wallKey([[x, y], [x, y + 1]]));
      }
      const candidates = rng.shuffle(allEdges.filter(e => !regularWalls.has(e) && !voidEdges.has(e)));
      for (const cand of candidates) {
        if (removed <= 0) break;
        regularWalls.add(cand);
        if (isBoardFullyConnected(regularWalls, height, weird)) removed--;
        else regularWalls.delete(cand);
      }
    }
  }
  if (selection === "NONE") return weird;

  if (selection === "SECRET") {
    const placement = findSecretDoorPlacement(rng, objects, regularWalls, height, secretDoorPocketPreference);
    if (!placement || weird.has(placement.edge)) throw new Error("Could not place a Secret Door enclosing 1 or 2 spaces that hide at least one feature.");
    weird.set(placement.edge, "SECRET");
  } else if (selection === "PORTCULLIS") {
    // Portcullises should meaningfully block larger routes, but do not use the Secret Door 1–2 cell pocket rule.
    const forbiddenCells = new Set<string>();
    const lockedRegularWalls = new Set<string>();
    for (let i = 0; i < 3; i++) {
      const placement = findForcedRegionWeirdWallPlacement(rng, objects, regularWalls, height, {
        contentRule: "ANY_FEATURE",
        minRegionSize: 2,
        maxRegionSize: 6,
        forbiddenCells,
        forbiddenEdges: new Set(weird.keys()),
        lockedRegularWalls,
      });
      if (!placement) throw new Error("Could not place three individually meaningful Portcullises.");
      replaceSetContents(regularWalls, placement.walls);
      weird.set(placement.edge, "PORTCULLIS");
      for (const k of placement.region) forbiddenCells.add(k);
      for (const w of placement.required) lockedRegularWalls.add(w);
    }
  } else if (selection === "GATE_KEY") {
    const start = getStartCell(objects);
    const placement = findForcedRegionWeirdWallPlacement(rng, objects, regularWalls, height, {
      contentRule: "GOAL",
      minRegionSize: 3,
      maxRegionSize: 8,
      forbiddenEdges: new Set(weird.keys()),
    });
    if (!placement) throw new Error("Could not place a meaningful Gate & Key with a GOAL behind the Gate.");

    replaceSetContents(regularWalls, placement.walls);
    const tempWeird = new Map(weird);
    tempWeird.set(placement.edge, "GATE");
    if (!isBoardFullyConnected(regularWalls, height, tempWeird)) {
      throw new Error("Board disconnected after Gate placement.");
    }
    const closed = new Set<string>([placement.edge]);
    const wallsWithGateClosed = new Set(regularWalls);
    wallsWithGateClosed.add(placement.edge);
    const startSide = componentFromWithClosedEdges(start, regularWalls, height, closed);
    const allowAdjacentGoals = chestDifficulty === "EASY";
    const existingGoalKeys = new Set(getGoalCells(objects).map(cellKey));
    const free = [...startSide]
      .map(parseKey)
      .filter(c => {
        const ck = cellKey(c);
        if (objects.has(ck) || ck === cellKey(placement.outside)) return false;
        if (!allowAdjacentGoals && [...orthogonalNeighbors(c, height)].some(n => existingGoalKeys.has(cellKey(n)))) return false;
        return true;
      });
    if (free.length === 0) throw new Error("No free cells on START side of Gate.");

    // Single-source BFS maps (O(V) total instead of O(V^2) per attempt)
    const bfsDistances = (origin: Cell): Map<string, number> => {
      const dist = new Map<string, number>([[cellKey(origin), 0]]);
      const q: Cell[] = [origin];
      while (q.length) {
        const cur = q.shift()!;
        const d = dist.get(cellKey(cur))!;
        for (const n of orthogonalNeighbors(cur, height)) {
          if (wallExistsBetween(cur, n, wallsWithGateClosed, weird)) continue;
          const nk = cellKey(n);
          if (!dist.has(nk)) { dist.set(nk, d + 1); q.push(n); }
        }
      }
      return dist;
    };
    const startKey = cellKey(start);
    const bfsReachAvoiding = (isBlocked: (c: Cell) => boolean): Set<string> => {
      const seen = new Set<string>([startKey]);
      const q: Cell[] = [start];
      while (q.length) {
        const cur = q.shift()!;
        for (const n of orthogonalNeighbors(cur, height)) {
          if (wallExistsBetween(cur, n, wallsWithGateClosed, weird)) continue;
          const nk = cellKey(n);
          if (seen.has(nk)) continue;
          seen.add(nk);
          if (!isBlocked(n)) q.push(n);
        }
      }
      return seen;
    };

    const distFromStart = bfsDistances(start);
    const distFromGate = bfsDistances(placement.outside);
    const distStartToGate = distFromStart.get(cellKey(placement.outside)) ?? Number.POSITIVE_INFINITY;
    const reachNoHazard = bfsReachAvoiding(c => cellHazardKind(c, objects, startKey, "") !== null);
    const reachNoMonster = bfsReachAvoiding(c => cellHazardKind(c, objects, startKey, "") === "MONSTER");
    const reachNoTrap = bfsReachAvoiding(c => cellHazardKind(c, objects, startKey, "") === "TRAP");
    const reachNoTerrain = bfsReachAvoiding(c => cellHazardKind(c, objects, startKey, "") === "TERRAIN");
    const reachNoCombat = bfsReachAvoiding(c => {
      const k = cellHazardKind(c, objects, startKey, "");
      return k === "MONSTER" || k === "TRAP";
    });

    rng.shuffle(free);
    const scoredCandidates: GateKeyPlacementMetrics[] = [];
    for (const c of free) {
      const ck = cellKey(c);
      const distStartToKey = distFromStart.get(ck) ?? Number.POSITIVE_INFINITY;
      const distKeyToGate = distFromGate.get(ck) ?? Number.POSITIVE_INFINITY;
      if (!Number.isFinite(distStartToKey) || !Number.isFinite(distKeyToGate)) continue;
      const detour = Number.isFinite(distStartToGate) ? Math.max(0, distStartToKey + distKeyToGate - distStartToGate) : 0;

      const canBypassAll = reachNoHazard.has(ck);
      const mustCrossMonster = !reachNoMonster.has(ck);
      const mustCrossTrap = !reachNoTrap.has(ck);
      const mustCrossTerrain = !reachNoTerrain.has(ck);
      const mustCrossCombat = !reachNoCombat.has(ck);

      let forcedHazardScore = 0;
      if (mustCrossMonster && mustCrossTrap) forcedHazardScore = 5.5 + (mustCrossTerrain ? 1.0 : 0);
      else if (mustCrossMonster || mustCrossTrap) forcedHazardScore = 3.0 + (mustCrossTerrain ? 1.0 : 0);
      else if (mustCrossCombat) forcedHazardScore = 2.2 + (mustCrossTerrain ? 0.8 : 0);
      else if (mustCrossTerrain) forcedHazardScore = 1.5;
      else if (!canBypassAll) forcedHazardScore = 1.0;

      let adjMonsters = 0;
      let adjTraps = 0;
      for (const n of orthogonalNeighbors(c, height)) {
        if (wallExistsBetween(c, n, wallsWithGateClosed, weird)) continue;
        const kind = cellHazardKind(n, objects, startKey, ck);
        if (kind === "MONSTER") adjMonsters++;
        else if (kind === "TRAP") adjTraps++;
      }
      const adjacentGuardScore = Math.min(2.5, (adjMonsters + adjTraps) * 1.25) + (adjMonsters > 0 && adjTraps > 0 ? 1.5 : 0);
      const blockedSides = blockedSidesForDeadEnd(c, wallsWithGateClosed, height, weird);
      const alcoveScore = blockedSides >= 3 ? 2.0 : blockedSides === 2 ? 0.5 : 0;
      const distanceScore = Math.min(distStartToKey, 8) * 0.45;
      const detourScore = Math.min(detour, 10) * 0.55;
      const score = Number((forcedHazardScore + adjacentGuardScore + alcoveScore + distanceScore + detourScore).toFixed(2));

      scoredCandidates.push({
        keyCell: c,
        gateEdge: placement.edge,
        gateOutside: placement.outside,
        distStartToKey,
        distKeyToGate,
        distStartToGate,
        detour,
        forcedHazardScore,
        adjacentGuardScore,
        alcoveScore,
        distanceScore,
        detourScore,
        score,
      });
    }

    // Pick best matching candidate that has a Peril-Rule-valid START -> KEY path with GATE closed
    let chosen: GateKeyPlacementMetrics | null = null;
    const remaining = [...scoredCandidates];
    while (remaining.length > 0) {
      const pick = pickGateKeyCandidate(rng, remaining, chestDifficulty);
      if (!pick) break;
      if (isValidGoalPath(start, pick.keyCell, objects, wallsWithGateClosed, height, weird).valid) {
        chosen = pick;
        break;
      }
      const idx = remaining.indexOf(pick);
      if (idx >= 0) remaining.splice(idx, 1);
    }
    if (!chosen) throw new Error("Could not place the Key on the START side of the Gate with a valid Peril-Rule path.");
    weird.set(placement.edge, "GATE");
    objects.set(cellKey(chosen.keyCell), { category: "GOAL", subtype: "KEY", specificType: "KEY", name: "Key" });
  }
  return weird;
}

function weirdWallsAreMeaningful(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls: Map<string, WeirdWallType>): boolean {
  const start = getStartCell(objects);
  for (const [edge, type] of weirdWalls) {
    if (walls.has(edge)) return false;
    if (weirdWallTouchesTerrain(edge, objects)) return false;
    const [a, b] = wallEndpoints(edge);
    if (type === "VEIL") {
      const oa = objects.get(cellKey(a));
      const ob = objects.get(cellKey(b));
      const okVeil = (oa?.specificType === "VOID" && ob?.specificType === "WARD")
        || (ob?.specificType === "VOID" && oa?.specificType === "WARD");
      if (!okVeil) return false;
      continue;
    }
    const closed = new Set<string>([edge]);
    if (componentFromWithClosedEdges(a, walls, height, closed).has(cellKey(b))) return false;

    if (type === "SECRET") {
      const startSide = componentFromWithClosedEdges(start, walls, height, closed);
      const aIn = startSide.has(cellKey(a));
      const bIn = startSide.has(cellKey(b));
      if (aIn === bIn) return false;
      const inside = aIn ? b : a;
      const pocket = componentFromWithClosedEdges(inside, walls, height, closed);
      if (!(pocket.size === 1 || pocket.size === 2)) return false;
      // Match the Secret Doors card: any feature may be hidden, including a lone trap,
      // and the space outside the door may be occupied.
      if (!hasAnyFeature(objects, pocket)) return false;
      for (const k of pocket) if (objects.get(k)?.category === "START") return false;
    }

    if (type === "PORTCULLIS") {
      const startSide = componentFromWithClosedEdges(start, walls, height, closed);
      const aIn = startSide.has(cellKey(a));
      const bIn = startSide.has(cellKey(b));
      if (aIn === bIn) return false;
      const blockedSide = aIn ? b : a;
      const blockedRegion = componentFromWithClosedEdges(blockedSide, walls, height, closed);
      if (!hasAnyFeature(objects, blockedRegion)) return false;
    }

    if (type === "GATE") {
      const keyCell = getCellsBySpecificType(objects, "KEY")[0];
      if (!keyCell) return false;
      const startSide = componentFromWithClosedEdges(start, walls, height, closed);
      if (!startSide.has(cellKey(keyCell))) return false;
      const aIn = startSide.has(cellKey(a));
      const bIn = startSide.has(cellKey(b));
      if (aIn === bIn) return false;
      const gateStartCell = aIn ? a : b;
      const blockedSide = aIn ? b : a;
      const blockedRegion = componentFromWithClosedEdges(blockedSide, walls, height, closed);
      if (!hasGoal(objects, blockedRegion)) return false;
      const wallsWithGateClosed = new Set(walls);
      wallsWithGateClosed.add(edge);
      if (!Number.isFinite(wallAwareDistance(start, keyCell, wallsWithGateClosed, height, weirdWalls).distance)) return false;
      if (!Number.isFinite(wallAwareDistance(keyCell, gateStartCell, wallsWithGateClosed, height, weirdWalls).distance)) return false;
      if (!isValidGoalPath(start, keyCell, objects, wallsWithGateClosed, height, weirdWalls).valid) return false;
    }
  }
  return true;
}

// ─── Terrain// ─── Terrain ──────────────────────────────────────────────────────────────────

function normalizeTerrainSelection(selection: string, rng: ReturnType<typeof createRng>): string {
  if (!selection || selection === "RANDOM") return TERRAIN_TYPES[rng.nextInt(TERRAIN_TYPES.length)];
  const upper = selection.toUpperCase();
  if (upper === "CHASM") return "CHASM";
  if (upper === "FLOOD") return "FLOOD";
  if (upper === "LAVA") return "LAVA";
  if (upper === "MIST") return "MIST";
  return upper;
}

function terrainAdjacentRuleOk(cell: Cell, terrainType: string, objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls: Map<string, WeirdWallType>): boolean {
  for (const neighbor of orthogonalNeighbors(cell, height)) {
    if (wallExistsBetween(cell, neighbor, walls, weirdWalls)) continue;
    const nObj = objects.get(cellKey(neighbor));
    if (nObj?.subtype !== "TERRAIN") continue;
    if (terrainType === "CHASM" || nObj.specificType === "CHASM") return false;
    if (nObj.specificType !== terrainType) return false;
  }
  return true;
}

function placeTerrain(
  rng: ReturnType<typeof createRng>,
  objects: Map<string, MapObject>,
  walls: Set<string>,
  weirdWalls: Map<string, WeirdWallType>,
  height: number,
  terrainEnabled: boolean,
  terrainSelections: string[],
  bossMonster: BossSelection,
) {
  const terrainToPlace: string[] = [];
  if (bossMonster === "BKING") terrainToPlace.push("SLIME", "SLIME");
  if (terrainEnabled) {
    const normalCount = Math.max(0, (height === DEEP_HEIGHT ? 4 : 3) - (bossMonster === "BKING" ? 2 : 0));
    const resolvedTerrain = resolveHazardSlotSelections<TerrainType>(
      terrainSelections.length ? terrainSelections : Array(normalCount).fill("RANDOM"),
      TERRAIN_TYPES,
      HAZARD_DIFFICULTY_TIERS.terrain,
      normalCount,
      false,
      rng,
    );
    for (const t of resolvedTerrain) terrainToPlace.push(t);
  }

  const blobKingCell = getCellsBySpecificType(objects, "BKING")[0];
  for (const terrainType of terrainToPlace) {
    let candidates = allCells(height).filter(c => !objects.has(cellKey(c)) && terrainAdjacentRuleOk(c, terrainType, objects, walls, height, weirdWalls));
    if (terrainType === "SLIME" && blobKingCell) {
      candidates = candidates.filter(c => manhattan(c, blobKingCell) <= 2);
    }
    // Weird walls cannot directly border terrain.
    candidates = candidates.filter(c => {
      for (const wk of weirdWalls.keys()) {
        const [ak, bk] = wk.split("|");
        if (ak === cellKey(c) || bk === cellKey(c)) return false;
      }
      return true;
    });
    rng.shuffle(candidates);
    const cell = candidates[0];
    if (!cell) throw new Error(`Could not place ${TERRAIN_DISPLAY_NAMES[terrainType] ?? terrainType} terrain.`);
    objects.set(cellKey(cell), { category: "HAZARD", subtype: "TERRAIN", specificType: terrainType, name: TERRAIN_DISPLAY_NAMES[terrainType] ?? terrainType });
  }
}

// ─── Scrounge values ──────────────────────────────────────────────────────────

// House rule: a Secret Door (and other weird walls) is not counted as a Wall piece for scrounge Junk,
// so only regular walls are counted here. Weird walls live in weirdWalls, not in this walls set.
export function calculateScroungeValues(walls: Set<string>, height = STD_HEIGHT): Map<string, number> {
  const scrounge = new Map<string, number>();
  for (const cell of allCells(height)) scrounge.set(cellKey(cell), 0);
  for (const wk of walls) {
    const [ak, bk] = wk.split("|");
    scrounge.set(ak, (scrounge.get(ak) ?? 0) + 1);
    scrounge.set(bk, (scrounge.get(bk) ?? 0) + 1);
  }
  return scrounge;
}

// ─── Connectivity and distances ───────────────────────────────────────────────

function reachableCells(start: Cell, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>, blockedCellKey?: string): Cell[] {
  const visited = new Set<string>([cellKey(start)]);
  const queue: Cell[] = [start];
  while (queue.length) {
    const current = queue.shift()!;
    for (const neighbor of orthogonalNeighbors(current, height)) {
      if (cellKey(neighbor) === blockedCellKey) continue;
      if (wallExistsBetween(current, neighbor, walls, weirdWalls)) continue;
      const nk = cellKey(neighbor);
      if (!visited.has(nk)) { visited.add(nk); queue.push(neighbor); }
    }
  }
  return [...visited].map(parseKey);
}

function isBoardFullyConnected(walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): boolean {
  return reachableCells([0, 0], walls, height, weirdWalls).length === WIDTH * height;
}

function wallAwareDistance(start: Cell, goal: Cell, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>, blockedCellKey?: string): { distance: number; path: Cell[] } {
  const startKey = cellKey(start), goalKey = cellKey(goal);
  const queue: { cell: Cell; path: Cell[] }[] = [{ cell: start, path: [start] }];
  const visited = new Set<string>([startKey]);
  while (queue.length) {
    const cur = queue.shift()!;
    if (cellKey(cur.cell) === goalKey) return { distance: cur.path.length - 1, path: cur.path };
    for (const neighbor of orthogonalNeighbors(cur.cell, height)) {
      if (cellKey(neighbor) === blockedCellKey) continue;
      if (wallExistsBetween(cur.cell, neighbor, walls, weirdWalls)) continue;
      const nk = cellKey(neighbor);
      if (visited.has(nk)) continue;
      visited.add(nk);
      queue.push({ cell: neighbor, path: [...cur.path, neighbor] });
    }
  }
  return { distance: Number.POSITIVE_INFINITY, path: [] };
}

// ─── Special validations ──────────────────────────────────────────────────────

function blinkNotAdjacentToStartRuleIsValid(objects: Map<string, MapObject>, walls: Set<string>): boolean {
  const start = getStartCell(objects);
  for (const blink of getBlinkCells(objects)) if (manhattan(start, blink) === 1 && !wallExistsBetween(start, blink, walls)) return false;
  return true;
}

export function getBlinkGuardedGoals(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): Map<string, string> {
  const guarded = new Map<string, string>();
  const goals = getGoalCells(objects);
  for (const blink of getBlinkCells(objects)) {
    let best: { goalKey: string; distance: number } | null = null;
    for (const goal of goals) {
      const { distance } = wallAwareDistance(blink, goal, walls, height, weirdWalls);
      if (distance <= 2 && (!best || distance < best.distance)) best = { goalKey: cellKey(goal), distance };
    }
    if (best) guarded.set(cellKey(blink), best.goalKey);
  }
  return guarded;
}
export function blinkGuardsGoalRuleIsValid(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): boolean {
  const blinks = getBlinkCells(objects);
  if (!blinks.length) return true;
  const guarded = getBlinkGuardedGoals(objects, walls, height, weirdWalls);
  return blinks.every(blink => guarded.has(cellKey(blink)));
}

function wardsReachableWithoutVoidlord(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): boolean {
  const start = getStartCell(objects);
  const voidCell = getCellsBySpecificType(objects, "VOID")[0];
  const wards = getCellsBySpecificType(objects, "WARD");
  if (!voidCell || !wards.length) return true;
  return wards.every(w => Number.isFinite(wallAwareDistance(start, w, walls, height, weirdWalls, cellKey(voidCell)).distance));
}

// ─── Peril Rule path finding ──────────────────────────────────────────────────

function terrainRegionId(cell: Cell, objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): string {
  const obj = objects.get(cellKey(cell));
  if (obj?.subtype !== "TERRAIN") return cellKey(cell);
  const type = obj.specificType;
  const visited = new Set<string>([cellKey(cell)]);
  const queue: Cell[] = [cell];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const n of orthogonalNeighbors(cur, height)) {
      if (wallExistsBetween(cur, n, walls, weirdWalls)) continue;
      const nk = cellKey(n);
      if (visited.has(nk)) continue;
      const nObj = objects.get(nk);
      if (nObj?.subtype === "TERRAIN" && nObj.specificType === type) { visited.add(nk); queue.push(n); }
    }
  }
  return [...visited].sort().join("+");
}

function hazardCategoryForPathCell(cell: Cell, objects: Map<string, MapObject>, start: Cell, goal: Cell, walls?: Set<string>, height = STD_HEIGHT, weirdWalls?: Map<string, WeirdWallType>): string | null {
  const ck = cellKey(cell);
  if (ck === cellKey(start) || ck === cellKey(goal)) return null;
  const obj = objects.get(ck);
  if (!obj) return null;
  if (obj.subtype === "MONSTER") return "MONSTER";
  if (obj.subtype === "TRAP") return "TRAP";
  if (obj.subtype === "TERRAIN") return `TERRAIN:${walls ? terrainRegionId(cell, objects, walls, height, weirdWalls) : ck}`;
  if (obj.subtype === "BOSS" || obj.specificType === "PEDE") return "MONSTER";
  return null;
}
function hazardSetKey(seen: Set<string>): string { return [...seen].sort().join(","); }
export interface PathValidationSummary {
  valid: boolean;
  counts: Map<string, number>;
  crossedHazards: { subtype: string; name: string }[];
}

export function evaluateGoalPath(
  path: Cell[],
  start: Cell,
  goal: Cell,
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height = STD_HEIGHT,
  weirdWalls?: Map<string, WeirdWallType>,
): PathValidationSummary {
  const counts = new Map<string, number>();
  const crossedHazards: { subtype: string; name: string }[] = [];
  if (path.length === 0) return { valid: false, counts, crossedHazards };

  const startKey = cellKey(start);
  const goalKey = cellKey(goal);
  const seenTerrainRegions = new Set<string>();

  for (const cell of path) {
    const ck = cellKey(cell);
    if (ck === startKey || ck === goalKey) continue;
    const obj = objects.get(ck);
    if (!obj) continue;
    if (obj.category === "HAZARD" || obj.subtype === "BOSS" || obj.specificType === "PEDE") {
      crossedHazards.push({ subtype: obj.subtype, name: obj.name });
    }
    const hz = hazardCategoryForPathCell(cell, objects, start, goal, walls, height, weirdWalls);
    if (!hz) continue;
    if (hz.startsWith("TERRAIN:")) {
      const region = hz.slice("TERRAIN:".length);
      if (!seenTerrainRegions.has(region)) {
        seenTerrainRegions.add(region);
        counts.set("TERRAIN", (counts.get("TERRAIN") ?? 0) + 1);
      }
    } else {
      counts.set(hz, (counts.get(hz) ?? 0) + 1);
    }
  }

  const valid = [...counts.values()].every(n => n <= 1);
  return { valid, counts, crossedHazards };
}

function pathHazardCounts(path: Cell[], objects: Map<string, MapObject>, start: Cell, goal: Cell, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): Map<string, number> {
  return evaluateGoalPath(path, start, goal, objects, walls, height, weirdWalls).counts;
}

export function isValidGoalPath(start: Cell, goal: Cell, objects: Map<string, MapObject>, walls: Set<string>, height = STD_HEIGHT, weirdWalls?: Map<string, WeirdWallType>): { valid: boolean; path: Cell[]; counts: Map<string, number> } {
  const startKey = cellKey(start), goalKey = cellKey(goal);
  type State = { cell: Cell; seenParents: Set<string>; seenTerrainRegions: Set<string>; path: Cell[] };
  const queue: State[] = [{ cell: start, seenParents: new Set(), seenTerrainRegions: new Set(), path: [start] }];
  const visited = new Set<string>([`${startKey}##`]);

  while (queue.length) {
    const current = queue.shift()!;
    if (cellKey(current.cell) === goalKey) return { valid: true, path: current.path, counts: pathHazardCounts(current.path, objects, start, goal, walls, height, weirdWalls) };

    for (const neighbor of orthogonalNeighbors(current.cell, height)) {
      if (wallExistsBetween(current.cell, neighbor, walls, weirdWalls)) continue;
      const nextParents = new Set(current.seenParents);
      const nextTerrainRegions = new Set(current.seenTerrainRegions);
      const hz = hazardCategoryForPathCell(neighbor, objects, start, goal, walls, height, weirdWalls);

      if (hz) {
        if (hz.startsWith("TERRAIN:")) {
          const region = hz.slice("TERRAIN:".length);
          if (!nextTerrainRegions.has(region) && nextParents.has("TERRAIN")) continue;
          nextTerrainRegions.add(region);
          nextParents.add("TERRAIN");
        } else {
          if (nextParents.has(hz)) continue;
          nextParents.add(hz);
        }
      }

      const nk = cellKey(neighbor);
      const stateKey = `${nk}#${hazardSetKey(nextParents)}#${hazardSetKey(nextTerrainRegions)}`;
      if (visited.has(stateKey)) continue;
      visited.add(stateKey);
      queue.push({ cell: neighbor, seenParents: nextParents, seenTerrainRegions: nextTerrainRegions, path: [...current.path, neighbor] });
    }
  }
  return { valid: false, path: [], counts: new Map() };
}

function allGoalsHaveValidPaths(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): { ok: boolean; linePaths: Map<string, Cell[]> } {
  const start = getStartCell(objects);
  const linePaths = new Map<string, Cell[]>();
  let wallsWithGateClosed: Set<string> | null = null;
  if (weirdWalls) {
    for (const [edge, type] of weirdWalls) {
      if (type === "GATE") {
        wallsWithGateClosed = new Set(walls);
        wallsWithGateClosed.add(edge);
        break;
      }
    }
  }
  for (const goal of getGoalCells(objects)) {
    const goalKey = cellKey(goal);
    const goalObj = objects.get(goalKey);
    const effectiveWalls = goalObj?.specificType === "KEY" && wallsWithGateClosed ? wallsWithGateClosed : walls;
    const { valid, path } = isValidGoalPath(start, goal, objects, effectiveWalls, height, weirdWalls);
    linePaths.set(goalKey, path);
    if (!valid) return { ok: false, linePaths };
  }
  return { ok: true, linePaths };
}

function goalsAreNotAdjacent(objects: Map<string, MapObject>, height: number): boolean {
  const goals = getGoalCells(objects);
  const goalKeys = new Set(goals.map(cellKey));
  for (const goal of goals) {
    for (const neighbor of orthogonalNeighbors(goal, height)) {
      if (goalKeys.has(cellKey(neighbor))) return false;
    }
  }
  return true;
}

// ─── Chest difficulty scoring ────────────────────────────────────────────────

function countTurns(path: Cell[]): number {
  let turns = 0, prevDir: string | null = null;
  for (let i = 1; i < path.length; i++) {
    const dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1];
    const dir = `${dx},${dy}`;
    if (prevDir !== null && dir !== prevDir) turns++;
    prevDir = dir;
  }
  return turns;
}
function isEmptyCell(cell: Cell, objects: Map<string, MapObject>): boolean { return !objects.has(cellKey(cell)); }
function routeWallPressure(path: Cell[], objects: Map<string, MapObject>, scrounge: Map<string, number>): number {
  let pressure = 0;
  for (const cell of path) if (isEmptyCell(cell, objects)) pressure += scrounge.get(cellKey(cell)) ?? 0;
  return pressure;
}
function nearbyEmptyScrounge(cell: Cell, objects: Map<string, MapObject>, walls: Set<string>, height: number, scrounge?: Map<string, number>): number {
  const scroungeMap = scrounge ?? calculateScroungeValues(walls, height);
  let total = 0;
  for (const neighbor of orthogonalNeighbors(cell, height)) {
    if (wallExistsBetween(cell, neighbor, walls)) continue;
    if (isEmptyCell(neighbor, objects)) total += scroungeMap.get(cellKey(neighbor)) ?? 0;
  }
  return total;
}
function routeHazardCount(path: Cell[], objects: Map<string, MapObject>, start: Cell, goal: Cell, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): number {
  const counts = pathHazardCounts(path, objects, start, goal, walls, height, weirdWalls);
  return [...counts.values()].reduce((a, b) => a + b, 0);
}

type CellHazardKind = "MONSTER" | "TRAP" | "TERRAIN" | null;

function cellHazardKind(cell: Cell, objects: Map<string, MapObject>, startKey: string, goalKey: string): CellHazardKind {
  const ck = cellKey(cell);
  if (ck === startKey || ck === goalKey) return null;
  const obj = objects.get(ck);
  if (!obj) return null;
  if (obj.subtype === "MONSTER" || obj.subtype === "BOSS" || obj.specificType === "PEDE") return "MONSTER";
  if (obj.subtype === "TRAP") return "TRAP";
  if (obj.subtype === "TERRAIN") return "TERRAIN";
  return null;
}

function canReachAvoiding(
  start: Cell,
  goal: Cell,
  walls: Set<string>,
  height: number,
  weirdWalls: Map<string, WeirdWallType> | undefined,
  isBlocked: (cell: Cell) => boolean,
): boolean {
  const startKey = cellKey(start);
  const goalKey = cellKey(goal);
  if (startKey === goalKey) return true;
  const visited = new Set<string>([startKey]);
  const queue: Cell[] = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const next of orthogonalNeighbors(cur, height)) {
      if (wallExistsBetween(cur, next, walls, weirdWalls)) continue;
      const nk = cellKey(next);
      if (visited.has(nk)) continue;
      if (nk === goalKey) return true;
      if (isBlocked(next)) continue;
      visited.add(nk);
      queue.push(next);
    }
  }
  return false;
}

function minHazardPathStats(
  start: Cell,
  goal: Cell,
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  weirdWalls?: Map<string, WeirdWallType>,
): { minHazards: number; steps: number } {
  const startKey = cellKey(start);
  const goalKey = cellKey(goal);
  const HAZARD_COST = 1000;
  const bestCost = new Map<string, number>([[startKey, 0]]);
  const pq: Array<{ cell: Cell; key: string; cost: number; hazards: number; steps: number }> = [
    { cell: start, key: startKey, cost: 0, hazards: 0, steps: 0 },
  ];

  while (pq.length) {
    let bestIdx = 0;
    for (let i = 1; i < pq.length; i++) if (pq[i].cost < pq[bestIdx].cost) bestIdx = i;
    const cur = pq.splice(bestIdx, 1)[0];
    if (cur.cost > (bestCost.get(cur.key) ?? Infinity)) continue;
    if (cur.key === goalKey) return { minHazards: cur.hazards, steps: cur.steps };

    const curObj = objects.get(cur.key);
    for (const next of orthogonalNeighbors(cur.cell, height)) {
      if (wallExistsBetween(cur.cell, next, walls, weirdWalls)) continue;
      const nk = cellKey(next);
      const kind = cellHazardKind(next, objects, startKey, goalKey);
      let addHazard = 0;
      if (kind === "MONSTER" || kind === "TRAP") {
        addHazard = 1;
      } else if (kind === "TERRAIN") {
        const nextObj = objects.get(nk);
        const sameTerrain = curObj?.subtype === "TERRAIN" && curObj.specificType === nextObj?.specificType;
        if (!sameTerrain) addHazard = 1;
      }
      const nextHazards = cur.hazards + addHazard;
      const nextSteps = cur.steps + 1;
      const nextCost = nextHazards * HAZARD_COST + nextSteps;
      if (nextCost < (bestCost.get(nk) ?? Infinity)) {
        bestCost.set(nk, nextCost);
        pq.push({ cell: next, key: nk, cost: nextCost, hazards: nextHazards, steps: nextSteps });
      }
    }
  }
  return { minHazards: Infinity, steps: Infinity };
}

function findMandatoryBottleneckCells(
  start: Cell,
  goal: Cell,
  referencePath: Cell[],
  walls: Set<string>,
  height: number,
  weirdWalls?: Map<string, WeirdWallType>,
): Cell[] {
  const startKey = cellKey(start);
  const goalKey = cellKey(goal);
  const dominators: Cell[] = [];
  for (const c of referencePath) {
    const ck = cellKey(c);
    if (ck === startKey || ck === goalKey) continue;
    if (!canReachAvoiding(start, goal, walls, height, weirdWalls, (cell) => cellKey(cell) === ck)) {
      dominators.push(c);
    }
  }
  return dominators;
}

function countBlockedSides(cell: Cell, walls: Set<string>, height: number): number {
  let openRegular = 0;
  for (const n of orthogonalNeighbors(cell, height)) {
    if (!wallExistsBetween(cell, n, walls)) openRegular++;
  }
  return 4 - openRegular;
}

function weirdWallGatekeeping(
  start: Cell,
  goalKey: string,
  walls: Set<string>,
  height: number,
  weirdWalls?: Map<string, WeirdWallType>,
): { bonus: number; types: WeirdWallType[] } {
  if (!weirdWalls || weirdWalls.size === 0) return { bonus: 0, types: [] };
  const byType = new Map<WeirdWallType, Set<string>>();
  for (const [edge, type] of weirdWalls) {
    if (!byType.has(type)) byType.set(type, new Set());
    byType.get(type)!.add(edge);
  }
  const gatedTypes: WeirdWallType[] = [];
  let bonus = 0;
  const typeWeight: Record<WeirdWallType, number> = {
    SECRET: 2.0,
    GATE: 2.0,
    PORTCULLIS: 1.5,
    VEIL: 1.5,
  };
  for (const [type, edges] of byType) {
    const comp = componentFromWithClosedEdges(start, walls, height, edges);
    if (!comp.has(goalKey)) {
      gatedTypes.push(type);
      bonus += typeWeight[type];
    }
  }
  return { bonus: Math.min(bonus, 3.0), types: gatedTypes };
}

/**
 * Returns true if the map has a forced start-gauntlet:
 * - any Monster or Trap within <=3 wall-aware steps of Start is a mandatory bottleneck for ALL chests, OR
 * - 2+ hazards within <=3 steps of Start are each mandatory bottlenecks for >=75% of chests, OR
 * - every open neighbor immediately adjacent to Start is a Monster or Trap.
 */
export function hasStartGauntlet(
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  weirdWalls?: Map<string, WeirdWallType>,
): boolean {
  const start = getStartCell(objects);
  const startKey = cellKey(start);
  const chestEntries = Array.from(objects.entries()).filter(([, o]) => o.subtype === "TREASURE");
  if (chestEntries.length === 0) return false;

  // Check if all immediate open neighbors of Start are hazards
  const startNeighbors = Array.from(orthogonalNeighbors(start, height)).filter(n => !wallExistsBetween(start, n, walls, weirdWalls));
  if (startNeighbors.length > 0 && startNeighbors.every(n => {
    const k = cellHazardKind(n, objects, startKey, "");
    return k === "MONSTER" || k === "TRAP";
  })) {
    return true;
  }

  // Shortest-path distances from Start
  const distFromStart = new Map<string, number>([[startKey, 0]]);
  const q: Cell[] = [start];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    const d = distFromStart.get(cellKey(c))!;
    for (const n of orthogonalNeighbors(c, height)) {
      if (wallExistsBetween(c, n, walls, weirdWalls)) continue;
      const nk = cellKey(n);
      if (distFromStart.has(nk)) continue;
      distFromStart.set(nk, d + 1);
      q.push(n);
    }
  }

  let nearMultiShared = 0;
  for (const [hk, obj] of objects) {
    if (obj.subtype !== "MONSTER" && obj.subtype !== "TRAP") continue;
    const d = distFromStart.get(hk);
    if (d === undefined || d < 1 || d > 3) continue;
    let blockedChests = 0;
    for (const [ck] of chestEntries) {
      if (!canReachAvoiding(start, parseKey(ck), walls, height, weirdWalls, (c) => cellKey(c) === hk)) {
        blockedChests++;
      }
    }
    if (blockedChests === chestEntries.length) return true;
    if (blockedChests / chestEntries.length >= 0.75) nearMultiShared++;
  }
  return nearMultiShared >= 2;
}

export function calculateChestDifficultyScores(objects: Map<string, MapObject>, walls: Set<string>, height: number, weirdWalls?: Map<string, WeirdWallType>): ChestDifficultyScore[] {
  const start = getStartCell(objects);
  const startKey = cellKey(start);
  const scrounge = calculateScroungeValues(walls, height);
  const blinkGuarded = getBlinkGuardedGoals(objects, walls, height, weirdWalls);
  const blinkGuardedGoalKeys = new Set<string>(blinkGuarded.values());
  const totalCells = WIDTH * height;

  // Shortest-path BFS tree from Start (wall-aware, ignoring weird walls as passable for exploration tree)
  const distFromStart = new Map<string, number>([[startKey, 0]]);
  const prevFromStart = new Map<string, string | null>([[startKey, null]]);
  const q: Cell[] = [start];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    const ck = cellKey(c);
    const d = distFromStart.get(ck)!;
    for (const n of orthogonalNeighbors(c, height)) {
      if (wallExistsBetween(c, n, walls)) continue;
      const nk = cellKey(n);
      if (distFromStart.has(nk)) continue;
      distFromStart.set(nk, d + 1);
      prevFromStart.set(nk, ck);
      q.push(n);
    }
  }

  const shortestPathKeys = (targetKey: string): string[] => {
    if (!distFromStart.has(targetKey)) return [];
    const p: string[] = [];
    let cur: string | null | undefined = targetKey;
    while (cur) { p.push(cur); cur = prevFromStart.get(cur); }
    return p.reverse();
  };

  // All goals (chests + exit) for main-artery & shared-bottleneck calculation
  const allGoalKeys: string[] = [];
  for (const [k, obj] of objects) {
    if (obj.subtype === "TREASURE" || obj.subtype === "EXIT") allGoalKeys.push(k);
  }
  const goalPaths = new Map<string, Set<string>>();
  const goalHazardDoms = new Map<string, string[]>();
  const domShareCount = new Map<string, number>();

  for (const gk of allGoalKeys) {
    const pKeys = shortestPathKeys(gk);
    goalPaths.set(gk, new Set(pKeys));
    const gCell = parseKey(gk);
    const doms: string[] = [];
    for (const ck of pKeys) {
      if (ck === startKey || ck === gk) continue;
      const hk = cellHazardKind(parseKey(ck), objects, startKey, gk);
      if (!hk) continue;
      if (!canReachAvoiding(start, gCell, walls, height, weirdWalls, (c) => cellKey(c) === ck)) {
        doms.push(ck);
        domShareCount.set(ck, (domShareCount.get(ck) ?? 0) + 1);
      }
    }
    goalHazardDoms.set(gk, doms);
  }

  // Weird-wall sharing: discount a weird wall if it gates ALL goals (start bottleneck)
  const weirdWallGatedGoalCount = new Map<WeirdWallType, number>();
  if (weirdWalls && weirdWalls.size > 0) {
    const byType = new Map<WeirdWallType, Set<string>>();
    for (const [edge, type] of weirdWalls) {
      if (!byType.has(type)) byType.set(type, new Set());
      byType.get(type)!.add(edge);
    }
    for (const [type, edges] of byType) {
      const comp = componentFromWithClosedEdges(start, walls, height, edges);
      let cnt = 0;
      for (const gk of allGoalKeys) if (!comp.has(gk)) cnt++;
      weirdWallGatedGoalCount.set(type, cnt);
    }
  }

  const scale = height === 8 ? 1.2 : 1.0;
  const scores: ChestDifficultyScore[] = [];

  for (const [key, obj] of objects) {
    if (obj.subtype !== "TREASURE") continue;
    const cell = parseKey(key);
    const { valid, path } = isValidGoalPath(start, cell, objects, walls, height, weirdWalls);
    const shortestDist = distFromStart.get(key) ?? Number.POSITIVE_INFINITY;
    const distance = Number.isFinite(shortestDist) ? shortestDist : (valid ? path.length - 1 : Number.POSITIVE_INFINITY);
    const spKeys = shortestPathKeys(key);
    const spCells = spKeys.map(parseKey);
    const turns = spCells.length > 0 ? countTurns(spCells) : (valid ? countTurns(path) : 0);
    const pressure = valid ? routeWallPressure(path, objects, scrounge) : 0;
    const nearby = nearbyEmptyScrounge(cell, objects, walls, height, scrounge);
    const hazards = valid ? routeHazardCount(path, objects, start, cell, walls, height, weirdWalls) : 0;

    if (!valid || !Number.isFinite(distance)) {
      scores.push({ cell, name: obj.name, distance, turns, routeWallPressure: pressure, nearbyEmptyScrounge: nearby, routeHazards: hazards, score: Number.POSITIVE_INFINITY, explanation: "unreachable" });
      continue;
    }

    // Part 1: Exploration depth & path complexity (how late in fog-of-war play this chest is found)
    let closerCount = 0;
    for (const d of distFromStart.values()) if (d < distance) closerCount++;
    const closerFrac = closerCount / totalCells;
    const depthScore = closerFrac * 2.4 + Math.min(distance / scale, 11) * 0.14 + Math.min(turns, 6) * 0.12;

    // Part 2: Off-artery detour & alcove hiddenness (discounts main-route freebies)
    const artery = new Set<string>();
    for (const gk of allGoalKeys) {
      if (gk === key) continue;
      for (const ck of goalPaths.get(gk) ?? []) artery.add(ck);
    }
    let offArtery = distance;
    if (artery.has(key)) {
      offArtery = 0;
    } else if (artery.size > 0) {
      const seen = new Map<string, number>([[key, 0]]);
      const bq: Cell[] = [cell];
      for (let h = 0; h < bq.length; h++) {
        const cur = bq[h];
        const curK = cellKey(cur);
        const cd = seen.get(curK)!;
        if (artery.has(curK)) { offArtery = cd; break; }
        for (const n of orthogonalNeighbors(cur, height)) {
          if (wallExistsBetween(cur, n, walls)) continue;
          const nk = cellKey(n);
          if (seen.has(nk)) continue;
          seen.set(nk, cd + 1);
          bq.push(n);
        }
      }
    }
    const blockedSides = countBlockedSides(cell, walls, height);
    const alcoveScore = blockedSides >= 3 ? 1.35 : blockedSides === 2 ? 0.35 : 0;
    const alcoveLabel = blockedSides >= 3 ? "dead-end" : blockedSides === 2 ? "corner" : "open";
    const branchScore = Math.min(offArtery, 6) * 0.65 + alcoveScore;

    // Part 3: Own-branch mandatory hazards (shared start bottlenecks heavily discounted; avoidable side guards ignored)
    const doms = goalHazardDoms.get(key) ?? [];
    let hazardScore = 0;
    let ownMon = 0, ownTrap = 0, ownTerr = 0, sharedDisc = 0;
    for (const dk of doms) {
      const sh = domShareCount.get(dk) ?? 1;
      const shareMult = sh === 1 ? 1.0 : sh === 2 ? 0.45 : 0.1;
      const hk = cellHazardKind(parseKey(dk), objects, startKey, key);
      const baseW = hk === "MONSTER" ? 3.0 : hk === "TRAP" ? 2.2 : 1.3;
      hazardScore += baseW * shareMult;
      if (sh <= 2) {
        if (hk === "MONSTER") ownMon++;
        else if (hk === "TRAP") ownTrap++;
        else ownTerr++;
      } else {
        sharedDisc++;
      }
    }

    // Non-dominator forced hazard choice (parallel hazard-blocked paths) or bypass detour
    const canBypassAll = canReachAvoiding(start, cell, walls, height, weirdWalls, (c) => cellHazardKind(c, objects, startKey, key) !== null);
    let bypassDetour = 0;
    let forcedChoiceLabel = "";
    if (!canBypassAll && (ownMon + ownTrap + ownTerr) === 0 && sharedDisc === 0) {
      const mustCrossCombat = !canReachAvoiding(start, cell, walls, height, weirdWalls, (c) => {
        const k = cellHazardKind(c, objects, startKey, key);
        return k === "MONSTER" || k === "TRAP";
      });
      hazardScore += mustCrossCombat ? 1.9 : 1.0;
      forcedChoiceLabel = mustCrossCombat ? "forced hazard choice" : "forced terrain";
    } else if (canBypassAll) {
      const { steps: minHazardSteps } = minHazardPathStats(start, cell, objects, walls, height, weirdWalls);
      bypassDetour = Math.max(0, minHazardSteps - distance);
      if (bypassDetour > 0) hazardScore += Math.min(bypassDetour, 5) * 0.25;
    }

    const blinkScore = blinkGuardedGoalKeys.has(key) ? 0.8 : 0;
    hazardScore += blinkScore;

    // Part 4: Weird-wall gatekeeping (discounted if gating all goals)
    const { bonus: rawWeirdBonus, types: gatedWeirdWalls } = weirdWallGatekeeping(start, key, walls, height, weirdWalls);
    let weirdWallScore = 0;
    if (rawWeirdBonus > 0 && gatedWeirdWalls.length > 0) {
      const allShared = gatedWeirdWalls.every(t => (weirdWallGatedGoalCount.get(t) ?? 1) >= allGoalKeys.length);
      weirdWallScore = allShared ? rawWeirdBonus * 0.25 : rawWeirdBonus;
    }

    const score = Number((depthScore + branchScore + hazardScore + weirdWallScore).toFixed(2));

    // Build honest, player-readable explanation
    const parts: string[] = [`dist ${distance} · deep ${Math.round(closerFrac * 100)}%`];
    parts.push(offArtery === 0 ? "on main route" : `off-route +${offArtery}`);
    if (alcoveLabel !== "open") parts.push(alcoveLabel);
    const hBits: string[] = [];
    if (ownMon > 0) hBits.push(`${ownMon} own monster`);
    if (ownTrap > 0) hBits.push(`${ownTrap} own trap`);
    if (ownTerr > 0) hBits.push(`${ownTerr} own terrain`);
    if (forcedChoiceLabel) hBits.push(forcedChoiceLabel);
    if (bypassDetour > 0) hBits.push(`bypass +${bypassDetour}`);
    if (blinkScore > 0) hBits.push("blink");
    if (sharedDisc > 0) hBits.push(`${sharedDisc} shared bottleneck (discounted)`);
    parts.push(hBits.length > 0 ? `${hBits.join(", ")} (+${hazardScore.toFixed(1)})` : "unguarded");
    if (weirdWallScore > 0) parts.push(`${gatedWeirdWalls.map(t => t.toLowerCase()).join("/")} (+${weirdWallScore.toFixed(1)})`);

    const explanation = parts.join(" · ");
    scores.push({ cell, name: obj.name, distance, turns, routeWallPressure: pressure, nearbyEmptyScrounge: nearby, routeHazards: hazards, score, explanation });
  }
  return scores.sort((a, b) => a.name.localeCompare(b.name));
}

function chestScoreStats(scores: ChestDifficultyScore[]) {
  const finiteScores = scores.map(s => s.score).filter(Number.isFinite);
  if (finiteScores.length === 0 || finiteScores.length !== scores.length) return { average: Infinity, easiest: Infinity, hardest: Infinity, spread: Infinity };
  const easiest = Math.min(...finiteScores), hardest = Math.max(...finiteScores);
  const average = finiteScores.reduce((sum, s) => sum + s, 0) / finiteScores.length;
  return { average, easiest, hardest, spread: hardest - easiest };
}
const CHEST_DIFFICULTY_RANK: Record<ChestDifficulty, number> = { RANDOM: 0, EASY: 1, MEDIUM: 2, HARD: 3, BRUTAL: 4 };
export const CHEST_SCORE_RANGES_6X6: Record<Exclude<ChestDifficulty, "RANDOM">, { min: number; max: number }> = {
  EASY: { min: 0, max: 3.2 },
  MEDIUM: { min: 3.2, max: 4.9 },
  HARD: { min: 4.9, max: 6.5 },
  BRUTAL: { min: 6.5, max: Infinity },
};
export const CHEST_SCORE_RANGES_6X8: Record<Exclude<ChestDifficulty, "RANDOM">, { min: number; max: number }> = {
  EASY: { min: 0, max: 2.9 },
  MEDIUM: { min: 2.9, max: 4.2 },
  HARD: { min: 4.2, max: 5.6 },
  BRUTAL: { min: 5.6, max: Infinity },
};
// Backward-compatible default alias (6x6)
export const CHEST_SCORE_RANGES = CHEST_SCORE_RANGES_6X6;

export function getChestScoreRanges(biggerDungeons = false) {
  return biggerDungeons ? CHEST_SCORE_RANGES_6X8 : CHEST_SCORE_RANGES_6X6;
}

const CHEST_EASIEST_FLOORS_6X6: Record<Exclude<ChestDifficulty, "RANDOM">, number> = {
  EASY: 0,
  MEDIUM: 1.0,
  HARD: 2.5,
  BRUTAL: 3.7,
};
const CHEST_EASIEST_FLOORS_6X8: Record<Exclude<ChestDifficulty, "RANDOM">, number> = {
  EASY: 0,
  MEDIUM: 0.9,
  HARD: 1.9,
  BRUTAL: 3.2,
};
function getChestEasiestFloors(biggerDungeons = false) {
  return biggerDungeons ? CHEST_EASIEST_FLOORS_6X8 : CHEST_EASIEST_FLOORS_6X6;
}

const CHEST_SPREAD_LIMITS: Record<Exclude<ChestDifficulty, "RANDOM">, Record<ChestSpread, number>> = {
  EASY: { BALANCED: 3.0, SWINGY: 6.5 },
  MEDIUM: { BALANCED: 3.5, SWINGY: 8.5 },
  HARD: { BALANCED: 4.0, SWINGY: 10.0 },
  BRUTAL: { BALANCED: 4.5, SWINGY: 12.0 },
};

export function chestScoreTier(score: number, biggerDungeons = false): Exclude<ChestDifficulty, "RANDOM"> {
  const ranges = getChestScoreRanges(biggerDungeons);
  if (score >= ranges.BRUTAL.min) return "BRUTAL";
  if (score >= ranges.HARD.min) return "HARD";
  if (score >= ranges.MEDIUM.min) return "MEDIUM";
  return "EASY";
}

function scoreRangeCenter(difficulty: Exclude<ChestDifficulty, "RANDOM">, biggerDungeons = false): number {
  const r = getChestScoreRanges(biggerDungeons)[difficulty];
  return Number.isFinite(r.max) ? (r.min + r.max) / 2 : r.min + 1.3;
}
function chestScoresMatchDifficulty(scores: ChestDifficultyScore[], difficulty: Exclude<ChestDifficulty, "RANDOM">, spreadMode: ChestSpread, startGauntlet = false, biggerDungeons = false): boolean {
  if (startGauntlet) return false;
  const { average, easiest, spread } = chestScoreStats(scores);
  if (!Number.isFinite(average)) return false;
  const range = getChestScoreRanges(biggerDungeons)[difficulty];
  const floors = getChestEasiestFloors(biggerDungeons);
  if (spread > CHEST_SPREAD_LIMITS[difficulty][spreadMode]) return false;
  if (spreadMode === "SWINGY" && spread < 3.0) return false;
  if (average < range.min || average >= range.max) return false;
  return easiest >= floors[difficulty];
}
function achievedChestDifficulty(scores: ChestDifficultyScore[], spreadMode: ChestSpread, biggerDungeons = false): Exclude<ChestDifficulty, "RANDOM"> {
  if (chestScoresMatchDifficulty(scores, "BRUTAL", spreadMode, false, biggerDungeons)) return "BRUTAL";
  if (chestScoresMatchDifficulty(scores, "HARD", spreadMode, false, biggerDungeons)) return "HARD";
  if (chestScoresMatchDifficulty(scores, "MEDIUM", spreadMode, false, biggerDungeons)) return "MEDIUM";
  if (chestScoresMatchDifficulty(scores, "EASY", spreadMode, false, biggerDungeons)) return "EASY";
  const { average, easiest } = chestScoreStats(scores);
  if (!Number.isFinite(average)) return "EASY";
  const ranges = getChestScoreRanges(biggerDungeons);
  const floors = getChestEasiestFloors(biggerDungeons);
  if (average >= ranges.BRUTAL.min && easiest >= floors.BRUTAL) return "BRUTAL";
  if (average >= ranges.HARD.min && easiest >= floors.HARD) return "HARD";
  if (average >= ranges.MEDIUM.min && easiest >= floors.MEDIUM) return "MEDIUM";
  return chestScoreTier(average, biggerDungeons);
}
function candidateChestFitScore(scores: ChestDifficultyScore[], requested: ChestDifficulty, spreadMode: ChestSpread, startGauntlet = false, biggerDungeons = false): number {
  const { average, easiest, spread } = chestScoreStats(scores);
  if (!Number.isFinite(average)) return -Infinity;
  if (requested === "RANDOM") return 0;
  const target = scoreRangeCenter(requested, biggerDungeons);
  const spreadLimit = CHEST_SPREAD_LIMITS[requested][spreadMode];
  const closenessPenalty = Math.abs(average - target) * 4.5;
  const spreadPenalty = Math.max(0, spread - spreadLimit) * 5
    + (spreadMode === "BALANCED" ? spread * 0.9 : Math.max(0, 3.5 - spread) * 3.0 - Math.min(spread, spreadLimit) * 0.4);
  const achievedRank = CHEST_DIFFICULTY_RANK[achievedChestDifficulty(scores, spreadMode, biggerDungeons)];
  const requestedRank = CHEST_DIFFICULTY_RANK[requested];
  const rankPenalty = Math.abs(achievedRank - requestedRank) * 15;
  const exactBonus = chestScoresMatchDifficulty(scores, requested, spreadMode, startGauntlet, biggerDungeons) ? 20 : 0;
  const gauntletPenalty = startGauntlet ? 120 : 0;
  return 150 + exactBonus - closenessPenalty - spreadPenalty - rankPenalty - gauntletPenalty + easiest * 0.25;
}
function chestDifficultySummary(scores: ChestDifficultyScore[], requested: ChestDifficulty, spreadMode: ChestSpread, biggerDungeons = false): ChestDifficultySummary {
  const { average, easiest, hardest, spread } = chestScoreStats(scores);
  const achieved = requested === "RANDOM" ? "RANDOM" : achievedChestDifficulty(scores, spreadMode, biggerDungeons);
  const downgraded = requested !== "RANDOM" && CHEST_DIFFICULTY_RANK[achieved] < CHEST_DIFFICULTY_RANK[requested];
  const notice = downgraded ? `Requested ${requested}, but only ${achieved} chest placement could be satisfied within the generation limit. The map was downgraded.` : null;
  return { requested, achieved, average, easiest, hardest, spread, downgraded, notice };
}

// ─── Fun Scoring (Rewarding vs. Cruel, separate from difficulty) ──────────────

export function funScoreTier(score: number): Exclude<FunLevel, "ANY"> {
  if (score >= 6.5) return "REWARDING";
  if (score >= 3.5) return "BALANCED";
  return "CRUEL";
}

export function calculateMapFunScore(
  objects: Map<string, MapObject>,
  walls: Set<string>,
  height: number,
  requested: FunLevel = "ANY",
): MapFunSummary {
  const start = getStartCell(objects);
  const startKey = cellKey(start);
  const N = WIDTH * height;
  const idx = (c: Cell) => c[1] * WIDTH + c[0];
  const adj: number[][] = Array.from({ length: N }, () => []);
  for (let y = 0; y < height; y++) for (let x = 0; x < WIDTH; x++) {
    const c: Cell = [x, y];
    const ci = idx(c);
    for (const n of orthogonalNeighbors(c, height)) {
      if (!wallExistsBetween(c, n, walls)) adj[ci].push(idx(n));
    }
  }
  const bfs = (src: number, blocked = -1) => {
    const dist = new Int16Array(N).fill(-1);
    const prev = new Int16Array(N).fill(-1);
    if (src === blocked) return { dist, prev };
    dist[src] = 0;
    const q = [src];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      for (const v of adj[u]) {
        if (v === blocked || dist[v] >= 0) continue;
        dist[v] = dist[u] + 1; prev[v] = u; q.push(v);
      }
    }
    return { dist, prev };
  };

  const startIdx = idx(start);
  const fromStart = bfs(startIdx);
  const chestIdxs: number[] = [];
  let exitIdx = -1;
  const hazardList: { ci: number; isTrap: boolean }[] = [];
  for (const [k, obj] of objects) {
    const ci = idx(parseKey(k));
    if (obj.subtype === "TREASURE") chestIdxs.push(ci);
    else if (obj.subtype === "EXIT") exitIdx = ci;
    else if (obj.subtype === "MONSTER") hazardList.push({ ci, isTrap: false });
    else if (obj.subtype === "TRAP") hazardList.push({ ci, isTrap: true });
  }
  const chestSet = new Set(chestIdxs);
  const chestPaths = new Map<number, Set<number>>();
  for (const ch of chestIdxs) {
    const s = new Set<number>();
    let cur = ch;
    while (cur >= 0) { s.add(cur); cur = fromStart.prev[cur]; }
    chestPaths.set(ch, s);
  }

  let raw = 0;
  let payoffs = 0;
  let fakeouts = 0;
  for (const { ci: h, isTrap } of hazardList) {
    const withoutH = bfs(startIdx, h).dist;
    const fromH = bfs(h).dist;
    let behindCells = 0, behindChestClose = false, behindChestFar = false, behindExit = false;
    for (let x = 0; x < N; x++) {
      if (x === h || withoutH[x] >= 0) continue;
      behindCells++;
      if (chestSet.has(x)) {
        if (fromH[x] <= 2) behindChestClose = true;
        else behindChestFar = true;
      }
      if (x === exitIdx && fromH[x] <= 3) behindExit = true;
    }
    let onPathChestClose = false;
    for (const ch of chestIdxs) {
      if (chestPaths.get(ch)!.has(h) && fromH[ch] <= 2) onPathChestClose = true;
    }
    if (behindChestClose || onPathChestClose) {
      raw += 2.2;
      payoffs++;
    } else if (behindChestFar) {
      raw += 1.0;
      payoffs++;
    } else if (behindExit) {
      raw += 0.6;
    } else if (behindCells > 0 || adj[h].length <= 1) {
      raw -= isTrap ? 1.8 : 1.4;
      fakeouts++;
    }
  }
  void startKey;
  const score = Math.max(0, Math.min(10, Number((5.5 + raw).toFixed(2))));
  const achieved = funScoreTier(score);
  const explanation = `${payoffs} hazard ${payoffs === 1 ? "payoff" : "payoffs"} (chest behind hazard) · ${fakeouts} empty-branch ${fakeouts === 1 ? "fake-out" : "fake-outs"}`;
  return { requested, achieved, score, payoffs, fakeouts, explanation };
}

function funMatchesLevel(fun: MapFunSummary, level: FunLevel): boolean {
  if (level === "ANY") return true;
  return fun.achieved === level;
}

function candidateFunFitScore(fun: MapFunSummary, level: FunLevel): number {
  if (level === "ANY") return 0;
  const target = level === "REWARDING" ? 8.0 : level === "BALANCED" ? 5.0 : 2.0;
  const exact = fun.achieved === level ? 14 : 0;
  return exact - Math.abs(fun.score - target) * 3.0;
}

function buildGeneratedMap(objects: Map<string, MapObject>, walls: Set<string>, weirdWalls: Map<string, WeirdWallType>, linePaths: Map<string, Cell[]>, attempts: number, seed: number | null, height: number, progressionLevel: ProgressionLevel, requestedChestDifficulty: ChestDifficulty, chestSpread: ChestSpread, kickstarterEnabled: boolean, challengeType: ChallengeSelection, terrainEnabled: boolean, terrainTypes: string[], weirdWallsSelection: WeirdWallSelection, bossMonster: BossSelection, biggerDungeons: boolean, funLevel: FunLevel = "ANY"): GeneratedMap {
  const chestDifficultyScores = calculateChestDifficultyScores(objects, walls, height, weirdWalls);
  const summary = chestDifficultySummary(chestDifficultyScores, requestedChestDifficulty, chestSpread, biggerDungeons);
  const funSummary = calculateMapFunScore(objects, walls, height, funLevel);
  return { objects, walls, weirdWalls, linePaths, attempts, seed, height, progressionLevel, kickstarterEnabled, challengeType, terrainEnabled, terrainTypes, weirdWallsSelection, bossMonster, biggerDungeons, chestDifficulty: summary.achieved, requestedChestDifficulty, chestSpread, chestDifficultyScores, chestDifficultySummary: summary, funLevel, funSummary, blinkGuardedGoals: getBlinkGuardedGoals(objects, walls, height, weirdWalls) };
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationResult { valid: boolean; errors: string[]; linePaths: Map<string, Cell[]>; }
export function validateMap(objects: Map<string, MapObject>, walls: Set<string>, monsterTypes: string[], trapTypes: string[], minWalls: number, maxWalls: number, height: number, expectedTreasures = 3, weirdWalls: Map<string, WeirdWallType> = new Map(), allowAdjacentGoals = false): ValidationResult {
  const errors: string[] = [];
  let starts = 0, exits = 0, treasures = 0, monsters = 0, traps = 0;
  const placedMonsters: string[] = [], placedTraps: string[] = [];
  for (const obj of objects.values()) {
    if (obj.category === "START") starts++;
    if (obj.subtype === "EXIT") exits++;
    if (obj.subtype === "TREASURE") treasures++;
    if (obj.subtype === "MONSTER") { monsters++; placedMonsters.push(obj.specificType); }
    if (obj.subtype === "TRAP") { traps++; placedTraps.push(obj.specificType); }
  }
  if (starts !== 1) errors.push(`Expected 1 START, found ${starts}.`);
  if (exits !== 1) errors.push(`Expected 1 EXIT, found ${exits}.`);
  if (treasures !== expectedTreasures) errors.push(`Expected ${expectedTreasures} TREASURES, found ${treasures}.`);
  if (monsters !== monsterTypes.length) errors.push(`Expected ${monsterTypes.length} MONSTERS, found ${monsters}.`);
  if (traps !== trapTypes.length) errors.push(`Expected ${trapTypes.length} TRAPS, found ${traps}.`);
  if (JSON.stringify([...monsterTypes].sort()) !== JSON.stringify([...placedMonsters].sort())) errors.push(`Monster type mismatch.`);
  if (JSON.stringify([...trapTypes].sort()) !== JSON.stringify([...placedTraps].sort())) errors.push(`Trap type mismatch.`);
  if (!(minWalls <= walls.size && walls.size <= maxWalls)) errors.push(`Wall count must be between ${minWalls} and ${maxWalls}; found ${walls.size}.`);
  if (!allowAdjacentGoals && !goalsAreNotAdjacent(objects, height)) errors.push("Two GOALS may not be orthogonally adjacent unless Chest Difficulty is Easy.");

  if (!isBoardFullyConnected(walls, height, weirdWalls)) errors.push("Board is not fully connected.");
  if (!blinkNotAdjacentToStartRuleIsValid(objects, walls)) errors.push("A BLINK trap is adjacent to START without a separating wall.");
  if (!blinkGuardsGoalRuleIsValid(objects, walls, height, weirdWalls)) errors.push("Every BLINK trap must guard a GOAL within 2 wall-aware steps.");
  if (!crushingWallsPlacementIsValid(objects, walls, height)) errors.push("Crushing Walls must have left+right walls or top+bottom walls.");
  if (!whisperingMobPlacementIsValid(objects, walls, height, weirdWalls)) errors.push("Whispering Mob must be placed in a dead end with three blocked sides.");
  if (!wardsReachableWithoutVoidlord(objects, walls, height, weirdWalls)) errors.push("Each Ward must be reachable from START without passing through Voidlord.");
  const voidCellCheck = getCellsBySpecificType(objects, "VOID")[0];
  if (voidCellCheck) {
    const voidNeighbors = [...orthogonalNeighbors(voidCellCheck, height)];
    if (voidNeighbors.length !== 4) errors.push("Voidlord must be on an interior space surrounded by 4 Veils and 4 Wards.");
    for (const vn of voidNeighbors) {
      if (objects.get(cellKey(vn))?.specificType !== "WARD") errors.push("Every space beside a Voidlord Veil must contain a Ward.");
      if (weirdWalls.get(wallKey([voidCellCheck, vn])) !== "VEIL") errors.push("Voidlord must be surrounded by 4 Veils.");
    }
  }
  const bkingCellCheck = getCellsBySpecificType(objects, "BKING")[0];
  if (bkingCellCheck) {
    const slimes = getCellsBySpecificType(objects, "SLIME");
    if (slimes.length !== 2 || slimes.some(s => manhattan(s, bkingCellCheck) > 2)) {
      errors.push("Blob King requires 2 Slime tiles within 2 steps (ignoring walls).");
    }
  }

  for (const wk of weirdWalls.keys()) if (weirdWallTouchesTerrain(wk, objects)) errors.push("A Weird Wall is adjacent to Terrain.");
  if (!weirdWallsAreMeaningful(objects, walls, height, weirdWalls)) errors.push("Every Weird Wall must be a meaningful blocker/cut-edge with its required placement rules satisfied.");

  const { ok, linePaths } = allGoalsHaveValidPaths(objects, walls, height, weirdWalls);
  if (!ok) errors.push("At least one GOAL does not have a valid orthogonal path to START under the Peril Rule.");
  return { valid: errors.length === 0, errors, linePaths };
}

// ─── Main generator ───────────────────────────────────────────────────────────

export function generateMap(options: GenerateOptions = {}): GeneratedMap {
  const profile = boardProfile(options.biggerDungeons ?? options.deeperDungeon ?? false);
  const {
    seed = null,
    progressionLevel = "BASE",
    kickstarterEnabled = false,
    biggerDungeons = options.deeperDungeon ?? false,
    challengeType = "NONE",
    monsterTypes = defaultMonsterSelection(progressionLevel, profile.monsterCount, kickstarterEnabled),
    trapTypes = defaultTrapSelection(progressionLevel, profile.trapCount, kickstarterEnabled),
    minWalls = profile.minWalls,
    maxWalls = profile.maxWalls,
    exactWalls = null,
    maxAttempts = 50_000,
    chestDifficulty = "MEDIUM",
    chestSpread = "BALANCED",
    funLevel = "ANY",
    terrainEnabled = false,
    terrainTypes = ["RANDOM", "RANDOM", "RANDOM"],
    weirdWalls = "NONE",
    bossMonster = "NONE",
  } = options;
  const height = profile.height;
  const requestedWeirdSelection = weirdWalls as WeirdWallSelection;
  const bossSelection = bossMonster as BossSelection;
  const allowAdjacentGoals = chestDifficulty === "EASY";

  if (exactWalls !== null && !(minWalls <= exactWalls && exactWalls <= maxWalls)) throw new Error(`exactWalls must be between ${minWalls} and ${maxWalls}.`);
  const unlocked = getUnlockedHazards(progressionLevel, kickstarterEnabled);
  const uniqueRequired = isProgressionAtLeast(progressionLevel, "3");
  const explicitMonsters = monsterTypes.filter(m => !isHazardSlotPreset(m.toUpperCase()));
  const explicitTraps = trapTypes.filter(t => !isHazardSlotPreset(t.toUpperCase()));
  if (uniqueRequired) {
    if (new Set(explicitMonsters).size !== explicitMonsters.length) throw new Error("Box 3+ requires all selected monsters to be unique.");
    if (new Set(explicitTraps).size !== explicitTraps.length) throw new Error("Box 3+ requires all selected traps to be unique.");
  }
  for (const monster of explicitMonsters) if (!unlocked.monsters.includes(monster as MonsterType)) throw new Error(`${monster} is not unlocked at ${progressionLabel(progressionLevel)}.`);
  for (const trap of explicitTraps) if (!unlocked.traps.includes(trap as TrapType)) throw new Error(`${trap} is not unlocked at ${progressionLabel(progressionLevel)}.`);
  if (!isProgressionAtLeast(progressionLevel, "DEEPER")) {
    if (challengeType !== "NONE") throw new Error("Challenges require Deeper.");
    if (terrainEnabled) throw new Error("Terrain requires Deeper.");
    if (requestedWeirdSelection !== "NONE") throw new Error("Weird Walls require Deeper.");
    if (bossSelection !== "NONE") throw new Error("Boss Monsters require Deeper.");
  }
  if (bossSelection === "PEDE" && !kickstarterEnabled) throw new Error("Skelepede requires KSE.");
  if (!["NONE", "SECRET", "PORTCULLIS", "GATE_KEY", "RANDOM"].includes(requestedWeirdSelection)) throw new Error("Unknown Weird Walls selection: " + requestedWeirdSelection + ".");

  const resolvedSeed = seed ?? Math.floor(Math.random() * 2 ** 32);
  const rng = createRng(resolvedSeed);
  const resolvedMonsters: string[] = resolveHazardSlotSelections<MonsterType>(monsterTypes, unlocked.monsters, HAZARD_DIFFICULTY_TIERS.monsters, profile.monsterCount, uniqueRequired, rng);
  const resolvedTraps: string[] = resolveHazardSlotSelections<TrapType>(trapTypes, unlocked.traps, HAZARD_DIFFICULTY_TIERS.traps, profile.trapCount, uniqueRequired, rng);
  // "Random" picks one Weird Wall type once per map from the seed, so the same seed reproduces it.
  const weirdChoices: WeirdWallSelection[] = ["SECRET", "PORTCULLIS", "GATE_KEY"];
  const weirdSelection: WeirdWallSelection = requestedWeirdSelection === "RANDOM"
    ? weirdChoices[rng.nextInt(weirdChoices.length)]
    : requestedWeirdSelection;
  const resolvedBossChoice: BossSelection = chooseBoss(bossSelection, kickstarterEnabled, rng);
  let bestValid: GeneratedMap | null = null;
  let bestFit = -Infinity;
  let validCandidates = 0;
  const needsSearch = chestDifficulty !== "RANDOM" || funLevel !== "ANY";
  const hasBoss = resolvedBossChoice !== "NONE";
  const desiredValidCandidates = !needsSearch ? 1 : hasBoss ? (chestDifficulty === "BRUTAL" ? 60 : 35) : (chestDifficulty === "BRUTAL" ? 260 : 180);
  const minCandidatesBeforeStop = !needsSearch ? 1 : hasBoss ? (chestDifficulty === "BRUTAL" ? 10 : 5) : (chestDifficulty === "BRUTAL" ? 30 : 20);
  const effectiveMinWalls = exactWalls ?? minWalls;
  const effectiveMaxWalls = exactWalls ?? maxWalls;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { objects, resolvedBoss } = placeBaseObjects(rng, resolvedMonsters, resolvedTraps, height, profile.chestCount, challengeType, resolvedBossChoice, kickstarterEnabled);
      if (!allowAdjacentGoals && !goalsAreNotAdjacent(objects, height)) continue;
      const wallCount = exactWalls ?? rng.randInt(minWalls, maxWalls);
      const regularWalls = placeWalls(rng, objects, wallCount, height);
      const weirdWallMap = placeWeirdWalls(rng, weirdSelection, objects, regularWalls, height, chestDifficulty, chooseSecretDoorPocketPreference(resolvedSeed));
      placeTerrain(rng, objects, regularWalls, weirdWallMap, height, terrainEnabled, terrainTypes, resolvedBoss);

      const { valid, linePaths } = validateMap(objects, regularWalls, resolvedMonsters, resolvedTraps, effectiveMinWalls, effectiveMaxWalls, height, profile.chestCount, weirdWallMap, allowAdjacentGoals);
      if (!valid) continue;
      const candidate = buildGeneratedMap(objects, regularWalls, weirdWallMap, linePaths, attempt, resolvedSeed, height, progressionLevel, chestDifficulty, chestSpread, kickstarterEnabled, challengeType, terrainEnabled, terrainTypes, weirdSelection, resolvedBoss, biggerDungeons, funLevel);
      validCandidates++;
      if (!needsSearch) return candidate;
      const gauntlet = hasStartGauntlet(objects, regularWalls, height, weirdWallMap);
      const fit = candidateChestFitScore(candidate.chestDifficultyScores, chestDifficulty, chestSpread, gauntlet, biggerDungeons)
        + candidateFunFitScore(candidate.funSummary, funLevel)
        + (weirdSelection === "GATE_KEY" ? gateKeyFitScore(objects, regularWalls, height, weirdWallMap, chestDifficulty) : 0);
      if (fit > bestFit) { bestFit = fit; bestValid = candidate; }
      const diffOk = chestDifficulty === "RANDOM" ? !gauntlet : chestScoresMatchDifficulty(candidate.chestDifficultyScores, chestDifficulty, chestSpread, gauntlet, biggerDungeons);
      const funOk = funMatchesLevel(candidate.funSummary, funLevel);
      if (diffOk && funOk && validCandidates >= minCandidatesBeforeStop) {
        return bestValid ?? candidate;
      }
      if (validCandidates >= desiredValidCandidates) break;
    } catch {
      continue;
    }
  }
  if (bestValid) return bestValid;
  throw new Error(`Could not generate a valid map after ${maxAttempts.toLocaleString()} attempts.`);
}

export function rerollChestsOnly(current: GeneratedMap, options: Partial<GenerateOptions> = {}): GeneratedMap {
  const requestedChestDifficulty = options.chestDifficulty ?? current.requestedChestDifficulty ?? current.chestDifficulty;
  const chestSpread = options.chestSpread ?? current.chestSpread ?? "BALANCED";
  const maxAttempts = options.maxAttempts ?? 20_000;
  const seed = options.seed ?? Math.floor(Math.random() * 2 ** 32);
  const rng = createRng(seed);
  const monsterTypes = Array.from(current.objects.values()).filter(obj => obj.subtype === "MONSTER").map(obj => obj.specificType as string);
  const trapTypes = Array.from(current.objects.values()).filter(obj => obj.subtype === "TRAP").map(obj => obj.specificType as string);
  let bestValid: GeneratedMap | null = null, bestFit = -Infinity;
  const baseObjects = new Map<string, MapObject>();
  for (const [key, obj] of current.objects) if (obj.subtype !== "TREASURE") baseObjects.set(key, obj);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const objects = new Map(baseObjects);
    const freeCells = rng.shuffle(allCells(current.height).filter(cell => !objects.has(cellKey(cell))));
    const chestCount = current.biggerDungeons ? 4 : 3;
    for (let i = 1; i <= chestCount; i++) {
      const cell = freeCells.pop();
      if (!cell) break;
      objects.set(cellKey(cell), { category: "GOAL", subtype: "TREASURE", specificType: "TREASURE", name: `CHEST ${i}` });
    }
    const { valid, linePaths } = validateMap(objects, current.walls, monsterTypes, trapTypes, current.walls.size, current.walls.size, current.height, chestCount, current.weirdWalls ?? new Map(), requestedChestDifficulty === "EASY");
    if (!valid) continue;
    const candidate = buildGeneratedMap(objects, current.walls, current.weirdWalls ?? new Map(), linePaths, attempt, seed, current.height, current.progressionLevel, requestedChestDifficulty, chestSpread, current.kickstarterEnabled, current.challengeType, current.terrainEnabled, current.terrainTypes, current.weirdWallsSelection, current.bossMonster, current.biggerDungeons, current.funLevel ?? "ANY");
    if (requestedChestDifficulty === "RANDOM") return candidate;
    const gauntlet = hasStartGauntlet(objects, current.walls, current.height, current.weirdWalls ?? new Map());
    const fit = candidateChestFitScore(candidate.chestDifficultyScores, requestedChestDifficulty, chestSpread, gauntlet, current.biggerDungeons);
    if (fit > bestFit) { bestFit = fit; bestValid = candidate; }
    if (chestScoresMatchDifficulty(candidate.chestDifficultyScores, requestedChestDifficulty, chestSpread, gauntlet, current.biggerDungeons)) return candidate;
  }
  if (bestValid) return bestValid;
  throw new Error(`Could not reroll chests after ${maxAttempts.toLocaleString()} attempts.`);
}


export type RerollPlacementSelection = {
  start?: boolean;
  exit?: boolean;
  chests?: boolean;
  monsters?: boolean;
  traps?: boolean;
};

function shouldMoveForReroll(obj: MapObject, selection: RerollPlacementSelection): boolean {
  if (selection.start && obj.category === "START") return true;
  if (selection.exit && obj.subtype === "EXIT") return true;
  if (selection.chests && obj.subtype === "TREASURE") return true;
  if (selection.monsters && obj.subtype === "MONSTER") return true;
  if (selection.traps && obj.subtype === "TRAP") return true;
  return false;
}

function rerollPlacementSignature(objects: Map<string, MapObject>, selection: RerollPlacementSelection): string {
  return Array.from(objects.entries())
    .filter(([, obj]) => shouldMoveForReroll(obj, selection))
    .map(([key, obj]) => `${obj.category}:${obj.subtype}:${obj.specificType}:${obj.name}@${key}`)
    .sort()
    .join("|");
}

export function rerollPlacements(current: GeneratedMap, selection: RerollPlacementSelection, options: Partial<GenerateOptions> = {}): GeneratedMap {
  const selectedCount = Object.values(selection).filter(Boolean).length;
  if (selectedCount === 0) throw new Error("Choose at least one placement type to reroll.");

  const requestedChestDifficulty = options.chestDifficulty ?? current.requestedChestDifficulty ?? current.chestDifficulty;
  const chestSpread = options.chestSpread ?? current.chestSpread ?? "BALANCED";
  const maxAttempts = options.maxAttempts ?? 20_000;
  const seed = options.seed ?? Math.floor(Math.random() * 2 ** 32);
  const rng = createRng(seed);

  // Keep selected hazard TYPES exactly as they currently are. Rerolling placement should not randomize types.
  const monsterTypes = Array.from(current.objects.values()).filter(obj => obj.subtype === "MONSTER").map(obj => obj.specificType as string);
  const trapTypes = Array.from(current.objects.values()).filter(obj => obj.subtype === "TRAP").map(obj => obj.specificType as string);
  const chestCount = current.biggerDungeons ? 4 : 3;
  let bestValid: GeneratedMap | null = null;
  let bestFit = -Infinity;
  let validCandidates = 0;
  const desiredValidCandidates = requestedChestDifficulty === "BRUTAL" ? 500 : requestedChestDifficulty === "RANDOM" ? 1 : 400;

  const lockedObjects = new Map<string, MapObject>();
  const movingObjects: MapObject[] = [];
  const originalSignature = rerollPlacementSignature(current.objects, selection);
  for (const [key, obj] of current.objects) {
    if (shouldMoveForReroll(obj, selection)) movingObjects.push(obj);
    else lockedObjects.set(key, obj);
  }

  if (movingObjects.length === 0) throw new Error("The selected reroll option has no matching features on this map.");

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const objects = new Map(lockedObjects);
    const freeCells = rng.shuffle(allCells(current.height).filter(cell => !objects.has(cellKey(cell))));
    let failed = false;

    for (const obj of movingObjects) {
      const cell = freeCells.pop();
      if (!cell) { failed = true; break; }
      objects.set(cellKey(cell), obj);
    }
    if (failed) continue;

    const { valid, linePaths } = validateMap(objects, current.walls, monsterTypes, trapTypes, current.walls.size, current.walls.size, current.height, chestCount, current.weirdWalls ?? new Map(), requestedChestDifficulty === "EASY");
    if (!valid) continue;
    if (rerollPlacementSignature(objects, selection) === originalSignature) continue;

    const candidate = buildGeneratedMap(objects, current.walls, current.weirdWalls ?? new Map(), linePaths, attempt, seed, current.height, current.progressionLevel, requestedChestDifficulty, chestSpread, current.kickstarterEnabled, current.challengeType, current.terrainEnabled, current.terrainTypes, current.weirdWallsSelection, current.bossMonster, current.biggerDungeons);
    validCandidates++;
    if (requestedChestDifficulty === "RANDOM") return candidate;
    const fit = candidateChestFitScore(candidate.chestDifficultyScores, requestedChestDifficulty, chestSpread);
    if (fit > bestFit) { bestFit = fit; bestValid = candidate; }
    if (chestScoresMatchDifficulty(candidate.chestDifficultyScores, requestedChestDifficulty, chestSpread)) return candidate;
    if (validCandidates >= desiredValidCandidates) break;
  }

  if (bestValid) return bestValid;
  const locked = Object.entries(selection).filter(([, v]) => !v).map(([k]) => k).join(", ") || "none";
  throw new Error(`Could not reroll the selected placements into different valid cells while preserving locked items (${locked}). Change your reroll selection or generate a new map.`);
}

export function cellSymbol(objects: Map<string, MapObject>, cell: Cell): string {
  const obj = objects.get(cellKey(cell));
  if (!obj) return coord(cell);
  if (obj.category === "START") return "S";
  if (obj.subtype === "EXIT") return "E";
  if (obj.subtype === "TREASURE") return "C";
  if (obj.subtype === "TERRAIN") return "~";
  if (obj.subtype === "BOSS") return "!";
  if (obj.specificType === "PEDE") return "!";
  if (obj.specificType === "BLOB") return "B";
  if (obj.specificType === "TANGLETHORN") return "T";
  if (obj.specificType === "AUTOFLAIL") return "A";
  if (obj.specificType === "GOLEM") return "G";
  if (obj.specificType === "MOB") return "M";
  if (obj.specificType === "HULK") return "H";
  if (obj.specificType === "BLINK") return "K";
  if (obj.specificType === "PIT") return "P";
  if (obj.specificType === "SWARM") return "W";
  if (obj.specificType === "WALLS") return "X";
  if (obj.specificType === "MAD") return "D";
  return "?";
}

export { allPossibleInternalWalls };
