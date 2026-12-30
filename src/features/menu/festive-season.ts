const SEASON_TIME_ZONE = "America/Sao_Paulo";
const CHRISTMAS_START_DAY_IN_DECEMBER = 1;
const NEW_YEAR_START_DAY_IN_DECEMBER = 26;
const NEW_YEAR_END_DAY_IN_JANUARY = 6;
const DECEMBER = 12;
const JANUARY = 1;

export type FestiveSeason =
  | { kind: "christmas" }
  | { kind: "new-year"; year: number };

function getSeasonDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SEASON_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const readPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: readPart("year"),
    month: readPart("month"),
    day: readPart("day"),
  };
}

export function getFestiveSeason(date: Date): FestiveSeason | null {
  const { year, month, day } = getSeasonDateParts(date);
  if (month === DECEMBER && day >= NEW_YEAR_START_DAY_IN_DECEMBER) {
    return { kind: "new-year", year: year + 1 };
  }
  if (month === JANUARY && day <= NEW_YEAR_END_DAY_IN_JANUARY) {
    return { kind: "new-year", year };
  }
  if (month === DECEMBER && day >= CHRISTMAS_START_DAY_IN_DECEMBER) {
    return { kind: "christmas" };
  }
  return null;
}
