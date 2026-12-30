import type { FestiveSeason } from "@/features/menu/festive-season";
import {
  CHRISTMAS_STRIPE_CLASS_NAME,
  ChristmasFooter,
  ChristmasHolly,
  ChristmasLights,
  ChristmasTree,
} from "./christmas-decorations";
import {
  NEW_YEAR_STRIPE_CLASS_NAME,
  NewYearFirework,
  NewYearFooter,
  NewYearGarland,
  NewYearSparkle,
} from "./new-year-decorations";

type FestiveSeasonProps = {
  season: FestiveSeason;
};

export function FestiveGarland({ season }: FestiveSeasonProps) {
  return season.kind === "christmas" ? <ChristmasLights /> : <NewYearGarland />;
}

export function FestiveTitleOrnament({
  season,
  isMirrored = false,
}: FestiveSeasonProps & { isMirrored?: boolean }) {
  const className = isMirrored ? "-scale-x-100" : undefined;
  return season.kind === "christmas" ? (
    <ChristmasTree className={className} />
  ) : (
    <NewYearFirework className={className} />
  );
}

export function FestiveSectionIcon({ season }: FestiveSeasonProps) {
  return season.kind === "christmas" ? <ChristmasHolly /> : <NewYearSparkle />;
}

export function getFestiveStripeClassName(season: FestiveSeason) {
  return season.kind === "christmas"
    ? CHRISTMAS_STRIPE_CLASS_NAME
    : NEW_YEAR_STRIPE_CLASS_NAME;
}

export function FestiveFooter({ season }: FestiveSeasonProps) {
  return season.kind === "christmas" ? (
    <ChristmasFooter />
  ) : (
    <NewYearFooter year={season.year} />
  );
}
