import { useMemo } from "react";

interface GuillocheProps {
  className?: string;
  /** Number of woven ellipses in the outer & inner rings. */
  loops?: number;
  /** Stroke width in the 400x400 viewBox (non-scaling is handled by CSS). */
  strokeWidth?: number;
}

/**
 * A parametric banknote rosette, drawn as layered rotated ellipses and a
 * scalloped rose curve. Purely decorative — deterministic geometry, no deps.
 */
export function Guilloche({ className = "", loops = 36, strokeWidth = 0.8 }: GuillocheProps) {
  const geometry = useMemo(() => {
    const ellipses: Array<{ rx: number; ry: number; rotate: number; key: string }> = [];
    for (let i = 0; i < loops; i += 1) {
      const rotate = (i * 180) / loops;
      const breath = 1 + 0.035 * Math.sin((i / loops) * Math.PI * 4);
      ellipses.push({ rx: 186 * breath, ry: 44 * breath, rotate, key: `outer-${i}` });
    }
    for (let i = 0; i < Math.round(loops * 0.66); i += 1) {
      const rotate = (i * 180) / Math.round(loops * 0.66) + 3.5;
      ellipses.push({ rx: 128, ry: 24, rotate, key: `inner-${i}` });
    }

    const rose: string[] = [];
    for (let i = 0; i <= 720; i += 1) {
      const theta = (i / 720) * Math.PI * 2;
      const radius = 92 * (0.66 + 0.34 * Math.cos(8 * theta));
      const x = 200 + radius * Math.cos(theta);
      const y = 200 + radius * Math.sin(theta);
      rose.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    const rosePath = `${rose.join(" ")} Z`;

    const petals: string[] = [];
    for (let i = 0; i <= 360; i += 1) {
      const theta = (i / 360) * Math.PI * 2;
      const radius = 66 + 14 * Math.cos(12 * theta);
      const x = 200 + radius * Math.cos(theta);
      const y = 200 + radius * Math.sin(theta);
      petals.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    const petalPath = `${petals.join(" ")} Z`;

    return { ellipses, rosePath, petalPath };
  }, [loops]);

  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      vectorEffect="non-scaling-stroke"
      aria-hidden="true"
      focusable="false"
    >
      <g vectorEffect="non-scaling-stroke">
        {geometry.ellipses.map((ellipse) => (
          <ellipse
            key={ellipse.key}
            cx="200"
            cy="200"
            rx={ellipse.rx}
            ry={ellipse.ry}
            transform={`rotate(${ellipse.rotate} 200 200)`}
          />
        ))}
        <circle cx="200" cy="200" r="191" />
        <circle cx="200" cy="200" r="166" strokeDasharray="1.5 5" />
        <circle cx="200" cy="200" r="108" />
        <circle cx="200" cy="200" r="99" strokeDasharray="0.8 4.2" />
        <path d={geometry.rosePath} />
        <path d={geometry.petalPath} />
        <circle cx="200" cy="200" r="28" />
        <circle cx="200" cy="200" r="10" />
        {Array.from({ length: 24 }, (_, index) => {
          const angle = (index / 24) * Math.PI * 2;
          const cx = 200 + Math.cos(angle) * 178;
          const cy = 200 + Math.sin(angle) * 178;
          return <circle key={`dot-${index}`} cx={cx.toFixed(2)} cy={cy.toFixed(2)} r="2.1" fill="currentColor" stroke="none" />;
        })}
      </g>
    </svg>
  );
}

interface EstimateSealProps {
  className?: string;
}

/**
 * Circular treasury seal with text on a path. The ring spins slowly via CSS;
 * motion is paused for users who prefer reduced motion.
 */
export function EstimateSeal({ className = "" }: EstimateSealProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <g className="seal__ring">
        <defs>
          <path id="seal-ring-path" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" />
        </defs>
        <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="1.2 3.2" />
        <text
          fill="currentColor"
          fontSize="7.4"
          fontFamily="'IBM Plex Mono', monospace"
          fontWeight="600"
          letterSpacing="1.7"
        >
          <textPath href="#seal-ring-path" startOffset="0">
            TAX CALCULATOR · CERTIFIED · FY 2025–26 ·
          </textPath>
        </text>
      </g>
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="29.5" fill="none" stroke="currentColor" strokeWidth="0.7" />
      <text
        x="60"
        y="56.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="8.4"
        fontFamily="'IBM Plex Mono', monospace"
        fontWeight="600"
        letterSpacing="1.6"
      >
        THE LEDGER
      </text>
      <text
        x="60"
        y="68.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontFamily="'Fraunces', Georgia, serif"
        fontStyle="italic"
        fontWeight="500"
      >
        Edition
      </text>
      <path d="M 38 60 H 46 M 74 60 H 82" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="60" cy="52" r="1.5" fill="currentColor" />
      <circle cx="60" cy="72" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default Guilloche;
