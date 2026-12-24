import { useState, useCallback, useEffect, useRef } from 'react';
import { generateMap, rerollPlacements, coord, wallName, parseKey, WEIRD_WALL_DISPLAY_NAMES } from '@/lib/generator';
import type { GeneratedMap, RerollPlacementSelection } from '@/lib/generator';
import MapGrid, { type CoordMode } from '@/components/MapGrid';
import ControlsPanel from '@/components/ControlsPanel';
import InfoPanel from '@/components/InfoPanel';
import ReportMapDialog from '@/components/ReportMapDialog';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

function buildMapText(map: GeneratedMap): string {
  const objects = Array.from(map.objects.entries())
    .map(([key, obj]) => `${obj.name}: ${coord(parseKey(key))}`)
    .sort()
    .join('\n');
  const walls = Array.from(map.walls)
    .map(wk => {
      const [a, b] = wk.split('|').map(parseKey);
      return wallName([a, b]);
    })
    .sort()
    .join(', ');
  const weirdWalls = Array.from(map.weirdWalls ?? new Map())
    .map(([wk, type]) => `${WEIRD_WALL_DISPLAY_NAMES[type] ?? type}: ${wallName(wk.split('|').map(parseKey) as any)}`)
    .sort()
    .join(', ');
  return [
    `Lairs Map`,
    `Seed: ${map.seed}`,
    `Stage: ${map.progressionLevel}`,
    `Board: ${map.biggerDungeons ? '6x8' : '6x6'}`,
    `KSE: ${map.kickstarterEnabled ? 'ON' : 'OFF'}`,
    '',
    'Features:',
    objects,
    '',
    `Regular Walls (${map.walls.size}):`,
    walls,
    '',
    `Weird Walls (${map.weirdWalls?.size ?? 0}):`,
    weirdWalls || 'None',
    '',
    `Chest Difficulty: requested ${map.chestDifficultySummary.requested}, achieved ${map.chestDifficultySummary.achieved}`,
  ].join('\n');
}

function toggleSelection(selection: RerollPlacementSelection, key: keyof RerollPlacementSelection): RerollPlacementSelection {
  return { ...selection, [key]: !selection[key] };
}

export default function MapPage() {
  const [map, setMap] = useState<GeneratedMap | null>(null);
  const [lastOptions, setLastOptions] = useState<any | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [rerollSelection, setRerollSelection] = useState<RerollPlacementSelection>({});
  const { toast } = useToast();
  const didGenerateInitialMap = useRef(false);
  const [seedLocked, setSeedLocked] = useState(true);
  const [coordMode, setCoordMode] = useState<CoordMode>('cell');

  const handleGenerate = useCallback((options: any) => {
    setIsGenerating(true);
    setTimeout(() => {
      try {
        const resolvedOptions = {
          ...options,
          seed: (options.seed != null && options.seed !== '') ? Number(options.seed) : null,
          exactWalls: options.randomWalls ? null : Number(options.exactWalls),
        };
        const newMap = generateMap(resolvedOptions);
        setMap(newMap);
        setLastOptions(resolvedOptions);
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      } catch (err: any) {
        toast({ title: 'Generation Failed', description: err.message || 'Could not generate a map with these settings.', variant: 'destructive' });
      } finally {
        setIsGenerating(false);
      }
    }, 50);
  }, [toast]);

  const handleRerollSelected = useCallback(() => {
    if (!map) return;
    setIsGenerating(true);
    setTimeout(() => {
      try {
        const newMap = rerollPlacements(map, rerollSelection);
        setMap(newMap);
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      } catch (err: any) {
        toast({ title: 'Placement Reroll Failed', description: err.message || 'Could not reroll the selected placements on this map.', variant: 'destructive' });
      } finally {
        setIsGenerating(false);
      }
    }, 50);
  }, [map, rerollSelection, toast]);

  const copySeed = useCallback(() => {
    if (!map?.seed) return;
    navigator.clipboard.writeText(String(map.seed));
    toast({ title: 'Seed Copied', description: 'Map seed copied to clipboard.' });
  }, [map, toast]);

  const copyMapText = useCallback(() => {
    if (!map) return;
    navigator.clipboard.writeText(buildMapText(map));
    toast({ title: 'Map Copied', description: 'Map text copied to clipboard.' });
  }, [map, toast]);

  const regenerateSameMap = useCallback(() => {
    if (!map || !lastOptions) return;
    handleGenerate({ ...lastOptions, seed: map.seed });
  }, [map, lastOptions, handleGenerate]);

  const conjureFreshMap = useCallback(() => {
    if (!lastOptions) return;
    // Seed lock: keep the current map's seed instead of drawing a fresh one.
    handleGenerate({ ...lastOptions, seed: seedLocked && map?.seed != null ? map.seed : null });
  }, [lastOptions, handleGenerate, seedLocked, map]);

  useEffect(() => {
    // Generate the initial map once. Do not tie this to handleGenerate identity; in dev/HMR
    // that can repeatedly trigger generation and produce React nested update errors.
    if (didGenerateInitialMap.current) return;
    didGenerateInitialMap.current = true;
    handleGenerate({
      seed: null,
      progressionLevel: 'BASE',
      monsterTypes: ['BLOB', 'BLOB', 'BLOB'],
      trapTypes: ['PIT', 'PIT', 'PIT'],
      chestDifficulty: 'MEDIUM',
      chestSpread: 'BALANCED',
      randomWalls: true,
      biggerDungeons: false,
      kickstarterEnabled: false,
      challengeType: 'NONE',
      terrainEnabled: false,
      terrainTypes: ['RANDOM', 'RANDOM', 'RANDOM'],
      weirdWalls: 'NONE',
      bossMonster: 'NONE',
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rerollOptions: { key: keyof RerollPlacementSelection; label: string }[] = [
    { key: 'start', label: 'Start' },
    { key: 'exit', label: 'Exit' },
    { key: 'chests', label: 'Chests' },
    { key: 'monsters', label: 'Monsters' },
    { key: 'traps', label: 'Traps' },
  ];
  const hasRerollSelection = rerollOptions.some(opt => Boolean(rerollSelection[opt.key]));

  return (
    <div className="min-h-[100dvh] w-full bg-background stone-texture flex flex-col items-center p-4 md:p-8 font-serif print:bg-white print:text-black">
      <header className="w-full max-w-7xl mx-auto mb-8 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-wider text-primary" style={{ fontFamily: 'Cinzel, serif' }}>Lairs Map Generator</h1>
          <p className="text-muted-foreground mt-2 italic text-lg">Cartography for the brave and the doomed</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <p className="text-muted-foreground/70 text-sm">Unofficial fan-made utility.</p>
            <ReportMapDialog map={map} lastOptions={lastOptions} seedLocked={seedLocked} coordMode={coordMode} />
          </div>
        </div>
      </header>

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex justify-center lg:justify-start">
          <div className="w-full max-w-2xl">
            {map ? <MapGrid map={map} isGenerating={isGenerating} coordMode={coordMode} /> : <div className="w-full aspect-square border-2 border-border/50 border-dashed rounded-lg flex items-center justify-center text-muted-foreground"><span className="animate-pulse">Preparing parchment...</span></div>}
            {map && (
              <div className="mt-3 flex items-center justify-center gap-2 rounded border border-border/30 bg-card/50 p-2 text-sm print:hidden">
                <span className="text-muted-foreground">Seed:</span>
                <span className="font-mono text-primary">{map.seed}</span>
                <Button variant="outline" size="sm" onClick={copySeed}>Copy Seed</Button>
                <Button variant="default" size="sm" onClick={conjureFreshMap} disabled={isGenerating}>Conjure Map</Button>
                {/* Lock Seed sits beside the seed and Conjure Map so it's obvious why a locked seed repeats. */}
                <div
                  className="ml-1 flex items-center gap-1.5 border-l border-border/40 pl-3"
                  title={seedLocked ? 'Seed locked: Conjure Map keeps this seed and only changes with your other settings.' : 'Seed unlocked: Conjure Map draws a fresh random seed.'}
                >
                  <Switch id="seed-lock" aria-label="Lock seed" checked={seedLocked} onCheckedChange={setSeedLocked} />
                  <Label htmlFor="seed-lock" className="cursor-pointer whitespace-nowrap font-serif text-xs text-muted-foreground">
                    {seedLocked ? 'Seed locked' : 'Lock seed'}
                  </Label>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6 print:hidden">
          <ControlsPanel onGenerate={handleGenerate} isGenerating={isGenerating} currentSeed={map?.seed} seedLocked={seedLocked} onSeedLockedChange={setSeedLocked} coordMode={coordMode} onCoordModeChange={setCoordMode} />
          {map && (
            <div className="rounded border border-border/30 bg-card/50 p-3 space-y-3">
              <div className="font-serif text-primary">Reroll Placement</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {rerollOptions.map(opt => (
                  <Label key={opt.key} className="flex items-center gap-2 rounded border border-border/20 bg-background/30 p-2 cursor-pointer">
                    <Checkbox checked={Boolean(rerollSelection[opt.key])} onCheckedChange={() => setRerollSelection(prev => toggleSelection(prev, opt.key))} />
                    <span>{opt.label}</span>
                  </Label>
                ))}
              </div>
              <Button variant="outline" className="w-full" onClick={handleRerollSelected} disabled={isGenerating || !hasRerollSelection}>Reroll Selected Placements</Button>
              {!hasRerollSelection && <p className="text-[11px] text-muted-foreground/70">Select at least one placement type to enable rerolling.</p>}
              <p className="text-[11px] text-muted-foreground/70">Keeps unchecked items fixed. Hazard types are preserved; only locations change.</p>
            </div>
          )}
          {map && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={copyMapText}>Copy Map Text</Button>
              <Button variant="outline" onClick={regenerateSameMap} disabled={isGenerating}>Regenerate Same</Button>
              <Button variant="outline" className="col-span-2" onClick={() => window.print()}>Print-Friendly View</Button>
            </div>
          )}
          {map && <InfoPanel map={map} />}
        </div>
      </div>

      <footer className="w-full max-w-7xl mx-auto mt-8 text-center text-xs text-muted-foreground/70 print:hidden">
        Unofficial Lairs Map Generator · Not affiliated with Kids Table Board Gaming · For playtesting and quick setup.
      </footer>
    </div>
  );
}
