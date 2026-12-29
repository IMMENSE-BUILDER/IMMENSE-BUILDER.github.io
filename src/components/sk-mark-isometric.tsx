import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

type Pt2 = [number, number];

// Isometric projection parameters (true 30 deg angle)
const UNIT = 31;
const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;
const OX = 282;
const OY = 42;
const REST_HEIGHT = 28;
const PRESSED_HEIGHT = 10;

function proj(u: number, v: number, z: number): Pt2 {
  return [
    Number((OX + (u - v) * UNIT * COS30).toFixed(2)),
    Number((OY + (u + v) * UNIT * SIN30 - z).toFixed(2)),
  ];
}

// Single non-self-intersecting clockwise polygons in (u, v) drafting plane
const POLY_S: Pt2[] = [
  [0, 0],
  [3.6, 0],
  [3.6, 1.05],
  [1.05, 1.05],
  [1.05, 2.0],
  [3.6, 2.0],
  [3.6, 5.0],
  [0, 5.0],
  [0, 3.95],
  [2.55, 3.95],
  [2.55, 3.0],
  [0, 3.0],
];

const POLY_K: Pt2[] = [
  [4.7, 0],
  [5.75, 0],
  [5.75, 2.0],
  [7.65, 0],
  [8.95, 0],
  [6.9, 2.45],
  [9.0, 5.0],
  [7.65, 5.0],
  [5.75, 2.95],
  [5.75, 5.0],
  [4.7, 5.0],
];

function signedArea(poly: Pt2[]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    sum += x1 * y2 - x2 * y1;
  }
  return sum / 2;
}

function normalizeCW(poly: Pt2[]): Pt2[] {
  // In screen-like (u, v) where u+v increases toward viewer, positive area = CW.
  return signedArea(poly) < 0 ? [...poly].reverse() : poly;
}

function pathFromPts(pts: Pt2[]): string {
  return (
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`)
      .join(" ") + " Z"
  );
}

interface WallQuad {
  d: string;
  depth: number;
  side: "u" | "v";
}

function buildLetterGeometry(raw: Pt2[], z: number) {
  const poly = normalizeCW(raw);
  const topPts = poly.map(([u, v]) => proj(u, v, z));
  const botPts = poly.map(([u, v]) => proj(u, v, 0));

  const walls: WallQuad[] = [];
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length;
    const [u1, v1] = poly[i];
    const [u2, v2] = poly[j];
    const du = u2 - u1;
    const dv = v2 - v1;
    // Outward normal for CW polygon in (u right, v down) is (dv, -du).
    // Viewer looks along (-1, -1), so face is front-facing when n dot (1, 1) > 0 => dv - du > 0.
    if (dv - du > 0.01) {
      walls.push({
        d: pathFromPts([topPts[i], topPts[j], botPts[j], botPts[i]]),
        depth: (u1 + v1 + u2 + v2) * 0.5,
        side: Math.abs(dv) >= Math.abs(du) ? "u" : "v",
      });
    }
  }

  walls.sort((a, b) => a.depth - b.depth);

  // Full wireframe stroke path: top loop + visible bottom edges + vertical edges
  const strokeSegs: string[] = [pathFromPts(topPts)];
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length;
    const [u1, v1] = poly[i];
    const [u2, v2] = poly[j];
    const du = u2 - u1;
    const dv = v2 - v1;
    if (dv - du > 0.01) {
      strokeSegs.push(
        `M${botPts[i][0]} ${botPts[i][1]} L${botPts[j][0]} ${botPts[j][1]}`
      );
      strokeSegs.push(
        `M${topPts[i][0]} ${topPts[i][1]} L${botPts[i][0]} ${botPts[i][1]}`
      );
      strokeSegs.push(
        `M${topPts[j][0]} ${topPts[j][1]} L${botPts[j][0]} ${botPts[j][1]}`
      );
    }
  }

  return {
    topPath: pathFromPts(topPts),
    walls,
    strokePath: strokeSegs.join(" "),
    depth: poly.reduce((s, [u, v]) => s + u + v, 0) / poly.length,
  };
}

// Crisp subtle Web Audio mechanical key click (zero external assets)
function playMechanicalClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
    setTimeout(() => void ctx.close(), 120);
  } catch {
    // Ignore autoplay or restricted audio contexts
  }
}

export function SKMarkIsometric() {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [pressed, setPressed] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, { margin: "80px" });

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.45);
  const cx = useSpring(useTransform(mouseX, [0, 1], [0, 560]), {
    stiffness: 260,
    damping: 28,
    mass: 0.15,
  });
  const cy = useSpring(useTransform(mouseY, [0, 1], [0, 320]), {
    stiffness: 260,
    damping: 28,
    mass: 0.15,
  });

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth);
      mouseY.set(e.clientY / window.innerHeight);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [shouldReduceMotion, isInView, mouseX, mouseY]);

  const z = pressed ? PRESSED_HEIGHT : REST_HEIGHT;

  const rest = useMemo(
    () => [
      buildLetterGeometry(POLY_S, REST_HEIGHT),
      buildLetterGeometry(POLY_K, REST_HEIGHT),
    ],
    []
  );
  const active = useMemo(
    () => [
      buildLetterGeometry(POLY_S, z),
      buildLetterGeometry(POLY_K, z),
    ],
    [z]
  );

  // Angle callout at the top-rightmost vertex of K: (8.95, 0)
  const vertex = proj(8.95, 0, REST_HEIGHT);
  const arcR = 54;
  const angleRad = Math.PI / 6;
  const startPt: Pt2 = [vertex[0] + arcR, vertex[1]];
  const endPt: Pt2 = [
    vertex[0] + arcR * Math.cos(angleRad),
    vertex[1] + arcR * Math.sin(angleRad),
  ];
  const labelPt: Pt2 = [
    vertex[0] + (arcR + 18) * Math.cos(angleRad / 2),
    vertex[1] + (arcR + 18) * Math.sin(angleRad / 2),
  ];

  // Isometric construction grid guides extending cleanly past viewBox
  const guide1A = proj(-4, 0, 0);
  const guide1B = proj(14, 0, 0);
  const guide2A = proj(-4, 5, 0);
  const guide2B = proj(14, 5, 0);
  const guide3A = proj(0, -4, 0);
  const guide3B = proj(0, 10, 0);
  const guide4A = proj(9, -4, 0);
  const guide4B = proj(9, 10, 0);

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 560 288"
      className="h-auto w-full cursor-pointer touch-manipulation overflow-visible select-none [--pattern:color-mix(in_oklab,var(--foreground)_13%,var(--background))] [--stroke:color-mix(in_oklab,var(--foreground)_20%,var(--background))] [--wall-a:color-mix(in_oklab,var(--foreground)_6%,var(--background))] [--wall-b:color-mix(in_oklab,var(--foreground)_3%,var(--background))]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Isometric SK monogram"
      onPointerDown={() => {
        setPressed(true);
        playMechanicalClick();
      }}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
    >
      <defs>
        <pattern
          id={`sk-hatch-${uid}`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-1 1l2-2M0 9l9-9M8 10l2-2"
            stroke="var(--pattern)"
            strokeWidth="1"
          />
        </pattern>

        <motion.radialGradient
          id={`sk-sheen-${uid}`}
          cx={cx}
          cy={cy}
          r="190"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            stopColor="var(--foreground)"
            stopOpacity="0.9"
          />
          <stop
            offset="1"
            stopColor="var(--foreground)"
            stopOpacity="0"
          />
        </motion.radialGradient>
      </defs>

      {/* Dashed isometric drafting plane lines */}
      <g className="stroke-line" strokeWidth="1" strokeDasharray="4 2">
        <line x1={guide1A[0]} y1={guide1A[1]} x2={guide1B[0]} y2={guide1B[1]} />
        <line x1={guide2A[0]} y1={guide2A[1]} x2={guide2B[0]} y2={guide2B[1]} />
        <line x1={guide3A[0]} y1={guide3A[1]} x2={guide3B[0]} y2={guide3B[1]} />
        <line x1={guide4A[0]} y1={guide4A[1]} x2={guide4B[0]} y2={guide4B[1]} />
      </g>

      {/* Render S and K extruded geometry (S is back, K is front in painter's order) */}
      {[0, 1].map((idx) => {
        const g = active[idx];
        const r = rest[idx];
        return (
          <g key={idx}>
            {/* Extruded vertical walls */}
            {g.walls.map((w, wi) => (
              <path
                key={wi}
                d={w.d}
                style={{
                  fill: w.side === "u" ? "var(--wall-a)" : "var(--wall-b)",
                  transition: shouldReduceMotion
                    ? "none"
                    : "d 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            ))}

            {/* Solid background occluding top face + diagonal CAD hatch */}
            <path
              d={g.topPath}
              className="fill-background"
              style={{
                transition: shouldReduceMotion
                  ? "none"
                  : "d 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
            <path
              d={g.topPath}
              fill={`url(#sk-hatch-${uid})`}
              style={{
                transition: shouldReduceMotion
                  ? "none"
                  : "d 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />

            {/* Crisp static edge strokes + cursor-tracking radial sheen highlight */}
            <path
              d={g.strokePath}
              stroke="var(--stroke)"
              strokeWidth="1"
              strokeLinejoin="round"
              style={{
                transition: shouldReduceMotion
                  ? "none"
                  : "d 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
            <path
              d={g.strokePath}
              stroke={`url(#sk-sheen-${uid})`}
              strokeWidth="1.25"
              strokeLinejoin="round"
              style={{
                transition: shouldReduceMotion
                  ? "none"
                  : "d 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />

            {/* Subtle ghost outline showing rest height when pressed */}
            {pressed && (
              <path
                d={r.topPath}
                className="stroke-line"
                strokeWidth="0.75"
                strokeDasharray="3 3"
              />
            )}
          </g>
        );
      })}

      {/* 30 deg CAD angle annotation */}
      <g
        className="pointer-events-none text-dimension max-sm:hidden"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      >
        <line
          x1={vertex[0]}
          y1={vertex[1]}
          x2={startPt[0] + 10}
          y2={startPt[1]}
        />
        <path
          d={`M${startPt[0]} ${startPt[1]} A${arcR} ${arcR} 0 0 1 ${endPt[0]} ${endPt[1]}`}
        />
        <path
          className="fill-background"
          d="M0 0 7-2.6v5.2Z"
          transform={`translate(${startPt[0]} ${startPt[1]}) rotate(90)`}
        />
        <path
          className="fill-background"
          d="M0 0 7-2.6v5.2Z"
          transform={`translate(${endPt[0]} ${endPt[1]}) rotate(-60)`}
        />
        <text
          className="fill-dimension-foreground font-mono select-none"
          x={labelPt[0]}
          y={labelPt[1]}
          stroke="none"
          fontSize="11"
          textAnchor="middle"
          dominantBaseline="central"
        >
          30°
        </text>
      </g>
    </motion.svg>
  );
}
