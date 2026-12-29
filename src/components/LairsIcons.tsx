import type { ReactNode } from 'react';

/**
 * Custom inline SVG silhouettes for Lairs monsters and traps.
 * All icons share a 64×64 viewBox, use filled silhouettes in currentColor, and carve
 * inner detail with dark cut-outs (#140e0a, matching the dark stone tiles) so they stay
 * readable at 24–44px. Accent details use fixed colours where they add flavour.
 */

const CUT = '#140e0a';

function Icon({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="currentColor">
      {children}
    </svg>
  );
}

// ───────────────────────────── Monsters ─────────────────────────────

/** Hungry Blob: oozing slime mound with glossy highlight, dripping base, eyes and maw. */
export function BlobIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M9 46C9 28 17 13 32 13s23 15 23 33c0 3 1 6 3 9-3 1-6 0-7-2-1 4-4 6-6 3-1 3-4 4-6 2-2 3-5 3-7 1-2 2-5 2-7-1-2 3-5 2-6-2-1 2-4 3-7 2 2-3 3-6 3-9Z" />
      <path d="M19 30c1-6 5-11 11-12" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" opacity="0.45" />
      <ellipse cx="25" cy="34" rx="3.4" ry="4.4" fill={CUT} />
      <ellipse cx="39" cy="34" rx="3.4" ry="4.4" fill={CUT} />
      <circle cx="26" cy="32.5" r="1.2" fill="#fff" opacity="0.85" />
      <circle cx="40" cy="32.5" r="1.2" fill="#fff" opacity="0.85" />
      <path d="M23 43c2-2 4 1 6 0s3-2 5 0 4-1 7 0c-1 5-5 7-9 7s-8-2-9-7Z" fill={CUT} />
      <path d="M27 44.5l1.5 2.5 1.5-2.5M35 44.5l1.5 2.5 1.5-2.5" fill="#fff" opacity="0.8" />
    </Icon>
  );
}

/** Tanglethorn: thorny briar beast, twisting vines around a dark core with glaring eyes. */
export function TanglethornIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* outer thorns */}
      <path d="M32 4l3 8-6 0ZM56 20l-8 3 2-6ZM60 44l-9-2 5-5ZM44 60l-3-8 6 1ZM20 60l3-8-6 1ZM4 44l9-2-5-5ZM8 20l8 3-2-6Z" />
      {/* thorny ring of vines */}
      <path d="M32 10c13 0 22 9 22 22s-9 22-22 22-22-9-22-22 9-22 22-22Z" />
      <circle cx="32" cy="32" r="14" fill={CUT} />
      {/* twisting inner vines */}
      <path d="M19 30c3-6 9-9 15-8M45 36c-2 6-8 9-14 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 20l-2-6 5 3M44 46l3 6-6-2M46 22l6-2-3 5M18 44l-6 2 3-5" />
      {/* core eyes */}
      <path d="M23 30l7 3-7 2ZM41 30l-7 3 7 2Z" fill="#fde68a" />
      <path d="M27 40c3 2 7 2 10 0" fill="none" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

/** Autoflail: spiked morningstar ball on a swinging chain from a gear hub. */
export function AutoflailIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* gear hub */}
      <path d="M11 4h6v4h-6ZM4 11h4v6H4ZM20 11h4v6h-4ZM11 20h6v4h-6ZM5.5 6.5l4 2-2 3-4-2ZM22.5 6.5l-4 2 2 3 4-2ZM5.5 21.5l4-2-2-3-4 2ZM22.5 21.5l-4-2 2-3 4 2Z" />
      <circle cx="14" cy="14" r="8" />
      <circle cx="14" cy="14" r="3.2" fill={CUT} />
      {/* chain links */}
      <ellipse cx="22.5" cy="21" rx="3.6" ry="2.2" transform="rotate(40 22.5 21)" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="28" cy="26" rx="3.6" ry="2.2" transform="rotate(40 28 26)" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="33.5" cy="31" rx="3.6" ry="2.2" transform="rotate(40 33.5 31)" fill="none" stroke="currentColor" strokeWidth="2.2" />
      {/* spikes */}
      <path d="M42 27l3 7h-6ZM42 61l3-7h-6ZM25 44l7-3v6ZM59 44l-7-3v6ZM30 32l6 4-4 4ZM54 32l-6 4 4 4ZM30 56l6-4-4-4ZM54 56l-6-4 4-4Z" />
      <circle cx="42" cy="44" r="12" />
      <circle cx="38" cy="40" r="3" fill="#fff" opacity="0.35" />
      <circle cx="42" cy="44" r="5" fill={CUT} opacity="0.55" />
    </Icon>
  );
}

/** Furniture Golem: hulking animated armchair/cabinet with glowing eyes and heavy limbs. */
export function GolemIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* backrest / cabinet */}
      <path d="M18 8a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v26H18Z" />
      {/* arms */}
      <path d="M6 24a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v22H6Z" />
      <path d="M46 24a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v22H46Z" />
      {/* seat */}
      <rect x="14" y="32" width="36" height="14" rx="3" />
      {/* legs / feet */}
      <path d="M16 46h8v12h-8ZM40 46h8v12h-8Z" />
      <path d="M14 56h12v4H14ZM38 56h12v4H38Z" />
      {/* panel lines */}
      <path d="M18 30h28" stroke={CUT} strokeWidth="2" opacity="0.6" />
      {/* glowing eyes */}
      <path d="M23 17h7v5h-7ZM34 17h7v5h-7Z" fill="#fde047" />
      <path d="M26 31h12v2H26Z" fill={CUT} opacity="0.7" />
      {/* rivets */}
      <circle cx="10" cy="25" r="1.5" fill={CUT} opacity="0.7" />
      <circle cx="54" cy="25" r="1.5" fill={CUT} opacity="0.7" />
    </Icon>
  );
}

function Hood({ x, y, s, eye }: { x: number; y: number; s: number; eye: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M16 2C8 2 4 10 4 20c0 6-2 12-3 18 4 2 8 3 15 3s11-1 15-3c-1-6-3-12-3-18C28 10 24 2 16 2Z" />
      <path d="M16 9c-5 0-7 5-7 11 0 4 3 7 7 7s7-3 7-7c0-6-2-11-7-11Z" fill={CUT} />
      <circle cx="13" cy="19" r="1.8" fill={eye} />
      <circle cx="19" cy="19" r="1.8" fill={eye} />
    </g>
  );
}

/** Whispering Mob: clustered trio of shadowy hooded figures with eerie eyes. */
export function MobIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <g opacity="0.85"><Hood x={0} y={16} s={0.78} eye="#a5f3fc" /></g>
      <g opacity="0.85"><Hood x={39} y={16} s={0.78} eye="#a5f3fc" /></g>
      <Hood x={16} y={6} s={1} eye="#67e8f9" />
      {/* whisper wisps */}
      <path d="M30 3c2-1 4 0 4 2M36 5c1-1 3-1 4 1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </Icon>
  );
}

/** Forge Hulk: broad-shouldered furnace juggernaut with glowing molten chest grate. */
export function HulkIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* arms */}
      <path d="M4 22h12v24H8a4 4 0 0 1-4-4Z" />
      <path d="M48 22h12v20a4 4 0 0 1-4 4h-8Z" />
      <path d="M5 46h11v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM48 46h11v8a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3Z" />
      {/* torso */}
      <path d="M14 20c0-3 2-5 5-5h26c3 0 5 2 5 5v26H14Z" />
      {/* head with chimney stack */}
      <path d="M27 4h10v4h-2v4h-6V8h-2Z" />
      <path d="M23 12h18v9H23Z" />
      <path d="M26 15.5h4v3h-4ZM34 15.5h4v3h-4Z" fill="#fde047" />
      {/* legs */}
      <path d="M18 46h11v13H18ZM35 46h11v13H35Z" />
      {/* molten chest grate */}
      <rect x="22" y="25" width="20" height="15" rx="2" fill={CUT} />
      <path d="M25 28h14M25 32.5h14M25 37h14" stroke="#fb923c" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M32 25v15" stroke="#fde047" strokeWidth="1.6" opacity="0.8" />
    </Icon>
  );
}

/** Spinblade Scuttler: circular sawblade with spider-like scuttler legs. */
export function SawIcon({ className }: { className?: string }) {
  const teeth = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const a1 = a - 0.16, a2 = a + 0.2;
    const r1 = 17, r2 = 23;
    const p = (ang: number, r: number) => `${(32 + Math.cos(ang) * r).toFixed(2)} ${(34 + Math.sin(ang) * r).toFixed(2)}`;
    return `M${p(a1, r1)}L${p(a - 0.02, r2)}L${p(a2, r1)}Z`;
  }).join('');
  return (
    <Icon className={className}>
      {/* legs */}
      <g fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 30L6 20l-3 6M15 38L3 38l-1 7M18 45L8 54l-5-2" />
        <path d="M48 30l10-10 3 6M49 38l12 0 1 7M46 45l10 9 5-2" />
      </g>
      <path d={teeth} />
      <circle cx="32" cy="34" r="17.5" />
      <circle cx="32" cy="34" r="11" fill={CUT} opacity="0.35" />
      <circle cx="32" cy="34" r="4" fill={CUT} />
      <circle cx="32" cy="34" r="1.8" fill="#f8fafc" opacity="0.8" />
      {/* angry eyes on the hub plate */}
      <path d="M22 27l6 3-6 1.5ZM42 27l-6 3 6 1.5Z" fill="#fecaca" />
    </Icon>
  );
}

/** Rootless Cactoid: spiky walking cactus creature with thorny arms and angry eyes. */
export function CactiIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* arms */}
      <path d="M8 22a3 3 0 0 1 6 0v8c0 2 1 3 3 3h4v6h-5a8 8 0 0 1-8-8Z" />
      <path d="M50 16a3 3 0 0 1 6 0v14a8 8 0 0 1-8 8h-5v-6h4c2 0 3-1 3-3Z" />
      {/* body */}
      <path d="M32 4c7 0 11 5 11 12v36a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V16c0-7 4-12 11-12Z" />
      {/* roots / feet */}
      <path d="M24 56h6v5h-6ZM34 56h6v5h-6Z" />
      <path d="M21 59h12v2H21ZM32 59h12v2H32Z" opacity="0.9" />
      {/* spines */}
      <g stroke="#ecfccb" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
        <path d="M26 12h-3M38 12h3M25 22h-3M39 28h3M25 36h-3M39 42h3M26 48h-3" />
        <path d="M8 27h-3M56 22h3M32 3v-2" />
      </g>
      <path d="M32 8v44" stroke={CUT} strokeWidth="1.4" opacity="0.35" />
      {/* angry eyes and mouth */}
      <path d="M24 24l6 3-6 2ZM40 24l-6 3 6 2Z" fill={CUT} />
      <path d="M27 36c2-2 3 1 5 0s3-2 5 0c-1 3-3 4-5 4s-4-1-5-4Z" fill={CUT} />
    </Icon>
  );
}

/** Fright Gobbler: wide-jawed toothy goblin devourer with big ears. */
export function GobIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* ears */}
      <path d="M14 22L2 12l4 16 8 2ZM50 22l12-10-4 16-8 2Z" />
      {/* head */}
      <path d="M32 8c12 0 20 8 20 19 0 5-1 9-3 12 1 9-7 17-17 17s-18-8-17-17c-2-3-3-7-3-12 0-11 8-19 20-19Z" />
      {/* eyes */}
      <path d="M19 23c2-3 7-3 9 0-2 3-7 3-9 0ZM36 23c2-3 7-3 9 0-2 3-7 3-9 0Z" fill="#fef08a" />
      <circle cx="23.5" cy="23" r="1.6" fill={CUT} />
      <circle cx="40.5" cy="23" r="1.6" fill={CUT} />
      {/* gaping toothy maw */}
      <path d="M16 33c5 3 27 3 32 0 0 12-7 19-16 19s-16-7-16-19Z" fill={CUT} />
      <path d="M18 34l2.5 6 2.5-5.5 2.5 6 2.5-5.5 2.5 6 2.5-5.5 2.5 5.5 2.5-6 2.5 6 2.5-5.5 2.5 6L46 34Z" fill="#fefce8" />
      <path d="M19 50l2.5-6 2.5 5.5 2.5-5.5 2.5 5.5 3-5.5 3 5.5 2.5-5.5 2.5 5.5 2.5-6 2.5 6" fill="none" stroke="#fefce8" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M26 47c2 2 10 2 12 0-1 3-3 4-6 4s-5-1-6-4Z" fill="#f87171" />
    </Icon>
  );
}

/** Gear Hound: mechanical hound head with clockwork gear at the shoulder and sharp fangs. */
export function HoundIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* gear shoulder */}
      <g opacity="0.95">
        <path d="M48 38h6v4h-6ZM48 54h6v4h-6ZM40 46h4v6h-4ZM58 46h4v6h-4ZM42 40l3 3-2.5 2.5-3-3ZM57.5 52.5l3 3-2.5 2.5-3-3ZM42.5 55.5l3-3 2.5 2.5-3 3ZM55 43l3-3 2.5 2.5-3 3Z" />
        <circle cx="51" cy="49" r="8" />
        <circle cx="51" cy="49" r="3.2" fill={CUT} />
      </g>
      {/* body */}
      <path d="M14 40h30v16H14Z" opacity="0.9" />
      <path d="M16 54h6v7h-6ZM34 54h6v7h-6Z" />
      {/* ears */}
      <path d="M14 20L10 4l12 8ZM40 20l4-16-12 8Z" />
      {/* head */}
      <path d="M27 10c9 0 15 6 15 14v6l6 4c2 1 2 4 0 5l-6 2c-2 5-7 8-15 8s-13-3-15-8l-6-2c-2-1-2-4 0-5l6-4v-6c0-8 6-14 15-14Z" />
      {/* eyes */}
      <path d="M18 24l7 2-7 3ZM36 24l-7 2 7 3Z" fill="#fde047" />
      {/* snout plate and nose */}
      <path d="M22 33h10l-5 5Z" fill={CUT} />
      <path d="M27 38v3" stroke={CUT} strokeWidth="2" strokeLinecap="round" />
      {/* fangs */}
      <path d="M19 40h16v2H19Z" fill={CUT} />
      <path d="M20 41l2 6 2-6ZM30 41l2 6 2-6Z" fill="#fefce8" />
      {/* bolts */}
      <circle cx="27" cy="17" r="1.6" fill={CUT} opacity="0.7" />
    </Icon>
  );
}

/** Devil's Carpet: curling flying rug with tasselled corners, menacing eye pattern, and fangs. */
export function CarpetIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* tassels */}
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M7 30L3 24M7 34H1M8 38L3 43M57 30l4-6M57 34h6M56 38l5 5" />
      </g>
      {/* rug body with curled ends */}
      <path d="M10 22c6-3 38-3 44 0 2 1 3 4 2 7l-2 9c-1 5 2 9 5 12-4 2-8 1-10-2-1 3-4 4-7 3H22c-3 1-6 0-7-3-2 3-6 4-10 2 3-3 6-7 5-12l-2-9c-1-3 0-6 2-7Z" />
      {/* border pattern */}
      <path d="M13 26c6-2 32-2 38 0M12 43c6 2 34 2 40 0" fill="none" stroke={CUT} strokeWidth="1.8" opacity="0.55" />
      {/* menacing eyes */}
      <path d="M18 32c3-4 9-4 12 0-3 4-9 4-12 0ZM34 32c3-4 9-4 12 0-3 4-9 4-12 0Z" fill="#fde047" />
      <circle cx="24" cy="32" r="1.8" fill={CUT} />
      <circle cx="40" cy="32" r="1.8" fill={CUT} />
      {/* fangs */}
      <path d="M26 39h12l-2 6-2-4-2 4-2-4-2 4Z" fill="#fefce8" />
    </Icon>
  );
}

/** Gloombat: dramatic spread-winged cave bat with glowing eyes. */
export function BatIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* ears */}
      <path d="M26 18l-2-10 7 6ZM38 18l2-10-7 6Z" />
      {/* wings and body */}
      <path d="M32 16c-3 0-5 2-6 5-4-3-9-5-14-4-4 1-8 4-10 8 4-1 7 0 9 2-4 1-7 4-8 8 4-2 7-2 10-1-2 3-3 6-2 9 3-4 7-6 11-6 2 4 5 7 6 11 1-2 2-4 4-4s3 2 4 4c1-4 4-7 6-11 4 0 8 2 11 6 1-3 0-6-2-9 3-1 6-1 10 1-1-4-4-7-8-8 2-2 5-3 9-2-2-4-6-7-10-8-5-1-10 1-14 4-1-3-3-5-6-5Z" />
      {/* wing ribs */}
      <path d="M25 24L12 27M25 29L14 35M26 34l-8 7M39 24l13 3M39 29l11 6M38 34l8 7" fill="none" stroke={CUT} strokeWidth="1.6" opacity="0.5" strokeLinecap="round" />
      {/* glowing eyes and fangs */}
      <path d="M27 24h4v3h-4ZM33 24h4v3h-4Z" fill="#fde047" />
      <path d="M29 31l1.5 3 1.5-3 1.5 3 1.5-3Z" fill="#f8fafc" />
    </Icon>
  );
}

/** Crackpot: cracked enchanted cauldron with lid, legs, and bubbling glow. */
export function PotIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* bubbles */}
      <circle cx="22" cy="10" r="3" opacity="0.8" />
      <circle cx="32" cy="5" r="2.2" opacity="0.7" />
      <circle cx="42" cy="11" r="2.6" opacity="0.8" />
      {/* lid, lifted and tilted */}
      <path d="M14 20c3-4 9-6 18-6s15 2 18 6Z" />
      <circle cx="32" cy="12.5" r="2" />
      {/* handles */}
      <path d="M10 26a6 6 0 0 0-6 6 6 6 0 0 0 6 6v-4a2 2 0 0 1 0-4Z" />
      <path d="M54 26a6 6 0 0 1 6 6 6 6 0 0 1-6 6v-4a2 2 0 0 0 0-4Z" />
      {/* rim */}
      <rect x="8" y="22" width="48" height="6" rx="3" />
      {/* body */}
      <path d="M12 28h40v6c0 11-8 18-20 18s-20-7-20-18Z" />
      {/* legs */}
      <path d="M17 49l-3 8h6l2-6ZM47 49l3 8h-6l-2-6Z" />
      {/* jagged crack */}
      <path d="M33 28l-3 6 4 3-4 6 3 3-2 5" fill="none" stroke="#a3e635" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      {/* angry eyes */}
      <path d="M17 34l6 2-6 2ZM47 34l-6 2 6 2Z" fill="#fef08a" />
    </Icon>
  );
}

// ───────────────────────────── Traps ─────────────────────────────

/** Greased Pit: dark chasm opening with slick dripping rim and falling warning lines. */
export function PitIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* stone rim */}
      <ellipse cx="32" cy="38" rx="28" ry="16" />
      <ellipse cx="32" cy="38" rx="21" ry="11" fill={CUT} />
      <ellipse cx="32" cy="40" rx="13" ry="6" fill="#000" opacity="0.6" />
      {/* grease drips on rim */}
      <path d="M16 44c0 4 1 6 2 8 1-2 2-4 2-8ZM46 45c0 3 1 5 2 7 1-2 2-4 2-7Z" fill="#fde68a" opacity="0.85" />
      {/* slick shine */}
      <path d="M12 34c3-4 8-7 14-8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.4" />
      {/* falling warning chevrons */}
      <path d="M26 6l6 6 6-6M26 14l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

/** Blink Runes: arcane rune circle / teleport sigil with sparkle warp arcs. */
export function BlinkIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="15" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
      {/* rune ticks */}
      <path d="M32 6v6M32 52v6M6 32h6M52 32h6M13.5 13.5l4 4M46.5 46.5l4 4M50.5 13.5l-4 4M17.5 46.5l-4 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {/* central rune glyph */}
      <path d="M32 19l9 13-9 13-9-13Z" />
      <path d="M32 25l5 7-5 7-5-7Z" fill={CUT} />
      {/* warp sparkles */}
      <path d="M50 4l1.5 3.5L55 9l-3.5 1.5L50 14l-1.5-3.5L45 9l3.5-1.5ZM12 52l1.2 2.8L16 56l-2.8 1.2L12 60l-1.2-2.8L8 56l2.8-1.2Z" fill="#f5f3ff" />
    </Icon>
  );
}

function Gremling({ x, y, s, r = 0 }: { x: number; y: number; s: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {/* wings */}
      <path d="M6 8C0 2-4 4-2 10c1 3 4 4 7 3ZM18 8c6-6 10-4 8 2-1 3-4 4-7 3Z" opacity="0.8" />
      {/* ears */}
      <path d="M6 6L3 0l5 3ZM18 6l3-6-5 3Z" />
      {/* body */}
      <path d="M12 3c5 0 8 4 8 9 0 6-3 11-8 11s-8-5-8-11c0-5 3-9 8-9Z" />
      <circle cx="9" cy="11" r="1.6" fill="#fef08a" />
      <circle cx="15" cy="11" r="1.6" fill="#fef08a" />
    </g>
  );
}

/** Gremling Swarm: tight swarm of tiny winged impish gremlings. */
export function SwarmIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <Gremling x={4} y={6} s={0.8} r={-15} />
      <Gremling x={38} y={4} s={0.8} r={15} />
      <Gremling x={20} y={22} s={1.05} />
      <Gremling x={2} y={38} s={0.75} r={-10} />
      <Gremling x={40} y={38} s={0.75} r={10} />
    </Icon>
  );
}

/** Crushing Walls: two heavy spiked stone slabs closing inward. */
export function WallsIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* left slab */}
      <path d="M4 6h14v52H4Z" />
      <path d="M18 12l6 4-6 4ZM18 26l6 4-6 4ZM18 40l6 4-6 4Z" />
      {/* right slab */}
      <path d="M46 6h14v52H46Z" />
      <path d="M46 12l-6 4 6 4ZM46 26l-6 4 6 4ZM46 40l-6 4 6 4Z" />
      {/* block seams */}
      <path d="M4 23h14M4 41h14M46 23h14M46 41h14" stroke={CUT} strokeWidth="1.8" opacity="0.6" />
      <path d="M11 6v17M11 41v17M53 23v18" stroke={CUT} strokeWidth="1.8" opacity="0.6" />
      {/* opposing arrows */}
      <path d="M27 32h-3l5-6v4h6v-4l5 6-5 6v-4h-6v4Z" transform="translate(-1 0)" />
      <path d="M38 32l-5-5v3h-2v4h2v3Z" opacity="0" />
    </Icon>
  );
}

/** Maddening Mantle: tattered cursed cloak with swirling hypnotic spiral. */
export function MadIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* hood */}
      <path d="M32 4c-7 0-11 5-11 11 0 3 1 5 2 7h18c1-2 2-4 2-7 0-6-4-11-11-11Z" />
      <path d="M32 9c-4 0-6 3-6 7 0 2 1 3 2 4h8c1-1 2-2 2-4 0-4-2-7-6-7Z" fill={CUT} />
      <circle cx="29.5" cy="16" r="1.5" fill="#fbcfe8" />
      <circle cx="34.5" cy="16" r="1.5" fill="#fbcfe8" />
      {/* cloak with tattered hem */}
      <path d="M23 21c-5 2-9 8-11 16l-4 19 6-3 3 5 4-5 3 5 4-4 4 4 4-5 3 5 3-5 6 3-4-19c-2-8-6-14-11-16Z" />
      {/* hypnotic spiral */}
      <path d="M32 38m0-1a1 1 0 0 1 1 1 3 3 0 0 1-3 3 5 5 0 0 1-5-5 7 7 0 0 1 7-7 9 9 0 0 1 9 9 11 11 0 0 1-4 8" fill="none" stroke={CUT} strokeWidth="2.4" strokeLinecap="round" />
      {/* clasp */}
      <circle cx="32" cy="23" r="2" fill="#fbcfe8" />
    </Icon>
  );
}

/** Dazzling Flares: sharp sunburst / flashbang burst with blinding rays. */
export function FlareIcon({ className }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const w = i % 2 === 0 ? 0.16 : 0.1;
    const rOut = i % 2 === 0 ? 30 : 24;
    const p = (ang: number, r: number) => `${(32 + Math.cos(ang) * r).toFixed(2)} ${(32 + Math.sin(ang) * r).toFixed(2)}`;
    return `M${p(a - w, 12)}L${p(a, rOut)}L${p(a + w, 12)}Z`;
  }).join('');
  return (
    <Icon className={className}>
      <path d={rays} />
      <circle cx="32" cy="32" r="13" />
      <circle cx="32" cy="32" r="8" fill="#fffbeb" opacity="0.9" />
      <circle cx="32" cy="32" r="4" fill="#fff" />
    </Icon>
  );
}

/** Howling Beetles: horned beetle silhouette with radiating sonic howl waves. */
export function HowlIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* howl waves */}
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" opacity="0.85">
        <path d="M14 14c-4 4-4 10 0 14M8 9c-7 7-7 17 0 24" />
        <path d="M50 14c4 4 4 10 0 14M56 9c7 7 7 17 0 24" />
      </g>
      {/* legs */}
      <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 30l-7-4-3 2M23 38h-8l-3 3M24 46l-7 4-2 4M40 30l7-4 3 2M41 38h8l3 3M40 46l7 4 2 4" />
      </g>
      {/* horns */}
      <path d="M27 16c-2-5-6-7-9-6 3 2 5 5 5 9ZM37 16c2-5 6-7 9-6-3 2-5 5-5 9Z" />
      {/* head */}
      <path d="M26 15h12v8H26Z" />
      <circle cx="29" cy="19" r="1.3" fill="#fef3c7" />
      <circle cx="35" cy="19" r="1.3" fill="#fef3c7" />
      {/* body / shell */}
      <path d="M32 22c8 0 13 7 13 17s-5 17-13 17-13-7-13-17 5-17 13-17Z" />
      <path d="M32 26v29" stroke={CUT} strokeWidth="2" opacity="0.7" />
      <path d="M22 30c3-3 6-4 8-4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
    </Icon>
  );
}

/** Befuddling Spores: mushroom cap puffing a swirling cloud of toxic spore dots. */
export function SporeIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* spore cloud */}
      <path d="M18 18c-5 0-8-3-7-7 1-3 4-4 6-3 1-4 6-6 9-3 2-3 8-3 10 0 3-2 8 0 8 4 3 0 5 3 4 6-1 3-4 4-7 4Z" opacity="0.55" />
      <circle cx="14" cy="24" r="2" opacity="0.8" />
      <circle cx="50" cy="23" r="2.2" opacity="0.8" />
      <circle cx="46" cy="30" r="1.5" opacity="0.7" />
      <circle cx="19" cy="31" r="1.5" opacity="0.7" />
      <circle cx="32" cy="2.5" r="1.5" opacity="0" />
      {/* cap */}
      <path d="M8 40c0-12 10-20 24-20s24 8 24 20c0 2-2 3-4 3H12c-2 0-4-1-4-3Z" />
      <circle cx="22" cy="32" r="3.2" fill={CUT} opacity="0.55" />
      <circle cx="34" cy="27" r="3.6" fill={CUT} opacity="0.55" />
      <circle cx="44" cy="34" r="2.8" fill={CUT} opacity="0.55" />
      {/* stem with face */}
      <path d="M24 43h16v9c0 5-3 8-8 8s-8-3-8-8Z" />
      <circle cx="29" cy="49" r="1.7" fill={CUT} />
      <circle cx="35" cy="49" r="1.7" fill={CUT} />
      <path d="M29 54c2 1.5 4 1.5 6 0" fill="none" stroke={CUT} strokeWidth="1.6" strokeLinecap="round" />
    </Icon>
  );
}

/** Chain Snares: interlocking heavy iron chain links caught in bear-trap snare jaws. */
export function SnareIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* chain links */}
      <rect x="6" y="6" width="18" height="12" rx="6" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(-35 15 12)" />
      <rect x="40" y="6" width="18" height="12" rx="6" fill="none" stroke="currentColor" strokeWidth="4" transform="rotate(35 49 12)" />
      <rect x="25" y="8" width="14" height="10" rx="5" fill="none" stroke="currentColor" strokeWidth="3.5" />
      {/* trap jaws with teeth */}
      <path d="M8 40c0-12 10-20 24-20s24 8 24 20Z" />
      <path d="M8 44c0 12 10 18 24 18s24-6 24-18Z" />
      <path d="M11 39l3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6" fill={CUT} />
      <path d="M11 45l3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6" fill={CUT} />
      <rect x="6" y="40" width="52" height="4" rx="1" fill={CUT} />
      {/* side springs */}
      <circle cx="6" cy="42" r="3" />
      <circle cx="58" cy="42" r="3" />
    </Icon>
  );
}

/** Siren's Sycamore: gnarled spooky tree with beckoning branches and musical lure notes. */
export function SirenIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      {/* canopy */}
      <path d="M32 4c6 0 9 3 10 6 5-1 10 2 10 7 0 2-1 4-2 5 4 1 6 4 5 8-1 3-4 5-7 5-2 3-5 4-8 3H24c-3 1-6 0-8-3-3 0-6-2-7-5-1-4 1-7 5-8-1-1-2-3-2-5 0-5 5-8 10-7 1-3 4-6 10-6Z" />
      {/* trunk and roots */}
      <path d="M28 36h8c0 8 1 14 4 20h-6l-2-6-2 6h-6c3-6 4-12 4-20Z" />
      <path d="M22 56h20v4H22Z" />
      {/* beckoning branch arms */}
      <path d="M28 40c-5 0-8-3-10-7l-3 1c2 6 6 10 13 11ZM36 40c5 0 8-3 10-7l3 1c-2 6-6 10-13 11Z" />
      {/* hollow eyes and singing mouth */}
      <path d="M25 18c1-2 4-2 5 0-1 2-4 2-5 0ZM34 18c1-2 4-2 5 0-1 2-4 2-5 0Z" fill="#fef08a" />
      <ellipse cx="32" cy="27" rx="3" ry="4" fill={CUT} />
      {/* lure notes */}
      <g fill="#fef9c3">
        <path d="M54 40v9a3 2.2 0 1 1-1.5-2V43l-5 1.5v7a3 2.2 0 1 1-1.5-2v-8Z" />
        <path d="M10 42v7a2.5 2 0 1 1-1.5-1.8v-6Z" />
        <path d="M8.5 41.5l5-1.5v3l-5 1.5Z" />
      </g>
    </Icon>
  );
}

// ───────────────────────────── Registry ─────────────────────────────

export const MONSTER_ICONS: Record<string, (p: { className?: string }) => ReactNode> = {
  BLOB: BlobIcon,
  TANGLETHORN: TanglethornIcon,
  AUTOFLAIL: AutoflailIcon,
  GOLEM: GolemIcon,
  MOB: MobIcon,
  HULK: HulkIcon,
  SAW: SawIcon,
  CACTI: CactiIcon,
  GOB: GobIcon,
  HOUND: HoundIcon,
  CARPET: CarpetIcon,
  BAT: BatIcon,
  POT: PotIcon,
};

export const TRAP_ICONS: Record<string, (p: { className?: string }) => ReactNode> = {
  PIT: PitIcon,
  BLINK: BlinkIcon,
  SWARM: SwarmIcon,
  WALLS: WallsIcon,
  MAD: MadIcon,
  FLARE: FlareIcon,
  HOWL: HowlIcon,
  SPORE: SporeIcon,
  SNARE: SnareIcon,
  SIREN: SirenIcon,
};

export const LAIRS_HAZARD_ICONS = { ...MONSTER_ICONS, ...TRAP_ICONS };
