import { useState, FormEvent, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  PROGRESSION_ORDER,
  FIXED_COMPOSITIONS,
  MONSTER_DISPLAY_NAMES,
  TRAP_DISPLAY_NAMES,
  UNLOCK_INTRODUCTIONS,
  defaultMonsterSelection,
  defaultTrapSelection,
  progressionLabel,
  isProgressionAtLeast,
  getUnlockedHazards,
  boardProfile,
  CHALLENGE_DISPLAY_NAMES,
  CHALLENGE_TYPES,
  BOSS_DISPLAY_NAMES,
  TERRAIN_DISPLAY_NAMES,
  TERRAIN_TYPES,
  HAZARD_DIFFICULTY_TIERS,
  isHazardSlotPreset,
  mixPresetSlots,
  type ProgressionLevel,
  type MonsterType,
  type TrapType,
  type TerrainType,
  type ChestDifficulty,
  type ChestSpread,
  type FunLevel,
  type ChallengeSelection,
} from '@/lib/generator';
import type { CoordMode } from '@/components/MapGrid';

interface ControlsPanelProps {
  onGenerate: (options: any) => void;
  isGenerating: boolean;
  currentSeed: number | null | undefined;
  seedLocked: boolean;
  onSeedLockedChange: (locked: boolean) => void;
  coordMode: CoordMode;
  onCoordModeChange: (mode: CoordMode) => void;
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

const PRESET_OPTIONS: { value: string; label: string }[] = [
  { value: 'RANDOM', label: 'Random' },
  { value: 'EASY', label: 'Easy (tier)' },
  { value: 'MEDIUM', label: 'Medium (tier)' },
  { value: 'HARD', label: 'Hard (tier)' },
];

const TIER_SHORT: Record<string, string> = {
  EASY: 'Easy',
  MEDIUM: 'Med',
  HARD: 'Hard',
};

function normalizeHazardSelection<T extends string>(current: string[], available: readonly T[], count: number, uniqueRequired: boolean): string[] {
  const availableSet = new Set<string>(available as readonly string[]);
  const out: string[] = [];
  const usedExplicit = new Set<string>();

  for (const value of current) {
    if (isHazardSlotPreset(value)) {
      out.push(value);
    } else if (availableSet.has(value)) {
      if (uniqueRequired && usedExplicit.has(value)) {
        out.push('RANDOM');
      } else {
        out.push(value);
        usedExplicit.add(value);
      }
    }
    if (out.length === count) break;
  }

  while (out.length < count) {
    out.push('RANDOM');
  }

  return out;
}

function optionListForDropdown<T extends string>(available: readonly T[], selected: string[], index: number, uniqueRequired: boolean): T[] {
  if (!uniqueRequired) return [...available];
  return available.filter((item) => item === selected[index] || !selected.some((other, otherIndex) => otherIndex !== index && other === item));
}

function resolveHazardSelections(
  progression: ProgressionLevel,
  kickstarterEnabled: boolean,
  biggerDungeons: boolean,
  currentMonsters: string[],
  currentTraps: string[],
  discardFixedDefaults = false,
): { monsters: string[]; traps: string[]; exactWallsClamp: (value: number) => number; deeperUnlocked: boolean } {
  const profile = boardProfile(biggerDungeons);
  const isFixed = FIXED_COMPOSITIONS[progression] !== undefined;
  const unlocked = getUnlockedHazards(progression, kickstarterEnabled);
  const uniqueHazardsRequired = isProgressionAtLeast(progression, '3');
  const deeperUnlocked = isProgressionAtLeast(progression, 'DEEPER');

  return {
    monsters: isFixed
      ? defaultMonsterSelection(progression, profile.monsterCount, kickstarterEnabled)
      : normalizeHazardSelection(discardFixedDefaults ? [] : currentMonsters, unlocked.monsters, profile.monsterCount, uniqueHazardsRequired),
    traps: isFixed
      ? defaultTrapSelection(progression, profile.trapCount, kickstarterEnabled)
      : normalizeHazardSelection(discardFixedDefaults ? [] : currentTraps, unlocked.traps, profile.trapCount, uniqueHazardsRequired),
    exactWallsClamp: (value: number) => Math.min(Math.max(value, profile.minWalls), profile.maxWalls),
    deeperUnlocked,
  };
}

export default function ControlsPanel({ onGenerate, isGenerating, currentSeed, seedLocked, onSeedLockedChange, coordMode, onCoordModeChange }: ControlsPanelProps) {
  const { toast } = useToast();

  const [seedInput, setSeedInput] = useState<string>('');
  const [progression, setProgression] = useState<ProgressionLevel>('BASE');
  const [kickstarterEnabled, setKickstarterEnabled] = useState(false);
  const [biggerDungeons, setBiggerDungeons] = useState(false);
  const profile = boardProfile(biggerDungeons);

  const [monsters, setMonsters] = useState<string[]>(defaultMonsterSelection('BASE'));
  const [traps, setTraps] = useState<string[]>(defaultTrapSelection('BASE'));
  // True while the hazard slots still hold a fixed (pre-Box 3) composition the user never edited.
  // Carrying those defaults into a choosable stage would pin slot 0 to Hungry Blob / Greased Pit.
  const hazardsFromFixedDefaults = useRef(true);
  const [randomWalls, setRandomWalls] = useState(true);
  const [exactWalls, setExactWalls] = useState(18);

  const [chestDifficulty, setChestDifficulty] = useState<ChestDifficulty>('MEDIUM');
  const [chestSpread, setChestSpread] = useState<ChestSpread>('BALANCED');
  const [funLevel, setFunLevel] = useState<FunLevel>('ANY');
  const [challengeType, setChallengeType] = useState<ChallengeSelection>('NONE');
  const [terrainEnabled, setTerrainEnabled] = useState(false);
  const [terrainTypes, setTerrainTypes] = useState<string[]>(['RANDOM', 'RANDOM', 'RANDOM']);
  const [weirdWalls, setWeirdWalls] = useState('NONE');
  const [bossMonster, setBossMonster] = useState('NONE');

  const fixedComp = FIXED_COMPOSITIONS[progression];
  const isFixed = fixedComp !== undefined;
  const unlocked = useMemo(() => getUnlockedHazards(progression, kickstarterEnabled), [progression, kickstarterEnabled]);
  const availableMonsters = unlocked.monsters;
  const availableTraps = unlocked.traps;
  const uniqueHazardsRequired = isProgressionAtLeast(progression, '3');
  const deeperUnlocked = isProgressionAtLeast(progression, 'DEEPER');

  const applySetupRules = (
    nextProgression: ProgressionLevel,
    nextKickstarterEnabled: boolean,
    nextBiggerDungeons: boolean,
  ) => {
    const nextIsFixed = FIXED_COMPOSITIONS[nextProgression] !== undefined;
    const resolved = resolveHazardSelections(
      nextProgression,
      nextKickstarterEnabled,
      nextBiggerDungeons,
      monsters,
      traps,
      !nextIsFixed && hazardsFromFixedDefaults.current,
    );
    // Once carried into a choosable stage, the slots are randomized; later changes keep the user's picks.
    hazardsFromFixedDefaults.current = nextIsFixed;
    setMonsters((prev) => arraysEqual(prev, resolved.monsters) ? prev : resolved.monsters);
    setTraps((prev) => arraysEqual(prev, resolved.traps) ? prev : resolved.traps);
    setExactWalls((prev) => {
      const clamped = resolved.exactWallsClamp(prev);
      return prev === clamped ? prev : clamped;
    });

    if (!resolved.deeperUnlocked) {
      setChallengeType((prev) => prev === 'NONE' ? prev : 'NONE');
      setTerrainEnabled((prev) => prev ? false : prev);
      setWeirdWalls((prev) => prev === 'NONE' ? prev : 'NONE');
      setBossMonster((prev) => prev === 'NONE' ? prev : 'NONE');
    } else if (!nextKickstarterEnabled) {
      setBossMonster((prev) => prev === 'PEDE' ? 'NONE' : prev);
    }
  };

  const handleProgressionChange = (level: ProgressionLevel) => {
    setProgression(level);
    applySetupRules(level, kickstarterEnabled, biggerDungeons);
  };

  const handleKickstarterToggle = () => {
    const next = !kickstarterEnabled;
    setKickstarterEnabled(next);
    applySetupRules(progression, next, biggerDungeons);
  };

  const terrainSlotCount = biggerDungeons ? 4 : 3;

  const handleBiggerDungeonsChange = (next: boolean) => {
    setBiggerDungeons(next);
    applySetupRules(progression, kickstarterEnabled, next);
    const nextTerrainCount = next ? 4 : 3;
    setTerrainTypes(prev => {
      if (prev.length === nextTerrainCount) return prev;
      if (prev.length > nextTerrainCount) return prev.slice(0, nextTerrainCount);
      return [...prev, ...Array(nextTerrainCount - prev.length).fill('RANDOM')];
    });
  };


  const intro = UNLOCK_INTRODUCTIONS[progression];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (monsters.length !== profile.monsterCount || traps.length !== profile.trapCount || monsters.some(v => !v) || traps.some(v => !v)) {
      toast({ title: 'Invalid Settings', description: 'Every monster and trap slot must contain a valid hazard. Change unlock settings if there are not enough options.', variant: 'destructive' });
      return;
    }

    if (uniqueHazardsRequired) {
      const explicitMonsters = monsters.filter(m => !isHazardSlotPreset(m));
      const explicitTraps = traps.filter(t => !isHazardSlotPreset(t));
      if (new Set(explicitMonsters).size < explicitMonsters.length) {
        toast({ title: 'Invalid Settings', description: 'All specifically selected monsters must be unique after Box 3 is opened.', variant: 'destructive' });
        return;
      }
      if (new Set(explicitTraps).size < explicitTraps.length) {
        toast({ title: 'Invalid Settings', description: 'All specifically selected traps must be unique after Box 3 is opened.', variant: 'destructive' });
        return;
      }
    }

    const typedSeed = seedInput.trim() ? parseInt(seedInput.trim()) : null;
    onGenerate({
      // Locked: reuse the typed seed, otherwise the seed of the map currently shown.
      seed: seedLocked ? (typedSeed ?? currentSeed ?? null) : typedSeed,
      monsterTypes: monsters,
      trapTypes: traps,
      randomWalls,
      exactWalls,
      minWalls: profile.minWalls,
      maxWalls: profile.maxWalls,
      biggerDungeons,
      progressionLevel: progression,
      kickstarterEnabled,
      chestDifficulty,
      chestSpread,
      funLevel,
      challengeType,
      terrainEnabled,
      terrainTypes,
      weirdWalls,
      bossMonster,
    });
  };

  const renderHazards = () => (
    <div className="rounded border border-border/30 bg-background/20 p-3 space-y-3">
      <Label className="font-serif text-muted-foreground">Map Setup: Hazards</Label>
      {isFixed ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <p className="text-[10px] text-muted-foreground/60">Monsters</p>
            {monsters.map((m, i) => <div key={`fixed-m-${i}`} className="flex items-center justify-center rounded border border-purple-400/30 bg-background/30 px-2 py-1.5 text-xs text-purple-400">{MONSTER_DISPLAY_NAMES[m as MonsterType] ?? m}</div>)}
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] text-muted-foreground/60">Traps</p>
            {traps.map((t, i) => <div key={`fixed-t-${i}`} className="flex items-center justify-center rounded border border-rose-400/30 bg-background/30 px-2 py-1.5 text-xs text-rose-400">{TRAP_DISPLAY_NAMES[t as TrapType] ?? t}</div>)}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground/60">Monsters</p>
              <button
                type="button"
                onClick={() => { hazardsFromFixedDefaults.current = false; setMonsters(mixPresetSlots(profile.monsterCount)); }}
                className="rounded border border-border/40 bg-background/40 px-2 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/10 transition-colors"
                title="Set slots to a mix of Easy, Medium, and Hard monsters"
              >
                Mix
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {monsters.map((value, i) => (
                <Select key={`monster-${i}`} value={value} onValueChange={(val) => { hazardsFromFixedDefaults.current = false; setMonsters(prev => normalizeHazardSelection(prev.map((p, idx) => idx === i ? val : p), availableMonsters, profile.monsterCount, uniqueHazardsRequired)); }}>
                  <SelectTrigger className="text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRESET_OPTIONS.map(p => <SelectItem key={p.value} value={p.value} className="text-xs font-mono">{p.label}</SelectItem>)}
                    {optionListForDropdown(availableMonsters, monsters, i, uniqueHazardsRequired).map(m => (
                      <SelectItem key={m} value={m} className="text-xs">
                        {MONSTER_DISPLAY_NAMES[m as MonsterType]} ({TIER_SHORT[HAZARD_DIFFICULTY_TIERS.monsters[m]]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground/60">Traps</p>
              <button
                type="button"
                onClick={() => { hazardsFromFixedDefaults.current = false; setTraps(mixPresetSlots(profile.trapCount)); }}
                className="rounded border border-border/40 bg-background/40 px-2 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/10 transition-colors"
                title="Set slots to a mix of Easy, Medium, and Hard traps"
              >
                Mix
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {traps.map((value, i) => (
                <Select key={`trap-${i}`} value={value} onValueChange={(val) => { hazardsFromFixedDefaults.current = false; setTraps(prev => normalizeHazardSelection(prev.map((p, idx) => idx === i ? val : p), availableTraps, profile.trapCount, uniqueHazardsRequired)); }}>
                  <SelectTrigger className="text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRESET_OPTIONS.map(p => <SelectItem key={p.value} value={p.value} className="text-xs font-mono">{p.label}</SelectItem>)}
                    {optionListForDropdown(availableTraps, traps, i, uniqueHazardsRequired).map(t => (
                      <SelectItem key={t} value={t} className="text-xs">
                        {TRAP_DISPLAY_NAMES[t as TrapType]} ({TIER_SHORT[HAZARD_DIFFICULTY_TIERS.traps[t]]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader className="pb-4">
        <CardTitle className="font-serif text-2xl text-primary flex items-center justify-between">
          <span>Map Ritual</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="font-serif text-muted-foreground">Unlock Stage</Label>
            <div className="flex flex-wrap gap-1 pt-1">
              {PROGRESSION_ORDER.map((level) => {
                const idx = PROGRESSION_ORDER.indexOf(level);
                const currentIdx = PROGRESSION_ORDER.indexOf(progression);
                const isSelected = level === progression;
                const isPast = idx < currentIdx;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleProgressionChange(level)}
                    className={[
                      'px-2 py-0.5 rounded text-xs font-mono border transition-colors',
                      isSelected ? 'bg-primary text-primary-foreground border-primary' : isPast ? 'bg-primary/20 text-primary border-primary/40' : 'bg-background/30 text-muted-foreground/50 border-border/30',
                    ].join(' ')}
                  >
                    {level}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleKickstarterToggle}
                className={[
                  'px-2 py-0.5 rounded text-xs font-mono border transition-colors',
                  kickstarterEnabled ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/30 text-muted-foreground/50 border-border/30',
                ].join(' ')}
              >
                KSE
              </button>
            </div>

            <details className="mt-2 rounded border border-border/30 bg-background/20 p-2">
              <summary className="cursor-pointer text-xs font-serif text-primary">Unlock Details</summary>
              <div className="mt-2 text-xs text-muted-foreground/80 space-y-1">
                <div className="font-semibold text-foreground/80">{progressionLabel(progression)}</div>
                {intro?.monsters && <div>Monsters: {intro.monsters.map(m => MONSTER_DISPLAY_NAMES[m]).join(', ')}</div>}
                {intro?.traps && <div>Traps: {intro.traps.map(t => TRAP_DISPLAY_NAMES[t]).join(', ')}</div>}
                {intro?.mechanics && <div>Rules: {intro.mechanics.join(', ')}</div>}
                {intro?.note && <div>{intro.note}</div>}
                <div className="pt-1 border-t border-border/20">Available monsters: {availableMonsters.map(m => MONSTER_DISPLAY_NAMES[m]).join(', ')}</div>
                <div>Available traps: {availableTraps.map(t => TRAP_DISPLAY_NAMES[t]).join(', ')}</div>
              </div>
            </details>
          </div>


          <div className="pt-1 border-t border-border/30 space-y-1.5">
            <Label className="font-serif text-muted-foreground">Dungeon Size</Label>
            <div className="flex items-center justify-between gap-2" role="group" aria-label="Dungeon size">
              <button
                type="button"
                aria-pressed={!biggerDungeons}
                onClick={() => handleBiggerDungeonsChange(false)}
                className={[
                  'flex-1 rounded border px-2 py-1 text-xs font-serif transition-colors',
                  !biggerDungeons ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/30 text-muted-foreground/70 border-border/30 hover:text-foreground',
                ].join(' ')}
              >
                Standard 6×6
              </button>
              <Switch id="bigger-dungeons" aria-label="Toggle between Standard 6×6 and Bigger Dungeons 6×8" checked={biggerDungeons} onCheckedChange={handleBiggerDungeonsChange} />
              <button
                type="button"
                aria-pressed={biggerDungeons}
                onClick={() => handleBiggerDungeonsChange(true)}
                className={[
                  'flex-1 rounded border px-2 py-1 text-xs font-serif transition-colors',
                  biggerDungeons ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/30 text-muted-foreground/70 border-border/30 hover:text-foreground',
                ].join(' ')}
              >
                Bigger Dungeons 6×8
              </button>
            </div>
          </div>

          <div className="pt-1 border-t border-border/30 space-y-1.5">
            <Label className="font-serif text-muted-foreground">Coordinates</Label>
            <div className="flex items-center gap-2" role="group" aria-label="Coordinate display">
              <button
                type="button"
                aria-pressed={coordMode === 'cell'}
                onClick={() => onCoordModeChange('cell')}
                className={[
                  'flex-1 rounded border px-2 py-1 text-xs font-serif transition-colors',
                  coordMode === 'cell' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/30 text-muted-foreground/70 border-border/30 hover:text-foreground',
                ].join(' ')}
              >
                In-cell
              </button>
              <button
                type="button"
                aria-pressed={coordMode === 'frame'}
                onClick={() => onCoordModeChange('frame')}
                className={[
                  'flex-1 rounded border px-2 py-1 text-xs font-serif transition-colors',
                  coordMode === 'frame' ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/30 text-muted-foreground/70 border-border/30 hover:text-foreground',
                ].join(' ')}
              >
                Outer Frame
              </button>
            </div>
          </div>

          {renderHazards()}

          <details className="rounded border border-border/30 bg-background/20 p-3">
            <summary className="cursor-pointer font-serif text-primary">Advanced Options</summary>
            <div className="mt-4 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="seed" className="font-serif text-muted-foreground">Replay Seed</Label>
                </div>
                <div className="flex gap-2">
                  <Input id="seed" type="number" placeholder="Leave blank for random" value={seedInput} onChange={e => setSeedInput(e.target.value)} className="font-mono bg-background/50" />
                  <Button type="button" variant="outline" onClick={() => setSeedInput('')} disabled={!seedInput}>Clear</Button>
                </div>
                <p className="text-[11px] text-muted-foreground/60">
                  {seedLocked
                    ? 'Locked: Conjure Map keeps this seed and only changes with your other settings.'
                    : 'Enter a shared seed to recreate a reported map with the current settings. Leave blank for a fresh random seed each time.'}
                </p>
              </div>

              <div className="space-y-2">
                <Label className="font-serif text-muted-foreground">Chest Difficulty</Label>
                <Select value={chestDifficulty} onValueChange={(val) => setChestDifficulty(val as ChestDifficulty)}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RANDOM" className="font-mono text-xs">Random</SelectItem>
                    <SelectItem value="EASY" className="font-mono text-xs">Easy</SelectItem>
                    <SelectItem value="MEDIUM" className="font-mono text-xs">Medium</SelectItem>
                    <SelectItem value="HARD" className="font-mono text-xs">Hard</SelectItem>
                    <SelectItem value="BRUTAL" className="font-mono text-xs">Brutal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-serif text-muted-foreground">Chest Style</Label>
                <Select value={chestSpread} onValueChange={(val) => setChestSpread(val as ChestSpread)}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BALANCED" className="font-mono text-xs">Balanced</SelectItem>
                    <SelectItem value="SWINGY" className="font-mono text-xs">Swingy</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground/60">Balanced keeps scores close. Swingy allows wider variation.</p>
              </div>

              <div className="space-y-2">
                <Label className="font-serif text-muted-foreground">Fun</Label>
                <Select value={funLevel} onValueChange={(val) => setFunLevel(val as FunLevel)}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ANY" className="font-mono text-xs">Any</SelectItem>
                    <SelectItem value="REWARDING" className="font-mono text-xs">Rewarding</SelectItem>
                    <SelectItem value="BALANCED" className="font-mono text-xs">Balanced</SelectItem>
                    <SelectItem value="CRUEL" className="font-mono text-xs">Cruel</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground/60">Separate from difficulty. Rewarding puts chests right behind hazards; Cruel favors empty-branch fake-outs.</p>
              </div>

              {deeperUnlocked && (
                <>
                  <div className="space-y-2">
                    <Label className="font-serif text-muted-foreground">Challenge</Label>
                    <Select value={challengeType} onValueChange={(val) => setChallengeType(val as ChallengeSelection)}>
                      <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE" className="font-mono text-xs">None</SelectItem>
                        <SelectItem value="RANDOM" className="font-mono text-xs">Random</SelectItem>
                        {CHALLENGE_TYPES.map(c => <SelectItem key={c} value={c} className="font-mono text-xs">{CHALLENGE_DISPLAY_NAMES[c]}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="terrain" className="font-serif text-muted-foreground cursor-pointer">Terrain</Label>
                      <div className="flex items-center gap-2">
                        {terrainEnabled && (
                          <button
                            type="button"
                            onClick={() => setTerrainTypes(mixPresetSlots(terrainSlotCount))}
                            className="rounded border border-border/40 bg-background/40 px-2 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/10 transition-colors"
                            title="Set terrain slots to a mix of Easy, Medium, and Hard"
                          >
                            Mix
                          </button>
                        )}
                        <Switch id="terrain" checked={terrainEnabled} onCheckedChange={setTerrainEnabled} />
                      </div>
                    </div>
                    {terrainEnabled && Array.from({ length: terrainSlotCount }, (_, i) => i).map(i => (
                      <Select key={i} value={terrainTypes[i] ?? 'RANDOM'} onValueChange={(val) => setTerrainTypes(prev => {
                        const next = Array.from({ length: terrainSlotCount }, (_, idx) => prev[idx] ?? 'RANDOM');
                        next[i] = val;
                        return next;
                      })}>
                        <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {PRESET_OPTIONS.map(p => <SelectItem key={p.value} value={p.value} className="font-mono text-xs">{p.label}</SelectItem>)}
                          {TERRAIN_TYPES.map((t: TerrainType) => (
                            <SelectItem key={t} value={t} className="font-mono text-xs">
                              {TERRAIN_DISPLAY_NAMES[t]} ({TIER_SHORT[HAZARD_DIFFICULTY_TIERS.terrain[t]]})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-serif text-muted-foreground">Weird Walls</Label>
                    <Select value={weirdWalls} onValueChange={setWeirdWalls}>
                      <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE" className="font-mono text-xs">None</SelectItem>
                        <SelectItem value="SECRET" className="font-mono text-xs">Secret Door</SelectItem>
                        <SelectItem value="PORTCULLIS" className="font-mono text-xs">Portcullises</SelectItem>
                        <SelectItem value="GATE_KEY" className="font-mono text-xs">Gate &amp; Key</SelectItem>
                        <SelectItem value="RANDOM" className="font-mono text-xs">Random</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-serif text-muted-foreground">Boss Monster</Label>
                    <Select value={bossMonster} onValueChange={setBossMonster}>
                      <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE" className="font-mono text-xs">None</SelectItem>
                        <SelectItem value="RANDOM" className="font-mono text-xs">Random</SelectItem>
                        <SelectItem value="BKING" className="font-mono text-xs">{BOSS_DISPLAY_NAMES.BKING}</SelectItem>
                        <SelectItem value="VOID" className="font-mono text-xs">{BOSS_DISPLAY_NAMES.VOID}</SelectItem>
                        <SelectItem value="CHRONO" className="font-mono text-xs">{BOSS_DISPLAY_NAMES.CHRONO}</SelectItem>
                        {kickstarterEnabled && <SelectItem value="PEDE" className="font-mono text-xs">{BOSS_DISPLAY_NAMES.PEDE}</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="space-y-4 pt-2 border-t border-border/30">
                <div className="flex items-center justify-between">
                  <Label htmlFor="random-walls" className="font-serif text-muted-foreground cursor-pointer">Randomize Walls</Label>
                  <Switch id="random-walls" checked={randomWalls} onCheckedChange={setRandomWalls} />
                </div>
                {!randomWalls && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center">
                      <Label className="font-serif text-muted-foreground text-sm">Wall Count</Label>
                      <span className="font-mono text-primary">{exactWalls}</span>
                    </div>
                    <Slider value={[exactWalls]} onValueChange={([val]) => setExactWalls(val)} min={profile.minWalls} max={profile.maxWalls} step={1} />
                  </div>
                )}
              </div>
            </div>
          </details>

          <Button type="submit" className="w-full mt-4 group relative overflow-hidden transition-all duration-300 active:scale-[0.98]" size="lg" disabled={isGenerating}>
            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/20 to-primary/0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
            <Wand2 className={`mr-2 h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="font-serif tracking-widest text-lg font-semibold">Conjure Map</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
