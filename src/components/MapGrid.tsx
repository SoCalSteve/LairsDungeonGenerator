import { useState, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LAIRS_HAZARD_ICONS } from './LairsIcons';
import * as Lucide from 'lucide-react';
import {
  GeneratedMap,
  Cell,
  allCells,
  cellKey,
  wallKey,
  normalizeWall,
  calculateScroungeValues,
  isValidGoalPath,
  coord,
} from '@/lib/generator';

export type CoordMode = 'cell' | 'frame';

interface MapGridProps {
  map: GeneratedMap;
  isGenerating: boolean;
  /** 'cell' (default): coordinate tag in the corner of every square. 'frame': A–F / 1–6(8) on the outer board edge. */
  coordMode?: CoordMode;
}

const WIDTH = 6;

function IconByName({ name, className = '', strokeWidth = 1.8 }: { name: string; className?: string; strokeWidth?: number }) {
  const Icon = (Lucide as any)[name];
  return Icon ? <Icon className={className} strokeWidth={strokeWidth} /> : null;
}

function SlimeIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M12 42c0-13 8-24 20-24s20 11 20 24c0 8-8 12-20 12s-20-4-20-12Z" fill="currentColor" opacity="0.22" />
      <path d="M12 41c0-13 8-24 20-24s20 11 20 24c0 8-8 12-20 12s-20-4-20-12Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M23 36h.1M41 36h.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path d="M26 45c3 2 9 2 12 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M19 25c3-7 10-12 18-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

function StartIcon() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-3xl font-black leading-none text-white shadow-lg sm:h-12 sm:w-12 sm:text-4xl md:h-14 md:w-14 md:text-5xl">
      S
    </div>
  );
}

function ChestIcon() {
  // Inline SVG treasure chest: curved lid, metal bands, and a center clasp with keyhole.
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-6 w-6 text-amber-500 sm:h-10 sm:w-10 md:h-11 md:w-11"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Chest body and domed lid */}
      <path d="M8 28c0-11 10-18 24-18s24 7 24 18v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V28Z" fill="currentColor" fillOpacity={0.18} />
      {/* Lid seam */}
      <path d="M8 28h48" />
      {/* Metal bands */}
      <path d="M19 12.5c-1.5 5-2 10-2 15.5v28" strokeWidth={2.6} />
      <path d="M45 12.5c1.5 5 2 10 2 15.5v28" strokeWidth={2.6} />
      {/* Feet */}
      <path d="M13 56v3M51 56v3" strokeWidth={2.6} />
      {/* Center clasp */}
      <rect x="26.5" y="23" width="11" height="13" rx="2" fill="#1a120b" />
      <rect x="26.5" y="23" width="11" height="13" rx="2" />
      {/* Keyhole */}
      <circle cx="32" cy="28" r="1.8" fill="currentColor" stroke="none" />
      <path d="M32 29.5v3.5" strokeWidth={2.2} />
    </svg>
  );
}

function getObjectIcon(specificType: string): ReactNode {
  const iconClass = 'h-6 w-6 sm:h-9 sm:w-9 md:h-10 md:w-10';
  const icon = (name: string, color: string, stroke = 1.8) => <IconByName name={name} className={`${iconClass} ${color}`} strokeWidth={stroke} />;

  switch (specificType) {
    case 'START': return <StartIcon />;
    case 'EXIT': return icon('DoorOpen', 'text-amber-400');
    case 'TREASURE': return <ChestIcon />;
    case 'DART': return icon('Wind', 'text-sky-300');
    case 'MIRROR': return icon('Scan', 'text-cyan-300');
    case 'OOZE': return icon('Waves', 'text-lime-400');
    case 'CHASM': return icon('CircleOff', 'text-slate-500');
    case 'FLOOD': return icon('Waves', 'text-blue-400');
    case 'LAVA': return icon('Flame', 'text-orange-500');
    case 'MIST': return icon('CloudFog', 'text-slate-300');
    case 'SLIME': return <SlimeIcon className={`${iconClass} text-lime-500`} />;
    case 'KEY': return icon('KeyRound', 'text-yellow-400');
    case 'WARD': return icon('Shield', 'text-cyan-300');
    case 'GEAR': return icon('Cog', 'text-slate-300');
    case 'BURROW': return icon('CircleDashed', 'text-stone-500');
    case 'BKING': return <div className="relative"><SlimeIcon className={`${iconClass} text-lime-500`} /><IconByName name="Crown" className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400" strokeWidth={2.2} /></div>;
    case 'VOID': return icon('Eclipse', 'text-violet-500');
    case 'CHRONO': return icon('Clock3', 'text-cyan-400');
    case 'PEDE': return icon('Worm', 'text-amber-500');
    case 'BLOB': { const HazardIcon = LAIRS_HAZARD_ICONS['BLOB']; return <HazardIcon className={`${iconClass} text-purple-500`} />; }
    case 'TANGLETHORN': { const HazardIcon = LAIRS_HAZARD_ICONS['TANGLETHORN']; return <HazardIcon className={`${iconClass} text-emerald-500`} />; }
    case 'AUTOFLAIL': { const HazardIcon = LAIRS_HAZARD_ICONS['AUTOFLAIL']; return <HazardIcon className={`${iconClass} text-red-500`} />; }
    case 'GOLEM': { const HazardIcon = LAIRS_HAZARD_ICONS['GOLEM']; return <HazardIcon className={`${iconClass} text-orange-600`} />; }
    case 'MOB': { const HazardIcon = LAIRS_HAZARD_ICONS['MOB']; return <HazardIcon className={`${iconClass} text-indigo-300`} />; }
    case 'HULK': { const HazardIcon = LAIRS_HAZARD_ICONS['HULK']; return <HazardIcon className={`${iconClass} text-orange-400`} />; }
    case 'SAW': { const HazardIcon = LAIRS_HAZARD_ICONS['SAW']; return <HazardIcon className={`${iconClass} text-slate-300`} />; }
    case 'CACTI': { const HazardIcon = LAIRS_HAZARD_ICONS['CACTI']; return <HazardIcon className={`${iconClass} text-green-500`} />; }
    case 'GOB': { const HazardIcon = LAIRS_HAZARD_ICONS['GOB']; return <HazardIcon className={`${iconClass} text-lime-500`} />; }
    case 'HOUND': { const HazardIcon = LAIRS_HAZARD_ICONS['HOUND']; return <HazardIcon className={`${iconClass} text-amber-600`} />; }
    case 'CARPET': { const HazardIcon = LAIRS_HAZARD_ICONS['CARPET']; return <HazardIcon className={`${iconClass} text-red-600`} />; }
    case 'BAT': { const HazardIcon = LAIRS_HAZARD_ICONS['BAT']; return <HazardIcon className={`${iconClass} text-violet-300`} />; }
    case 'POT': { const HazardIcon = LAIRS_HAZARD_ICONS['POT']; return <HazardIcon className={`${iconClass} text-stone-300`} />; }
    case 'PIT': { const HazardIcon = LAIRS_HAZARD_ICONS['PIT']; return <HazardIcon className={`${iconClass} text-amber-600`} />; }
    case 'BLINK': { const HazardIcon = LAIRS_HAZARD_ICONS['BLINK']; return <HazardIcon className={`${iconClass} text-violet-400`} />; }
    case 'SWARM': { const HazardIcon = LAIRS_HAZARD_ICONS['SWARM']; return <HazardIcon className={`${iconClass} text-yellow-500`} />; }
    case 'WALLS': { const HazardIcon = LAIRS_HAZARD_ICONS['WALLS']; return <HazardIcon className={`${iconClass} text-orange-500`} />; }
    case 'MAD': { const HazardIcon = LAIRS_HAZARD_ICONS['MAD']; return <HazardIcon className={`${iconClass} text-pink-500`} />; }
    case 'FLARE': { const HazardIcon = LAIRS_HAZARD_ICONS['FLARE']; return <HazardIcon className={`${iconClass} text-yellow-300`} />; }
    case 'HOWL': { const HazardIcon = LAIRS_HAZARD_ICONS['HOWL']; return <HazardIcon className={`${iconClass} text-amber-500`} />; }
    case 'SPORE': { const HazardIcon = LAIRS_HAZARD_ICONS['SPORE']; return <HazardIcon className={`${iconClass} text-fuchsia-400`} />; }
    case 'SNARE': { const HazardIcon = LAIRS_HAZARD_ICONS['SNARE']; return <HazardIcon className={`${iconClass} text-slate-300`} />; }
    case 'SIREN': { const HazardIcon = LAIRS_HAZARD_ICONS['SIREN']; return <HazardIcon className={`${iconClass} text-emerald-400`} />; }
    default: return null;
  }
}

type TileKind = 'start' | 'boss' | 'goal' | 'monster' | 'trap' | 'terrain' | 'feature' | 'empty';

function tileKind(obj: { category: string; subtype: string; specificType?: string } | undefined): TileKind {
  if (!obj) return 'empty';
  if (obj.category === 'START' || obj.subtype === 'START') return 'start';
  if (obj.subtype === 'BOSS' || obj.specificType === 'PEDE') return 'boss';
  if (obj.category === 'GOAL') return 'goal';
  if (obj.subtype === 'MONSTER') return 'monster';
  if (obj.subtype === 'TRAP') return 'trap';
  if (obj.subtype === 'TERRAIN') return 'terrain';
  return 'feature';
}

// Subtle category tints: [inner glow colour, frame colour]
const TILE_TINTS: Record<Exclude<TileKind, 'terrain' | 'empty'>, [string, string]> = {
  start: ['rgba(16, 185, 129, 0.30)', 'rgba(52, 211, 153, 0.70)'],
  boss: ['rgba(192, 38, 211, 0.34)', 'rgba(232, 121, 249, 0.85)'],
  goal: ['rgba(245, 181, 68, 0.30)', 'rgba(251, 191, 36, 0.72)'],
  monster: ['rgba(225, 29, 72, 0.30)', 'rgba(251, 113, 133, 0.70)'],
  trap: ['rgba(234, 88, 12, 0.32)', 'rgba(251, 146, 60, 0.75)'],
  feature: ['rgba(34, 211, 238, 0.22)', 'rgba(103, 232, 249, 0.60)'],
};

const TERRAIN_TINTS: Record<string, [string, string]> = {
  CHASM: ['rgba(15, 23, 42, 0.70)', 'rgba(100, 116, 139, 0.75)'],
  FLOOD: ['rgba(37, 99, 235, 0.34)', 'rgba(96, 165, 250, 0.72)'],
  LAVA: ['rgba(220, 38, 38, 0.34)', 'rgba(248, 113, 113, 0.72)'],
  MIST: ['rgba(203, 213, 225, 0.22)', 'rgba(203, 213, 225, 0.60)'],
  SLIME: ['rgba(132, 204, 22, 0.28)', 'rgba(163, 230, 53, 0.65)'],
};

function tileTint(kind: TileKind, specificType?: string): [string, string] | null {
  if (kind === 'empty') return null;
  if (kind === 'terrain') return TERRAIN_TINTS[specificType ?? ''] ?? ['rgba(120, 113, 108, 0.30)', 'rgba(168, 162, 158, 0.65)'];
  return TILE_TINTS[kind];
}

const WEIRD_WALL_COLORS: Record<string, string> = {
  SECRET: '#fbbf24',
  PORTCULLIS: '#22d3ee',
  GATE: '#e879f9',
  VEIL: '#a78bfa',
};

const WEIRD_WALL_LABELS: Record<string, string> = {
  SECRET: 'Secret Door',
  PORTCULLIS: 'Portcullis',
  GATE: 'Gate',
  VEIL: 'Veil',
};

export default function MapGrid({ map, isGenerating, coordMode = 'cell' }: MapGridProps) {
  const showFrame = coordMode === 'frame';
  const HEIGHT = map.height;
  const [hoveredGoal, setHoveredGoal] = useState<Cell | null>(null);
  const [pinnedGoal, setPinnedGoal] = useState<Cell | null>(null);

  const scroungeValues = calculateScroungeValues(map.walls, HEIGHT);
  const startCellKey = Array.from(map.objects.entries()).find(([, obj]) => obj.category === 'START')?.[0];
  const startCell: [number, number] = startCellKey ? (startCellKey.split(',').map(Number) as [number, number]) : [0, 0];
  const activeGoal = pinnedGoal || hoveredGoal;

  let activePathCells: string[] = [];
  let validPath = false;
  if (activeGoal) {
    const { valid, path } = isValidGoalPath(startCell, activeGoal, map.objects, map.walls, HEIGHT, map.weirdWalls);
    activePathCells = path.map(c => cellKey(c));
    validPath = valid;
  }

  useEffect(() => {
    setPinnedGoal(null);
    setHoveredGoal(null);
  }, [map.seed, HEIGHT]);

  const cells = allCells(HEIGHT);
  // SVG overlay uses cell units (viewBox 0 0 WIDTH HEIGHT) so it lines up exactly with the inner grid.
  const cx = (x: number) => x + 0.5;
  const cy = (y: number) => y + 0.5;
  const aspectStyle = HEIGHT === 6 ? 'aspect-square' : 'aspect-[3/4]';

  // ── Walls ────────────────────────────────────────────────────────────────
  type Segment = { key: string; vertical: boolean; x: number; y: number; weird?: string };
  const segments: Segment[] = [];
  for (const cell of cells) {
    const [x, y] = cell;
    if (x < WIDTH - 1 && map.walls.has(wallKey(normalizeWall(cell, [x + 1, y])))) {
      segments.push({ key: 'r-' + cellKey(cell), vertical: true, x: x + 1, y });
    }
    if (y < HEIGHT - 1 && map.walls.has(wallKey(normalizeWall(cell, [x, y + 1])))) {
      segments.push({ key: 'b-' + cellKey(cell), vertical: false, x, y: y + 1 });
    }
  }
  for (const [wk, type] of Array.from(map.weirdWalls ?? new Map<string, string>())) {
    const [aKey, bKey] = wk.split('|');
    const a = aKey.split(',').map(Number) as [number, number];
    const b = bKey.split(',').map(Number) as [number, number];
    const vertical = a[0] !== b[0];
    const x = vertical ? Math.max(a[0], b[0]) : a[0];
    const y = vertical ? a[1] : Math.max(a[1], b[1]);
    segments.push({ key: 'w-' + wk, vertical, x, y, weird: type });
  }

  // Corner posts at every grid intersection touched by a wall end (plus the four board corners).
  const postKeys = new Set<string>(['0,0', WIDTH + ',0', '0,' + HEIGHT, WIDTH + ',' + HEIGHT]);
  for (const s of segments) {
    if (s.vertical) { postKeys.add(s.x + ',' + s.y); postKeys.add(s.x + ',' + (s.y + 1)); }
    else { postKeys.add(s.x + ',' + s.y); postKeys.add((s.x + 1) + ',' + s.y); }
  }
  const posts = Array.from(postKeys).map(k => k.split(',').map(Number) as [number, number]);

  const segEnds = (s: Segment) => s.vertical
    ? { x1: s.x, y1: s.y, x2: s.x, y2: s.y + 1 }
    : { x1: s.x, y1: s.y, x2: s.x + 1, y2: s.y };

  const renderRegularWall = (s: Segment) => {
    const e = segEnds(s);
    return (
      <g key={s.key}>
        <line {...e} stroke="#070504" strokeWidth={0.17} strokeLinecap="butt" opacity={0.85} />
        <line {...e} stroke="#5b4634" strokeWidth={0.115} strokeLinecap="butt" />
        <line {...e} stroke="#9c7d5c" strokeWidth={0.06} strokeLinecap="butt" />
        <line {...e} stroke="#d9bf98" strokeWidth={0.018} strokeLinecap="butt" opacity={0.9}
          transform={s.vertical ? 'translate(-0.022 0)' : 'translate(0 -0.022)'} />
      </g>
    );
  };

  const renderWeirdWall = (s: Segment) => {
    const e = segEnds(s);
    const type = s.weird ?? 'VEIL';
    const color = WEIRD_WALL_COLORS[type] ?? WEIRD_WALL_COLORS.VEIL;
    const mx = (e.x1 + e.x2) / 2;
    const my = (e.y1 + e.y2) / 2;
    const details: ReactNode[] = [];
    if (type === 'PORTCULLIS') {
      // Iron bars: evenly spaced ticks running across the wall.
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const px = e.x1 + (e.x2 - e.x1) * t;
        const py = e.y1 + (e.y2 - e.y1) * t;
        details.push(s.vertical
          ? <line key={i} x1={px - 0.075} y1={py} x2={px + 0.075} y2={py} stroke="#cffafe" strokeWidth={0.022} />
          : <line key={i} x1={px} y1={py - 0.075} x2={px} y2={py + 0.075} stroke="#cffafe" strokeWidth={0.022} />);
      }
    }
    return (
      <g key={s.key}>
        <title>{WEIRD_WALL_LABELS[type] ?? type}</title>
        <line {...e} stroke="#070504" strokeWidth={0.17} strokeLinecap="butt" opacity={0.85} />
        {type === 'SECRET' ? (
          <>
            {/* Secret door: stone-coloured wall with a dashed amber seam so it reads as hidden. */}
            <line {...e} stroke="#6b543d" strokeWidth={0.115} strokeLinecap="butt" />
            <line {...e} stroke={color} strokeWidth={0.04} strokeDasharray="0.11 0.07" strokeLinecap="butt" />
          </>
        ) : type === 'VEIL' ? (
          <line {...e} stroke={color} strokeWidth={0.09} strokeDasharray="0.05 0.06" strokeLinecap="round" opacity={0.9} />
        ) : (
          <>
            <line {...e} stroke={color} strokeWidth={0.115} strokeLinecap="butt" opacity={0.95} />
            <line {...e} stroke="#0b0806" strokeWidth={0.07} strokeLinecap="butt" opacity={type === 'PORTCULLIS' ? 0.55 : 0.35} />
          </>
        )}
        {details}
        {type === 'GATE' && (
          <g>
            <circle cx={mx} cy={my} r={0.105} fill="#1a0f1c" stroke={color} strokeWidth={0.03} />
            <rect x={mx - 0.045} y={my - 0.015} width={0.09} height={0.07} rx={0.012} fill={color} />
            <path d={'M ' + (mx - 0.028) + ' ' + (my - 0.015) + ' a 0.028 0.03 0 0 1 0.056 0'} fill="none" stroke={color} strokeWidth={0.02} />
          </g>
        )}
        {type === 'SECRET' && (
          <circle cx={mx} cy={my} r={0.045} fill={color} stroke="#1a120a" strokeWidth={0.015} />
        )}
      </g>
    );
  };

  const renderPost = ([ix, iy]: [number, number], i: number) => (
    <g key={'post-' + i}>
      <rect x={ix - 0.085} y={iy - 0.085} width={0.17} height={0.17} rx={0.025} fill="#070504" opacity={0.85} transform="translate(0.012 0.014)" />
      <rect x={ix - 0.08} y={iy - 0.08} width={0.16} height={0.16} rx={0.025} fill="#4a3828" stroke="#1c140d" strokeWidth={0.014} />
      <rect x={ix - 0.05} y={iy - 0.05} width={0.1} height={0.1} rx={0.015} fill="#8a6c4d" />
      <rect x={ix - 0.045} y={iy - 0.045} width={0.05} height={0.05} rx={0.01} fill="#c9ad86" opacity={0.8} />
    </g>
  );

  const colNumbers = Array.from({ length: WIDTH }, (_, i) => i + 1);
  const rowLetters = Array.from({ length: HEIGHT }, (_, i) => coord([0, i])[0]);

  return (
    <div className="map-board relative w-full rounded-xl shadow-2xl map-glow select-none">
      <div
        className="grid"
        style={{
          gridTemplateColumns: (showFrame ? 'var(--map-coord-gutter)' : '0px') + ' minmax(0, 1fr)',
          gridTemplateRows: (showFrame ? 'var(--map-coord-gutter)' : '0px') + ' minmax(0, 1fr)',
        }}
      >
        {/* Coordinate frame: column numbers 1–6 across the top, row letters A–F/A–H down the left (matches coord()). */}
        {showFrame && <div aria-hidden="true" />}
        {showFrame && <div
          className="grid map-coord-row"
          style={{ gridTemplateColumns: 'repeat(' + WIDTH + ', minmax(0, 1fr))' }}
          aria-hidden="true"
        >
          {colNumbers.map(n => (
            <div key={'col-' + n} className="flex items-center justify-center map-coord-label">{n}</div>
          ))}
        </div>}
        {showFrame && <div
          className="grid map-coord-col"
          style={{ gridTemplateRows: 'repeat(' + HEIGHT + ', minmax(0, 1fr))' }}
          aria-hidden="true"
        >
          {rowLetters.map(l => (
            <div key={'row-' + l} className="flex items-center justify-center map-coord-label">{l}</div>
          ))}
        </div>}

        {/* Inner play area: the SVG overlay is positioned against THIS box, not the coordinate frame. */}
        <div className={'relative w-full ' + aspectStyle + ' map-playfield overflow-visible'} style={{ gridColumn: 2, gridRow: 2 }}>
          <div
            className="absolute inset-0 grid"
            style={{ gridTemplateColumns: 'repeat(' + WIDTH + ', 1fr)', gridTemplateRows: 'repeat(' + HEIGHT + ', 1fr)' }}
          >
            {cells.map(cell => {
              const [x, y] = cell;
              const key = cellKey(cell);
              const obj = map.objects.get(key);
              const scrounge = scroungeValues.get(key) ?? 0;
              const isGoal = obj?.category === 'GOAL';
              const isPathCell = activePathCells.includes(key);
              const isPinned = !!pinnedGoal && cellKey(pinnedGoal) === key;
              const kind = tileKind(obj);
              const tint = tileTint(kind, obj?.specificType);
              const label = coord(cell);

              return (
                <motion.div
                  key={map.seed + '-' + HEIGHT + '-' + key}
                  className={[
                    'map-tile relative flex items-center justify-center transition-colors duration-300',
                    (x + y) % 2 === 1 ? 'map-tile-alt' : '',
                    isGoal ? 'cursor-pointer' : '',
                  ].join(' ')}
                  style={{ gridColumn: x + 1, gridRow: y + 1 }}
                  title={obj ? label + ' · ' + obj.name : label + ' · Scrounge value: ' + scrounge}
                  onMouseEnter={() => isGoal && setHoveredGoal(cell)}
                  onMouseLeave={() => isGoal && setHoveredGoal(null)}
                  onClick={() => {
                    if (isGoal) setPinnedGoal(prev => (prev && cellKey(prev) === key) ? null : cell);
                    else setPinnedGoal(null);
                  }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: isGenerating ? 0 : (x + y) * 0.02 }}
                >
                  {tint && (
                    <div
                      className="pointer-events-none absolute inset-[3px] rounded-[4px] md:inset-[4px]"
                      style={{
                        background: 'radial-gradient(ellipse at center, ' + tint[0] + ' 0%, ' + tint[0].replace(/[\d.]+\)$/, '0.06)') + ' 78%)',
                        boxShadow: 'inset 0 0 0 1.5px ' + tint[1] + ', inset 0 0 10px ' + tint[0],
                      }}
                    />
                  )}
                  {isGoal && <div className="pointer-events-none absolute inset-[3px] rounded-[4px] bg-primary/0 transition-colors hover:bg-primary/10 md:inset-[4px]" />}
                  {isPathCell && (
                    <div className={'pointer-events-none absolute inset-[2px] rounded-[4px] ' + (validPath ? 'bg-primary/25 ring-1 ring-inset ring-primary/50' : 'bg-destructive/25 ring-1 ring-inset ring-destructive/50')} />
                  )}
                  {isPinned && <div className="pointer-events-none absolute inset-[1px] rounded-[5px] ring-2 ring-inset ring-primary shadow-[0_0_12px_hsl(var(--primary)/0.55)]" />}

                  {obj ? (
                    <>
                      {!showFrame && <span className="map-corner-coord pointer-events-none map-corner-pos absolute z-[2]">{label}</span>}
                      <div className="relative z-[1] flex h-full w-full flex-col items-center justify-center gap-0.5 px-0.5 pt-0.5 text-center sm:px-1 sm:pt-1 md:gap-1">
                        {kind === 'boss' && (
                        <span className="absolute top-1 right-1 rounded bg-fuchsia-600/90 px-1 py-[1px] text-[8px] font-mono font-bold tracking-wider text-white shadow">
                          BOSS
                        </span>
                      )}
                      {getObjectIcon(obj.specificType)}
                        <div className="map-item-label max-w-full px-0.5 text-center text-[8px] font-bold leading-[1.05] tracking-tight sm:text-[9px] sm:tracking-normal md:text-[11px]">
                          {obj.name}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {!showFrame && <span className="map-corner-coord map-corner-coord-empty pointer-events-none map-corner-pos absolute z-[2]">{label}</span>}
                      <span
                        className="map-scrounge-pip pointer-events-none absolute bottom-[6px] left-1/2 z-[2] -translate-x-1/2 md:bottom-[8px]"
                        title={'Scrounge value: ' + scrounge}
                      >
                        {scrounge}
                      </span>
                    </>
                  )}
                </motion.div>
              );
            })}
          </div>

          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT}
            preserveAspectRatio="none"
            style={{ overflow: 'visible' }}
          >
            {/* Refined outer dungeon border (beveled stone), replacing the old chunky 25px bar. */}
            <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="none" stroke="#070504" strokeWidth={0.2} opacity={0.9} />
            <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="none" stroke="#5b4634" strokeWidth={0.14} />
            <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="none" stroke="#a5855f" strokeWidth={0.05} />

            {segments.filter(s => !s.weird).map(renderRegularWall)}
            {segments.filter(s => s.weird).map(renderWeirdWall)}
            {posts.map(renderPost)}

            <AnimatePresence>
              {activeGoal && activePathCells.length > 1 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  {activePathCells.slice(0, -1).map((key, i) => {
                    const a = key.split(',').map(Number) as [number, number];
                    const b = activePathCells[i + 1].split(',').map(Number) as [number, number];
                    return <motion.line key={'path-' + i + '-' + key} x1={cx(a[0])} y1={cy(a[1])} x2={cx(b[0])} y2={cy(b[1])} stroke="#070504" strokeWidth="0.075" strokeLinecap="round" opacity={0.6} />;
                  })}
                  {activePathCells.slice(0, -1).map((key, i) => {
                    const a = key.split(',').map(Number) as [number, number];
                    const b = activePathCells[i + 1].split(',').map(Number) as [number, number];
                    return <motion.line key={'pathfg-' + i + '-' + key} x1={cx(a[0])} y1={cy(a[1])} x2={cx(b[0])} y2={cy(b[1])} stroke="currentColor" strokeWidth="0.04" strokeLinecap="round" strokeDasharray="0.09 0.06" className={validPath ? 'text-amber-200' : 'text-red-300'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: i * 0.03 }} />;
                  })}
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        </div>
      </div>

      {/* Subtle legend: explains the small bottom-center number in empty cells. */}
      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/70 print:text-black" title="The small number at the bottom center of each empty cell is its Scrounge value.">
        <span className="map-scrounge-pip" aria-hidden="true">2</span>
        <span className="font-serif">Bottom number = Scrounge</span>
      </div>
    </div>
  );
}
