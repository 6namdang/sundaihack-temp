// "What are you researching?" - the landing gate, and the scenery that changes with the answer.
// The scenery is drawn with CSS only (tinted washes and slowly drifting 3D cubes), so there is
// nothing to download. Pre-rendered background images per subject can replace it later: put the
// image behind `.zk-scene` and keep the cubes or drop them.
import { useEffect, useRef } from "react";
import { SUBJECTS, SUBJECT_SCENE, subjectMoves, type Subject } from "@/lib/tutor/unstuck-tools";

const CSS = `
.zk-scene{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;perspective:700px;transition:background .6s}
.zk-cube{position:absolute;width:var(--s);height:var(--s);transform-style:preserve-3d;transform:rotateX(-24deg) rotateY(34deg);animation:zk-bob var(--d) ease-in-out infinite alternate;opacity:.85}
.zk-cube i{position:absolute;inset:0;border-radius:3px;background:var(--c)}
.zk-cube i:nth-child(1){transform:translateZ(calc(var(--s) / 2))}
.zk-cube i:nth-child(2){transform:rotateY(90deg) translateZ(calc(var(--s) / 2));filter:brightness(.86)}
.zk-cube i:nth-child(3){transform:rotateX(90deg) translateZ(calc(var(--s) / 2));filter:brightness(1.1)}
@keyframes zk-bob{from{translate:0 0}to{translate:var(--dx) var(--dy)}}
@media (prefers-reduced-motion: reduce){.zk-cube{animation:none}}
.zk-gate{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:16px;background:rgba(251,248,252,.72);backdrop-filter:blur(8px)}
.zk-gate-box{width:100%;max-width:560px;max-height:100%;overflow:auto;text-align:center}
.zk-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.zk-tile{min-height:72px;border-radius:16px;border:2px solid transparent;padding:10px 6px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.zk-tile:hover,.zk-tile:focus-visible{border-color:currentColor;outline:none}
.zk-dot{display:flex;gap:3px}.zk-dot span{width:12px;height:12px;border-radius:3px}
`;

// Fixed pseudo-random layout: the same on the server and in the browser, so the page hydrates cleanly.
const CUBES = Array.from({ length: 14 }, (_, i) => {
  const r = (salt: number) => {
    const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: `${(r(1) * 94).toFixed(1)}%`,
    top: `${(r(2) * 90).toFixed(1)}%`,
    size: `${14 + Math.round(r(3) * 34)}px`,
    duration: `${(5 + r(4) * 7).toFixed(1)}s`,
    dx: `${Math.round(r(5) * 30 - 15)}px`,
    dy: `${-Math.round(10 + r(6) * 34)}px`,
    delay: `-${(r(7) * 6).toFixed(1)}s`,
  };
});

/** The background behind the page. Decorative only. */
export function SubjectScene({ subject }: { subject: Subject }) {
  const scene = SUBJECT_SCENE[subject];
  return (
    <>
      <style>{CSS}</style>
      <div
        className="zk-scene"
        aria-hidden
        style={{
          background: `radial-gradient(1200px 600px at 80% -10%, ${scene.bg[1]} 0, transparent 60%), radial-gradient(900px 520px at -10% 110%, ${scene.bg[0]} 0, transparent 62%)`,
        }}
      >
        {CUBES.map((cube, i) => (
          <div
            key={i}
            className="zk-cube"
            style={
              {
                left: cube.left,
                top: cube.top,
                animationDelay: cube.delay,
                "--s": cube.size,
                "--d": cube.duration,
                "--dx": cube.dx,
                "--dy": cube.dy,
                "--c": scene.cubes[i % scene.cubes.length],
              } as React.CSSProperties
            }
          >
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
    </>
  );
}

/** The question asked on landing. Picking a subject changes the scenery and the coach's moves. */
export function SubjectGate({ onPick }: { onPick: (subject: Subject) => void }) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus(), []);
  return (
    <div className="zk-gate" role="dialog" aria-modal="true" aria-labelledby="zk-gate-title">
      <div className="zk-gate-box card-soft p-6">
        <h2 id="zk-gate-title" className="text-3xl">
          What are you researching?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick the closest. It changes the scenery and the moves your coach can reach for.
        </p>
        <div className="zk-tiles">
          {SUBJECTS.filter((subject) => subject !== "other").map((subject, i) => (
            <button
              key={subject}
              ref={i === 0 ? firstRef : undefined}
              type="button"
              className="zk-tile bg-secondary"
              onClick={() => onPick(subject)}
            >
              <span className="zk-dot" aria-hidden>
                {SUBJECT_SCENE[subject].cubes.map((color) => (
                  <span key={color} style={{ background: color }} />
                ))}
              </span>
              {subjectMoves(subject).n}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="zk-tile mt-3 w-full bg-secondary"
          style={{ minHeight: 48 }}
          onClick={() => onPick("other")}
        >
          Something else
        </button>
      </div>
    </div>
  );
}
