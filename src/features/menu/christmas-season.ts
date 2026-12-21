const SEASON_TIME_ZONE = "America/Sao_Paulo";
const SEASON_START_DAY_IN_DECEMBER = 1;
const SEASON_END_DAY_IN_JANUARY = 6;
const DECEMBER = 12;
const JANUARY = 1;

export function isChristmasSeason(date: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SEASON_TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return (
    (month === DECEMBER && day >= SEASON_START_DAY_IN_DECEMBER) ||
    (month === JANUARY && day <= SEASON_END_DAY_IN_JANUARY)
  );
}
