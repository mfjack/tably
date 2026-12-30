import { cn } from "@/lib/utils";

const STAR_COLOR_CLASS_NAMES = [
  "fill-amber-400",
  "fill-zinc-300 dark:fill-zinc-200",
  "fill-amber-300",
] as const;

const GARLAND_WIDTH = 240;
const GARLAND_HEIGHT = 30;
const STRAND_SPACING = 26;
const STRAND_START = 16;
const STRAND_LENGTHS = [8, 17, 11, 20, 9, 18, 12, 16, 10] as const;
const STAR_POINTS = 5;
const STAR_INNER_RATIO = 0.45;

function buildStarPoints(centerX: number, centerY: number, radius: number) {
  return Array.from({ length: STAR_POINTS * 2 }, (_, index) => {
    const pointRadius = index % 2 === 0 ? radius : radius * STAR_INNER_RATIO;
    const angle = (Math.PI / STAR_POINTS) * index - Math.PI / 2;
    return `${centerX + pointRadius * Math.cos(angle)},${centerY + pointRadius * Math.sin(angle)}`;
  }).join(" ");
}

const HANGING_STARS = STRAND_LENGTHS.map((length, index) => ({
  x: STRAND_START + index * STRAND_SPACING,
  length,
  radius: index % 2 === 0 ? 3.2 : 4,
}));

export function NewYearGarland() {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${GARLAND_WIDTH} ${GARLAND_HEIGHT}`}
      className="pointer-events-none w-full max-w-72"
    >
      <line
        x1="0"
        y1="1"
        x2={GARLAND_WIDTH}
        y2="1"
        className="stroke-amber-500/40"
        strokeWidth="1"
      />
      {HANGING_STARS.map((star, index) => (
        <g key={star.x}>
          <line
            x1={star.x}
            y1="1"
            x2={star.x}
            y2={star.length}
            className="stroke-amber-500/40"
            strokeWidth="0.6"
          />
          <polygon
            points={buildStarPoints(
              star.x,
              star.length + star.radius,
              star.radius,
            )}
            className={cn(
              "animate-twinkle motion-reduce:animate-none",
              STAR_COLOR_CLASS_NAMES[index % STAR_COLOR_CLASS_NAMES.length],
            )}
            style={{ animationDelay: `${(index % 3) * 0.6}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

const FIREWORK_RAY_COUNT = 8;
const FIREWORK_COLORS = [
  { stroke: "stroke-amber-400", fill: "fill-amber-400" },
  { stroke: "stroke-pink-400", fill: "fill-pink-400" },
  { stroke: "stroke-sky-400", fill: "fill-sky-400" },
] as const;

const FIREWORK_RAYS = Array.from({ length: FIREWORK_RAY_COUNT }, (_, index) => {
  const angle = ((Math.PI * 2) / FIREWORK_RAY_COUNT) * index;
  const point = (radius: number) => ({
    x: 12 + radius * Math.cos(angle),
    y: 12 + radius * Math.sin(angle),
  });
  return {
    start: point(4),
    end: point(9),
    tip: point(11),
    color: FIREWORK_COLORS[index % FIREWORK_COLORS.length],
  };
});

export function NewYearFirework({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={cn("pointer-events-none h-7 w-auto shrink-0", className)}
    >
      {FIREWORK_RAYS.map((ray, index) => (
        <g
          key={`${ray.end.x}-${ray.end.y}`}
          className="animate-twinkle motion-reduce:animate-none"
          style={{ animationDelay: `${(index % 2) * 0.9}s` }}
        >
          <line
            x1={ray.start.x}
            y1={ray.start.y}
            x2={ray.end.x}
            y2={ray.end.y}
            className={ray.color.stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx={ray.tip.x}
            cy={ray.tip.y}
            r="0.9"
            className={ray.color.fill}
          />
        </g>
      ))}
      <circle cx="12" cy="12" r="1.6" className="fill-amber-300" />
    </svg>
  );
}

export function NewYearSparkle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 22 18"
      className="pointer-events-none h-4 w-auto shrink-0"
    >
      <path
        d="M8 1c.6 5 3 7.4 8 8-5 .6-7.4 3-8 8-.6-5-3-7.4-8-8 5-.6 7.4-3 8-8z"
        className="fill-amber-400"
      />
      <path
        d="M18 0c.3 2.2 1.3 3.2 3.5 3.5-2.2.3-3.2 1.3-3.5 3.5-.3-2.2-1.3-3.2-3.5-3.5 2.2-.3 3.2-1.3 3.5-3.5z"
        className="fill-zinc-300 dark:fill-zinc-200"
      />
    </svg>
  );
}

export const NEW_YEAR_STRIPE_CLASS_NAME =
  "before:block before:h-1.5 before:bg-[repeating-linear-gradient(135deg,var(--color-amber-400)_0_0.5rem,var(--color-zinc-200)_0.5rem_1rem,var(--color-amber-200)_1rem_1.5rem,var(--color-zinc-200)_1.5rem_2rem)]";

export function NewYearFooter({ year }: { year: number }) {
  return (
    <div className="flex flex-col items-center gap-2 pt-4 text-center text-muted-foreground">
      <div aria-hidden className="flex items-end gap-2">
        <NewYearFirework className="h-6" />
        <NewYearFirework className="h-9" />
        <NewYearFirework className="h-6" />
      </div>
      <p className="font-medium text-sm">Feliz {year}!</p>
      <p className="max-w-xs text-balance text-xs">
        Desejamos a você um excelente e próspero ano novo. Que {year} venha com
        mais amor e empatia para todos nós.
      </p>
    </div>
  );
}
