import { cn } from "@/lib/utils";

const BULB_COLOR_CLASS_NAMES = [
  "fill-red-500",
  "fill-amber-400",
  "fill-emerald-500",
  "fill-sky-400",
] as const;

const SCALLOP_WIDTH = 60;
const SCALLOP_COUNT = 4;
const WIRE_TOP = 4;
const WIRE_SAG = 32;
const BULB_POSITIONS = [0.25, 0.5, 0.75] as const;

function getWireHeight(position: number) {
  return WIRE_TOP + WIRE_SAG * position * (1 - position);
}

const WIRE_PATH = Array.from(
  { length: SCALLOP_COUNT },
  (_, index) =>
    `Q ${index * SCALLOP_WIDTH + SCALLOP_WIDTH / 2} ${WIRE_TOP + WIRE_SAG / 2} ${(index + 1) * SCALLOP_WIDTH} ${WIRE_TOP}`,
).join(" ");

const BULBS = Array.from({ length: SCALLOP_COUNT }, (_, scallopIndex) =>
  BULB_POSITIONS.map((position) => ({
    x: scallopIndex * SCALLOP_WIDTH + SCALLOP_WIDTH * position,
    y: getWireHeight(position),
  })),
).flat();

export function ChristmasLights() {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${SCALLOP_WIDTH * SCALLOP_COUNT} 28`}
      className="pointer-events-none w-full max-w-72"
    >
      <path
        d={`M 0 ${WIRE_TOP} ${WIRE_PATH}`}
        fill="none"
        className="stroke-emerald-900/40 dark:stroke-emerald-200/30"
        strokeWidth="1"
      />
      {BULBS.map((bulb, index) => (
        <g key={`${bulb.x}-${bulb.y}`}>
          <rect
            x={bulb.x - 1.4}
            y={bulb.y - 0.5}
            width="2.8"
            height="2.4"
            rx="0.6"
            className="fill-zinc-500"
          />
          <ellipse
            cx={bulb.x}
            cy={bulb.y + 5}
            rx="2.6"
            ry="3.6"
            className={cn(
              "animate-twinkle motion-reduce:animate-none",
              BULB_COLOR_CLASS_NAMES[index % BULB_COLOR_CLASS_NAMES.length],
            )}
            style={{ animationDelay: `${(index % 3) * 0.6}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

export function ChristmasTree({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 30"
      className={cn("pointer-events-none h-7 w-auto shrink-0", className)}
    >
      <path
        d="M12 1.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"
        className="fill-amber-400"
      />
      <path
        d="M12 7 5 15h4l-5 6h5l-6 6h18l-6-6h5l-5-6h4z"
        className="fill-emerald-600"
      />
      <rect
        x="10.5"
        y="27"
        width="3"
        height="3"
        rx="0.5"
        className="fill-amber-800"
      />
      <circle cx="9" cy="17" r="1" className="fill-red-500" />
      <circle cx="15" cy="20" r="1" className="fill-amber-300" />
      <circle cx="11" cy="23.5" r="1" className="fill-sky-300" />
    </svg>
  );
}

export function ChristmasHolly() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 16"
      className="pointer-events-none h-4 w-auto shrink-0"
    >
      <path
        d="M11 9C9 4 4 2 1 4c2 1 2 3 1 4 2 0 3 2 2 4 3-1 6-1 7-3z"
        className="fill-emerald-600"
      />
      <path
        d="M13 9c2-5 7-7 10-5-2 1-2 3-1 4-2 0-3 2-2 4-3-1-6-1-7-3z"
        className="fill-emerald-700"
      />
      <circle cx="10.5" cy="10.5" r="2" className="fill-red-500" />
      <circle cx="13.5" cy="10.5" r="2" className="fill-red-600" />
      <circle cx="12" cy="8" r="2" className="fill-red-500" />
    </svg>
  );
}

export const CHRISTMAS_STRIPE_CLASS_NAME =
  "before:block before:h-1.5 before:bg-[repeating-linear-gradient(135deg,var(--color-red-500)_0_0.5rem,var(--color-white)_0.5rem_1rem,var(--color-emerald-600)_1rem_1.5rem,var(--color-white)_1.5rem_2rem)]";

export function ChristmasFooter() {
  return (
    <div
      aria-hidden
      className="flex flex-col items-center gap-2 pt-4 text-muted-foreground"
    >
      <div className="flex items-end gap-2">
        <ChristmasTree className="h-6" />
        <ChristmasTree className="h-9" />
        <ChristmasTree className="h-6" />
      </div>
      <p className="font-medium text-sm">Boas festas!</p>
    </div>
  );
}
