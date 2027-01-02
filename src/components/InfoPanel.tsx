import { Card, CardContent } from '@/components/ui/card';
import {
  GeneratedMap,
  coord,
  parseKey,
  progressionLabel,
  getUnlockedHazards,
  MONSTER_DISPLAY_NAMES,
  TRAP_DISPLAY_NAMES,
  CHALLENGE_DISPLAY_NAMES,
  isProgressionAtLeast,
  crushingWallsPlacementIsValid,
  whisperingMobPlacementIsValid,
  TERRAIN_DISPLAY_NAMES,
  BOSS_DISPLAY_NAMES,
  WEIRD_WALL_DISPLAY_NAMES,
  wallName,
  chestScoreTier,
  evaluateGoalPath,
} from '@/lib/generator';

interface InfoPanelProps {
  map: GeneratedMap;
}

function ratingLabel(score: number, biggerDungeons = false): string {
  const tier = chestScoreTier(score, biggerDungeons);
  return tier.charAt(0) + tier.slice(1).toLowerCase();
}

export default function InfoPanel({ map }: InfoPanelProps) {
  const startCellKey = Array.from(map.objects.entries()).find(([, obj]) => obj.category === 'START')?.[0];
  const unlocked = getUnlockedHazards(map.progressionLevel, map.kickstarterEnabled);
  const box3Plus = isProgressionAtLeast(map.progressionLevel, '3');
  const crushingWallsOk = crushingWallsPlacementIsValid(map.objects, map.walls, map.height);
  const whisperingMobOk = whisperingMobPlacementIsValid(map.objects, map.walls, map.height, map.weirdWalls);

  const goals = Array.from(map.objects.entries()).filter(([, obj]) => obj.category === 'GOAL').map(([key, obj]) => ({ key, cell: parseKey(key), obj }));
  const monsters = Array.from(map.objects.values()).filter(obj => obj.subtype === 'MONSTER').map(obj => obj.name);
  const traps = Array.from(map.objects.values()).filter(obj => obj.subtype === 'TRAP').map(obj => obj.name);
  const challenge = Array.from(map.objects.values()).find(obj => obj.subtype === 'CHALLENGE');
  const terrains = Array.from(map.objects.values()).filter(obj => obj.subtype === 'TERRAIN').map(obj => obj.name);
  const boss = Array.from(map.objects.values()).find(obj => obj.subtype === 'BOSS' || obj.specificType === 'PEDE');
  const bossExtras: string[] = [];
  if (boss?.specificType === 'BKING') bossExtras.push('2 Slime tiles (within 2 steps)');
  if (boss?.specificType === 'VOID') bossExtras.push('4 Veils + 4 reachable Wards');
  if (boss?.specificType === 'CHRONO') bossExtras.push('3 Gears (I, II, III)');
  if (boss?.specificType === 'PEDE') bossExtras.push('3 Burrows (1 occupied by Skelepede)');
  const weirdWallEntries = Array.from(map.weirdWalls ?? new Map()).map(([wk, type]) => `${WEIRD_WALL_DISPLAY_NAMES[type] ?? type}: ${wallName(wk.split('|').map(parseKey) as any)}`);

  const blinkGuards = Array.from(map.blinkGuardedGoals.entries()).map(([blinkKey, goalKey]) => ({
    blink: parseKey(blinkKey),
    goal: parseKey(goalKey),
    goalName: map.objects.get(goalKey)?.name ?? 'GOAL',
  }));

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardContent className="p-4">
        <details>
          <summary className="cursor-pointer font-serif text-xl text-primary">
            Manifest
            <span className="ml-2 align-middle text-xs font-mono text-muted-foreground">
              Valid map · {map.walls.size} walls · {goals.length} goals{boss ? ` · Boss: ${boss.name}` : ''} · Chest: {map.chestDifficultySummary.achieved} · Fun: {map.funSummary.achieved} ({map.funSummary.score.toFixed(1)})
            </span>
          </summary>
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Seed:</span><div className="font-mono">{map.seed}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Regular Walls:</span><div className="font-mono">{map.walls.size}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Weird Walls:</span><div className="font-mono">{map.weirdWalls?.size ?? 0}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Attempts:</span><div className="font-mono">{map.attempts}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Stage:</span><div className="font-mono">{progressionLabel(map.progressionLevel)}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">KSE:</span><div className="font-mono">{map.kickstarterEnabled ? 'ON' : 'OFF'}</div></div>
              <div className="space-y-1"><span className="text-muted-foreground font-serif">Board:</span><div className="font-mono">{map.biggerDungeons ? '6x8' : '6x6'}</div></div>
            </div>

            <div className="pt-2 border-t border-border/30 text-xs space-y-1">
              <h4 className="font-serif text-sm text-muted-foreground mb-2">Selected Content</h4>
              <div><span className="text-muted-foreground">Monsters:</span> {monsters.join(', ')}</div>
              <div><span className="text-muted-foreground">Traps:</span> {traps.join(', ')}</div>
              <div><span className="text-muted-foreground">Challenge:</span> {challenge?.name ?? 'None'}</div>
              <div><span className="text-muted-foreground">Terrain:</span> {terrains.length ? terrains.join(', ') : 'None'}</div>
              <div><span className="text-muted-foreground">Weird Walls:</span> {weirdWallEntries.length ? weirdWallEntries.join(', ') : 'None'}</div>
              <div><span className="text-muted-foreground">Boss:</span> {boss ? `${boss.name}${bossExtras.length ? ` (${bossExtras.join(', ')})` : ''}` : 'None'}</div>
              <div><span className="text-muted-foreground">Available monsters:</span> {unlocked.monsters.map(m => MONSTER_DISPLAY_NAMES[m]).join(', ')}</div>
              <div><span className="text-muted-foreground">Available traps:</span> {unlocked.traps.map(t => TRAP_DISPLAY_NAMES[t]).join(', ')}</div>
              <div><span className="text-muted-foreground">Box 3 uniqueness:</span> {box3Plus ? 'Active' : 'Not active yet'}</div>
            </div>

            <div className="pt-2 border-t border-border/30">
              <h4 className="font-serif text-sm text-muted-foreground mb-2">Chest Difficulty</h4>
              <div className="rounded border border-border/20 bg-background/40 p-2 text-xs space-y-1 mb-2">
                <div><span className="text-muted-foreground">Requested:</span> <span className="font-mono">{map.chestDifficultySummary.requested}</span></div>
                <div><span className="text-muted-foreground">Achieved:</span> <span className="font-mono">{map.chestDifficultySummary.achieved}</span></div>
                <div><span className="text-muted-foreground">Style:</span> <span className="font-mono">{map.chestSpread}</span></div>
                {map.chestDifficultySummary.notice && <div className="mt-2 rounded border border-amber-500/30 bg-amber-500/10 p-2 text-amber-400">{map.chestDifficultySummary.notice}</div>}
              </div>
              <div className="rounded border border-border/20 bg-background/40 p-2 text-xs space-y-1 mb-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground font-serif">Fun Score</span>
                  <span className="font-mono text-primary">{map.funSummary.achieved} · {map.funSummary.score.toFixed(1)} / 10</span>
                </div>
                <div><span className="text-muted-foreground">Requested:</span> <span className="font-mono">{map.funSummary.requested}</span></div>
                <div className="text-[10px] text-muted-foreground font-mono">{map.funSummary.explanation}</div>
              </div>
              <div className="space-y-1.5">
                {map.chestDifficultyScores.map(score => (
                  <div key={`${score.name}-${coord(score.cell)}`} className="text-xs bg-background/40 p-2 rounded border border-border/20">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-amber-500">{score.name}</span>
                      <span className="font-mono text-primary">{ratingLabel(score.score, map.biggerDungeons)} · {score.score.toFixed(1)}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono">{score.explanation}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-border/30 text-xs space-y-1">
              <h4 className="font-serif text-sm text-muted-foreground mb-2">Validation</h4>
              <div><span className="text-muted-foreground">Crushing Walls:</span> {crushingWallsOk ? 'Satisfied / not selected' : 'Invalid'}</div>
              <div><span className="text-muted-foreground">Whispering Mob:</span> {whisperingMobOk ? 'Satisfied / not selected' : 'Invalid'}</div>
              {blinkGuards.length > 0 && blinkGuards.map(({ blink, goal, goalName }) => (
                <div key={`${coord(blink)}-${coord(goal)}`}><span className="text-violet-400">Blink Runes {coord(blink)}</span> guards <span className="text-amber-500">{goalName}</span></div>
              ))}
            </div>

            <div className="pt-2 border-t border-border/30">
              <h4 className="font-serif text-sm text-muted-foreground mb-2">Paths to Goals</h4>
              <div className="space-y-2">
                {goals.map((g) => {
                  const path = map.linePaths.get(g.key);
                  if (!path || !startCellKey) return null;
                  const { valid: isValid, crossedHazards } = evaluateGoalPath(
                    path,
                    parseKey(startCellKey),
                    g.cell,
                    map.objects,
                    map.walls,
                    map.height,
                    map.weirdWalls,
                  );
                  return (
                    <div key={g.key} className="text-xs bg-background/40 p-2 rounded border border-border/20">
                      <div className="flex justify-between items-center mb-1"><span className="font-semibold text-amber-500">{g.obj.name}</span>{isValid ? <span className="text-emerald-500">Valid</span> : <span className="text-destructive">Invalid</span>}</div>
                      <div className="font-mono text-[10px] text-muted-foreground truncate" title={path.map(coord).join(' → ')}>{path.map(coord).join(' → ')}</div>
                      {crossedHazards.length > 0 && <div className="mt-1 text-red-400/80 text-[10px]">Crosses: {crossedHazards.map(h => `${h.name} (${h.subtype.toLowerCase()})`).join(', ')}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
