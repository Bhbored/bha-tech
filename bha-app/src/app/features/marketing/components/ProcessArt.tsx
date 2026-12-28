import { useId } from "react";
import type { processSteps } from "../data/marketing";

type Stage = (typeof processSteps)[number]["title"];

function Geometry({ stage, surface }: { stage: Stage; surface: string }) {
  switch (stage) {
    case "Discover":
      return (
        <>
          <circle r="49" fill={surface} />
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} rx="49" ry="17" transform={`rotate(${20 * i})`} />
          ))}
          <ellipse rx="80" ry="23" transform="rotate(-25)" />
          <circle cx="70" cy="-38" r="5" fill="currentColor" />
        </>
      );
    case "Plan":
      return [32, 10, -12, -34].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path d="M-64 0 0-30 64 0 0 30Z" fill={surface} />
          <path d="M-32-15 32 15M32-15-32 15" opacity=".65" />
        </g>
      ));
    case "Build":
      return [1, 0].flatMap((layer) =>
        [[0, -16], [-35, 0], [35, 0], [0, 16]].map(([x, y]) => (
          <g key={layer + ":" + x + ":" + y} transform={`translate(${x} ${y + layer * 37 - 35})`}>
            <path d="M-31 0 0-14 31 0V32L0 46-31 32Z" fill={surface} />
            <path d="M-31 0 0 14 31 0M0 14V46" />
          </g>
        )),
      );
    case "Deliver":
      return Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${i * 6 - 22} ${22 - i * 6})`}
          d="M-44-42H44V46H19V2L-25 46-44 27 0-17H-44Z"
          fill={surface}
        />
      ));
  }
}

export function ProcessArt({ stage }: { stage: Stage }) {
  const id = useId();
  return (
    <svg className="process-art" viewBox="-100 -78 200 156" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0.85" y2="1">
          <stop stopColor="currentColor" stopOpacity=".85" />
          <stop offset=".55" stopColor="var(--color-background-soft)" stopOpacity=".84" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".4" />
        </linearGradient>
      </defs>
      <g className="process-model">
        <Geometry stage={stage} surface={`url(#${id})`} />
      </g>
    </svg>
  );
}
