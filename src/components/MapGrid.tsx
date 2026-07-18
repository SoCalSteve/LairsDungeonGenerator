import { useState, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

interface MapGridProps {
  map: GeneratedMap;
  isGenerating: boolean;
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
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-4xl font-black leading-none text-white shadow-lg md:h-14 md:w-14 md:text-5xl">
      S
    </div>
  );
}

function ChestIcon() {
  return <IconByName name="Gift" className="h-10 w-10 text-amber-500 md:h-11 md:w-11" strokeWidth={2.2} />;
}

function getObjectIcon(specificType: string): ReactNode {
  const iconClass = 'h-9 w-9 md:h-10 md:w-10';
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
    case 'BLOB': return <SlimeIcon className={`${iconClass} text-purple-500`} />;
    case 'TANGLETHORN': return icon('Leaf', 'text-emerald-500');
    case 'AUTOFLAIL': return icon('Hammer', 'text-red-500');
    case 'GOLEM': return icon('Armchair', 'text-orange-700');
    case 'MOB': return icon('Ghost', 'text-indigo-300');
    case 'HULK': return icon('TrainFront', 'text-orange-400');
    case 'SAW': return icon('CircleSlash', 'text-slate-400');
    case 'CACTI': return icon('Flower2', 'text-green-500');
    case 'GOB': return icon('Skull', 'text-lime-500');
    case 'HOUND': return icon('Dog', 'text-yellow-700');
    case 'CARPET': return icon('ScrollText', 'text-red-700');
    case 'BAT': return icon('Moon', 'text-violet-300');
    case 'POT': return icon('CookingPot', 'text-stone-400');
    case 'PIT': return icon('Locate', 'text-stone-500');
    case 'BLINK': return icon('Sparkles', 'text-violet-400');
    case 'SWARM': return icon('Rat', 'text-yellow-600');
    case 'WALLS': return icon('AlignHorizontalSpaceAround', 'text-orange-500');
    case 'MAD': return icon('Shirt', 'text-pink-500');
    case 'FLARE': return icon('Sun', 'text-yellow-400');
    case 'HOWL': return icon('Bug', 'text-amber-600');
    case 'SPORE': return icon('Mushroom', 'text-fuchsia-400');
    case 'SNARE': return icon('Chain', 'text-slate-400');
    case 'SIREN': return icon('TreePine', 'text-emerald-500');
    default: return null;
  }
}

export default function MapGrid({ map, isGenerating }: MapGridProps) {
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
  const cx = (x: number) => `${((x + 0.5) / WIDTH) * 100}%`;
  const cy = (y: number) => `${((y + 0.5) / HEIGHT) * 100}%`;
  const aspectStyle = HEIGHT === 6 ? 'aspect-square' : 'aspect-[3/4]';

  return (
    <div className={`relative w-full ${aspectStyle} rounded-2xl border-[25px] border-primary/80 bg-card shadow-2xl map-glow overflow-hidden select-none`}>
      <div className="absolute inset-0 opacity-10 pointer-events-none stone-texture" />
      <div className="w-full h-full grid relative bg-card" style={{ gridTemplateColumns: `repeat(${WIDTH}, 1fr)`, gridTemplateRows: `repeat(${HEIGHT}, 1fr)` }}>
        <div className="absolute inset-0 grid pointer-events-none" style={{ gridTemplateColumns: `repeat(${WIDTH}, 1fr)`, gridTemplateRows: `repeat(${HEIGHT}, 1fr)` }}>
          {Array.from({ length: WIDTH * HEIGHT }).map((_, i) => <div key={`bg-${i}`} className="border border-border/25" />)}
        </div>

        {cells.map(cell => {
          const [x, y] = cell;
          const key = cellKey(cell);
          const obj = map.objects.get(key);
          const scrounge = scroungeValues.get(key) ?? 0;
          const isGoal = obj?.category === 'GOAL';
          const isPathCell = activePathCells.includes(key);
          const isStart = obj?.category === 'START';

          return (
            <motion.div
              key={`${map.seed}-${HEIGHT}-${key}`}
              className={[
                'relative flex items-center justify-center transition-colors duration-300 overflow-hidden',
                isGoal ? 'cursor-pointer hover:bg-primary/5' : '',
                isPathCell ? (validPath ? 'bg-primary/10' : 'bg-destructive/10') : '',
                pinnedGoal && cellKey(pinnedGoal) === key ? 'bg-primary/20 ring-1 ring-inset ring-primary/50' : '',
              ].join(' ')}
              style={{ gridColumn: x + 1, gridRow: y + 1 }}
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
              {obj ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center">
                  {getObjectIcon(obj.specificType)}
                  <div className="max-w-full px-0.5 text-center text-[7px] font-semibold leading-tight text-foreground/85 md:text-[9px]">
                    {obj.name}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-0.5 px-1 text-center select-none">
                  <div className="font-mono text-xs md:text-sm text-muted-foreground/60">{coord(cell)}</div>
                  <div className="text-[7px] md:text-[8px] uppercase tracking-tight text-muted-foreground/60">SCROUNGE: {scrounge}</div>
                </div>
              )}
            </motion.div>
          );
        })}

        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: 'visible' }}>
          {cells.map(cell => {
            const [x, y] = cell;
            const elements: ReactNode[] = [];
            if (x < WIDTH - 1) {
              const wall = normalizeWall(cell, [x + 1, y]);
              if (map.walls.has(wallKey(wall))) {
                const px = `${((x + 1) / WIDTH) * 100}%`;
                const py1 = `${(y / HEIGHT) * 100}%`;
                const py2 = `${((y + 1) / HEIGHT) * 100}%`;
                elements.push(<line key={`wall-r-${cellKey(cell)}`} x1={px} y1={py1} x2={px} y2={py2} stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-primary" filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.5))" />);
              }
            }
            if (y < HEIGHT - 1) {
              const wall = normalizeWall(cell, [x, y + 1]);
              if (map.walls.has(wallKey(wall))) {
                const py = `${((y + 1) / HEIGHT) * 100}%`;
                const px1 = `${(x / WIDTH) * 100}%`;
                const px2 = `${((x + 1) / WIDTH) * 100}%`;
                elements.push(<line key={`wall-b-${cellKey(cell)}`} x1={px1} y1={py} x2={px2} y2={py} stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-primary" filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.5))" />);
              }
            }
            return elements;
          })}



          {Array.from(map.weirdWalls ?? new Map()).map(([wk, type]) => {
            const [aKey, bKey] = wk.split('|');
            const a = aKey.split(',').map(Number) as [number, number];
            const b = bKey.split(',').map(Number) as [number, number];
            const vertical = a[0] !== b[0];
            const x = vertical ? Math.max(a[0], b[0]) : a[0];
            const y = vertical ? a[1] : Math.max(a[1], b[1]);
            const className = type === 'SECRET' ? 'text-amber-400' : type === 'PORTCULLIS' ? 'text-cyan-400' : type === 'GATE' ? 'text-fuchsia-400' : 'text-violet-400';
            if (vertical) {
              const px = `${(x / WIDTH) * 100}%`;
              const py1 = `${(y / HEIGHT) * 100}%`;
              const py2 = `${((y + 1) / HEIGHT) * 100}%`;
              return <line key={`weird-${wk}`} x1={px} y1={py1} x2={px} y2={py2} stroke="currentColor" strokeWidth="6" strokeLinecap="butt" strokeDasharray="16 12" className={className} filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.5))" />;
            }
            const py = `${(y / HEIGHT) * 100}%`;
            const px1 = `${(x / WIDTH) * 100}%`;
            const px2 = `${((x + 1) / WIDTH) * 100}%`;
            return <line key={`weird-${wk}`} x1={px1} y1={py} x2={px2} y2={py} stroke="currentColor" strokeWidth="6" strokeLinecap="butt" strokeDasharray="16 12" className={className} filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.5))" />;
          })}

          <AnimatePresence>
            {activeGoal && activePathCells.length > 1 && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                {activePathCells.slice(0, -1).map((key, i) => {
                  const a = key.split(',').map(Number) as [number, number];
                  const b = activePathCells[i + 1].split(',').map(Number) as [number, number];
                  return <motion.line key={`path-${i}-${key}`} x1={cx(a[0])} y1={cy(a[1])} x2={cx(b[0])} y2={cy(b[1])} stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4" className={validPath ? 'text-primary/70' : 'text-destructive/70'} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: i * 0.03 }} />;
                })}
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>
    </div>
  );
}
