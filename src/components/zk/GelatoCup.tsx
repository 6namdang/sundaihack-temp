import { FLAVORS, type FlavorId } from "@/lib/zikelato";

type Props = { flavors: FlavorId[]; capacity?: number; remaining?: number; size?: number; label?: string; tint?: string };

/** Sculptural gelato cup. `remaining` (0–1) gently lowers the scoops as spoonfuls are taken. `tint` colours the empty cup. */
export function GelatoCup({ flavors, capacity = flavors.length || 1, remaining = 1, size = 160, label, tint }: Props) {
  const slots = Math.max(capacity, 1);
  const r = Math.max(0.12, Math.min(1, remaining));
  const w = 120;
  const scoopW = slots === 1 ? 70 : slots === 2 ? 52 : 40;
  const gap = slots === 1 ? 0 : (w - 30 - scoopW * slots) / (slots - 1);
  return (
    <svg viewBox="0 0 120 130" width={size} height={(size * 130) / 120} role="img" aria-label={label ?? `Cup with ${flavors.map((f) => FLAVORS[f].label).join(", ") || "no flavors yet"}`}>
      {Array.from({ length: slots }).map((_, i) => {
        const f = flavors[i];
        const cx = 15 + scoopW / 2 + i * (scoopW + gap);
        const cy = 60;
        return (
          <g key={i} className="scoop" style={{ transform: `scaleY(${f ? r : 1})`, opacity: f ? 1 : 0.9 }}>
            <path
              d={`M ${cx - scoopW / 2} ${cy} a ${scoopW / 2} ${scoopW / 2.2} 0 0 1 ${scoopW} 0 z`}
              fill={f ? FLAVORS[f].fill : "transparent"}
              stroke={f ? "none" : tint ?? "var(--border)"}
              strokeOpacity={f || !tint ? 1 : 0.8}
              strokeDasharray={f ? undefined : "3 3"}
              strokeWidth="1.2"
            />
            {f && <ellipse cx={cx - scoopW / 6} cy={cy - scoopW / 4} rx={scoopW / 8} ry={scoopW / 14} fill="var(--card)" opacity="0.45" />}
          </g>
        );
      })}
      <path d="M 8 60 L 112 60 L 98 124 Q 97 128 92 128 L 28 128 Q 23 128 22 124 Z" fill={tint ? "var(--card)" : "var(--cup)"} stroke={tint ?? "var(--border)"} strokeOpacity={tint ? 0.55 : 1} strokeWidth="1.2" />
      <path d="M 8 60 L 112 60" stroke="var(--ring)" strokeWidth="1.2" opacity="0.5" />
    </svg>
  );
}

/** A gelato tub seen from the front, used on the flavor counter. */
export function Tub({ flavor }: { flavor: FlavorId }) {
  return (
    <svg viewBox="0 0 120 70" className="h-20 w-auto" aria-hidden>
      <path d="M 10 38 C 20 14, 40 22, 50 16 C 64 8, 80 22, 92 16 C 104 12, 112 26, 110 38 Z" fill={FLAVORS[flavor].fill} />
      <path d="M 6 36 L 114 36 L 108 66 L 12 66 Z" fill="var(--card)" stroke="var(--border)" strokeWidth="1.2" />
    </svg>
  );
}
