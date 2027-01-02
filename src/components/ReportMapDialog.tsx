import { useEffect, useMemo, useState } from 'react';
import { Flag, Mail, Copy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  coord,
  parseKey,
  wallName,
  progressionLabel,
  chestScoreTier,
  crushingWallsPlacementIsValid,
  whisperingMobPlacementIsValid,
  evaluateGoalPath,
  WEIRD_WALL_DISPLAY_NAMES,
  BOSS_DISPLAY_NAMES,
  CHALLENGE_DISPLAY_NAMES,
} from '@/lib/generator';
import type { GeneratedMap, GenerateOptions } from '@/lib/generator';
import type { CoordMode } from '@/components/MapGrid';

export const REPORT_EMAIL = 'socalsteve+lairs@mail.grokbot.com';

interface ReportMapDialogProps {
  map: GeneratedMap | null;
  lastOptions: (GenerateOptions & { randomWalls?: boolean }) | null;
  seedLocked: boolean;
  coordMode: CoordMode;
}

function titleCase(value: string | null | undefined): string {
  if (!value) return 'Unknown';
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function listOrNone(items: string[]): string {
  return items.length ? items.join(', ') : 'None';
}

export interface CapturedReport {
  seed: string;
  size: string;
  difficultyLabel: string;
  rows: { label: string; value: string }[];
}

export function captureMapReport(
  map: GeneratedMap | null,
  lastOptions: (GenerateOptions & { randomWalls?: boolean }) | null,
  seedLocked: boolean,
  coordMode: CoordMode,
): CapturedReport {
  const rows: { label: string; value: string }[] = [];
  const url = typeof window !== 'undefined' ? window.location.href : '';

  if (!map) {
    rows.push({ label: 'Seed', value: 'No map generated yet' });
    rows.push({ label: 'Seed lock', value: seedLocked ? 'On' : 'Off' });
    if (url) rows.push({ label: 'Page URL', value: url });
    return { seed: 'none', size: 'n/a', difficultyLabel: 'n/a', rows };
  }

  const entries = Array.from(map.objects.entries());
  const namesOf = (pred: (obj: GeneratedMap['objects'] extends Map<string, infer O> ? O : never) => boolean) =>
    entries.filter(([, obj]) => pred(obj)).map(([key, obj]) => `${obj.name} @ ${coord(parseKey(key))}`);

  const start = namesOf(obj => obj.category === 'START');
  const goals = entries.filter(([, obj]) => obj.category === 'GOAL');
  const exits = goals.filter(([, obj]) => obj.subtype === 'EXIT').map(([key, obj]) => `${obj.name} @ ${coord(parseKey(key))}`);
  const chests = goals.filter(([, obj]) => obj.subtype === 'TREASURE').map(([key, obj]) => `${obj.name} @ ${coord(parseKey(key))}`);
  const monsters = namesOf(obj => obj.subtype === 'MONSTER');
  const traps = namesOf(obj => obj.subtype === 'TRAP');
  const terrains = namesOf(obj => obj.subtype === 'TERRAIN');
  const challenge = entries.find(([, obj]) => obj.subtype === 'CHALLENGE');
  const boss = entries.find(([, obj]) => obj.subtype === 'BOSS' || obj.specificType === 'PEDE');

  const weirdWalls = Array.from(map.weirdWalls ?? new Map()).map(
    ([wk, type]) => `${WEIRD_WALL_DISPLAY_NAMES[type] ?? type} (${wallName(wk.split('|').map(parseKey) as any)})`,
  );
  const gateKeyWalls = Array.from(map.weirdWalls ?? new Map()).filter(([, type]) => type === 'GATE' || type === 'GATE_KEY');

  const wallSetting = lastOptions
    ? (lastOptions.randomWalls ? 'Random wall count' : `Exact wall count ${lastOptions.exactWalls ?? 'n/a'}`)
    : 'Unknown';

  const startCellKey = entries.find(([, obj]) => obj.category === 'START')?.[0];
  const goalValidity = goals.map(g => {
    const path = map.linePaths.get(g[0]);
    if (!path || !startCellKey) return `${g[1].name}: unknown`;
    const { valid } = evaluateGoalPath(path, parseKey(startCellKey), parseKey(g[0]), map.objects, map.walls, map.height, map.weirdWalls);
    return `${g[1].name}: ${valid ? 'Valid' : 'Invalid'}`;
  });
  const crushingOk = crushingWallsPlacementIsValid(map.objects, map.walls, map.height);
  const whisperingOk = whisperingMobPlacementIsValid(map.objects, map.walls, map.height, map.weirdWalls);

  const summary = map.chestDifficultySummary;
  const chestScores = (map.chestDifficultyScores ?? []).map(s => {
    const tier = chestScoreTier(s.score, map.biggerDungeons);
    return `${s.name} @ ${coord(s.cell)}: ${titleCase(tier)} (${s.score.toFixed(1)})`;
  });

  const size = map.biggerDungeons ? '6x8' : '6x6';
  const seed = map.seed != null ? String(map.seed) : 'none';

  rows.push({ label: 'Seed', value: seed });
  rows.push({ label: 'Seed lock', value: seedLocked ? 'On' : 'Off' });
  rows.push({ label: 'Board size', value: size });
  rows.push({ label: 'Stage', value: progressionLabel(map.progressionLevel) });
  rows.push({ label: 'Kickstarter content', value: map.kickstarterEnabled ? 'On' : 'Off' });
  rows.push({ label: 'Chest difficulty (requested / achieved)', value: `${summary.requested} / ${summary.achieved}${summary.downgraded ? ' (downgraded)' : ''}` });
  rows.push({ label: 'Chest spread', value: titleCase(map.chestSpread) });
  rows.push({
    label: 'Chest scores',
    value: `${listOrNone(chestScores)} | avg ${summary.average.toFixed(1)}, easiest ${summary.easiest.toFixed(1)}, hardest ${summary.hardest.toFixed(1)}, spread ${summary.spread.toFixed(1)}`,
  });
  if (summary.notice) rows.push({ label: 'Chest notice', value: summary.notice });
  rows.push({ label: 'Monsters', value: listOrNone(monsters) });
  rows.push({ label: 'Traps', value: listOrNone(traps) });
  rows.push({ label: 'Terrain', value: map.terrainEnabled ? `Enabled — ${listOrNone(terrains)}` : 'Disabled' });
  rows.push({
    label: 'Challenge',
    value: challenge ? `${challenge[1].name}` : map.challengeType === 'NONE' ? 'None' : (CHALLENGE_DISPLAY_NAMES[map.challengeType as keyof typeof CHALLENGE_DISPLAY_NAMES] ?? map.challengeType),
  });
  rows.push({
    label: 'Boss',
    value: boss ? `${boss[1].name} @ ${coord(parseKey(boss[0]))}` : (BOSS_DISPLAY_NAMES[map.bossMonster] ?? map.bossMonster ?? 'None'),
  });
  rows.push({
    label: 'Weird walls setting',
    value: map.weirdWallsSelection === 'RANDOM' ? 'Random Weird Walls' : (WEIRD_WALL_DISPLAY_NAMES[map.weirdWallsSelection] ?? map.weirdWallsSelection),
  });
  rows.push({ label: 'Weird walls placed', value: listOrNone(weirdWalls) });
  rows.push({ label: 'Gate & Key', value: map.weirdWallsSelection === 'GATE_KEY' || gateKeyWalls.length ? `Active (${gateKeyWalls.length} gate wall${gateKeyWalls.length === 1 ? '' : 's'})` : 'Not used' });
  rows.push({ label: 'Regular walls', value: `${map.walls.size} (${wallSetting})` });
  rows.push({ label: 'Start', value: listOrNone(start) });
  rows.push({ label: 'Exit', value: listOrNone(exits) });
  rows.push({ label: 'Chests', value: listOrNone(chests) });
  rows.push({ label: 'Coordinates display', value: coordMode === 'frame' ? 'Outer Frame' : 'In-cell' });
  rows.push({
    label: 'Validation',
    value: `${listOrNone(goalValidity)}; Crushing Walls: ${crushingOk ? 'Satisfied / not selected' : 'Invalid'}; Whispering Mob: ${whisperingOk ? 'Satisfied / not selected' : 'Invalid'}; attempts ${map.attempts}`,
  });
  if (url) rows.push({ label: 'Page URL', value: url });

  return { seed, size, difficultyLabel: `${summary.requested}${summary.achieved !== summary.requested ? `→${summary.achieved}` : ''}`, rows };
}

export function formatReport(captured: CapturedReport, note: string): string {
  const trimmed = note.trim();
  return [
    trimmed ? trimmed : '(No note provided)',
    '',
    '--- Auto-captured map settings ---',
    'App: LairsDungeonGenerator',
    ...captured.rows.map(r => `${r.label}: ${r.value}`),
    `Reported at: ${new Date().toLocaleString()}`,
  ].join('\n');
}

export default function ReportMapDialog({ map, lastOptions, seedLocked, coordMode }: ReportMapDialogProps) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const captured = useMemo(
    () => captureMapReport(map, lastOptions, seedLocked, coordMode),
    // Re-capture (including the current URL) whenever the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map, lastOptions, seedLocked, coordMode, open],
  );

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const subject = `[Lairs Map Report] Seed ${captured.seed} (${captured.size}, ${captured.difficultyLabel})`;

  const handleEmail = () => {
    const body = formatReport(captured, note);
    window.location.href = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopy = async () => {
    const text = [`To: ${REPORT_EMAIL}`, `Subject: ${subject}`, '', formatReport(captured, note)].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    }
    setCopied(true);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1.5 border-primary/40 px-2.5 text-xs font-serif text-primary hover:bg-primary/10">
          <Flag className="h-3.5 w-3.5" />
          Report Map
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-border/60 bg-card font-serif stone-texture sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary" style={{ fontFamily: 'Cinzel, serif' }}>Report This Map</DialogTitle>
          <DialogDescription>Seed and all selected options are attached automatically.</DialogDescription>
        </DialogHeader>

        <details className="rounded border border-border/30 bg-background/40 p-3 text-xs" open>
          <summary className="cursor-pointer font-serif text-sm text-primary">
            Captured map settings
            <span className="ml-2 font-mono text-muted-foreground">Seed {captured.seed} · {captured.size} · {captured.difficultyLabel}</span>
          </summary>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            {captured.rows.map(r => (
              <div key={r.label} className="contents">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd className="break-words font-mono text-foreground/90">{r.value}</dd>
              </div>
            ))}
          </dl>
        </details>

        <div className="space-y-1.5">
          <label htmlFor="report-note" className="text-sm text-muted-foreground">Your note (optional)</label>
          <Textarea
            id="report-note"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="What felt off, broken, or surprising about this map?"
            className="min-h-[96px] bg-background/50 font-sans text-sm"
          />
        </div>

        <p className="text-[11px] text-muted-foreground/70">
          Reports go to <span className="font-mono">{REPORT_EMAIL}</span>. If your device doesn't open an email app, use Copy Report and paste it into an email.
        </p>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={handleCopy} className="gap-1.5">
              <Copy className="h-4 w-4" />
              {copied ? 'Copied!' : 'Copy Report'}
            </Button>
            <Button variant="default" onClick={handleEmail} className="gap-1.5">
              <Mail className="h-4 w-4" />
              Email Report
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
