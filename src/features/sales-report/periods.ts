import { differenceInCalendarDays, parseISO } from "date-fns";
import type {
  SalesReportDateRange,
  SalesReportPeriod,
  SalesReportSelection,
} from "./types";

export const SALES_REPORT_PERIOD_LABELS = {
  today: "Hoje",
  yesterday: "Ontem",
  last_7_days: "7 dias",
} as const satisfies Partial<Record<SalesReportPeriod, string>>;

export const SALES_REPORT_PERIODS = [
  "today",
  "yesterday",
  "last_7_days",
] as const satisfies readonly SalesReportPeriod[];

export const DEFAULT_SALES_REPORT_PERIOD: SalesReportPeriod = "today";

export const MAX_SALES_REPORT_RANGE_DAYS = 366;

const DATE_RANGE_SEPARATOR = "..";
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isSalesReportPeriod(value: string): value is SalesReportPeriod {
  return SALES_REPORT_PERIODS.some((period) => period === value);
}

function isDateKey(value: string | undefined): value is string {
  return (
    value !== undefined &&
    DATE_KEY_PATTERN.test(value) &&
    !Number.isNaN(parseISO(value).getTime())
  );
}

export function parseSalesReportDateRange(
  value: string,
): SalesReportDateRange | null {
  const [from, to, ...rest] = value.split(DATE_RANGE_SEPARATOR);
  if (rest.length > 0 || !isDateKey(from) || !isDateKey(to)) return null;
  const dayCount = differenceInCalendarDays(parseISO(to), parseISO(from));
  return dayCount >= 0 && dayCount <= MAX_SALES_REPORT_RANGE_DAYS
    ? { from, to }
    : null;
}

export function toSalesReportDateRangeSelection({
  from,
  to,
}: SalesReportDateRange): SalesReportSelection {
  return `${from}${DATE_RANGE_SEPARATOR}${to}`;
}

export function isSalesReportSelection(
  value: string,
): value is SalesReportSelection {
  return (
    isSalesReportPeriod(value) || parseSalesReportDateRange(value) !== null
  );
}

export function toSalesReportSelection(
  value: string | string[] | undefined,
): SalesReportSelection {
  return typeof value === "string" && isSalesReportSelection(value)
    ? value
    : DEFAULT_SALES_REPORT_PERIOD;
}
