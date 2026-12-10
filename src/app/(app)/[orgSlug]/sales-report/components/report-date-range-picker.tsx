"use client";

import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import { CALENDAR_FORMATTERS } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MAX_SALES_REPORT_RANGE_DAYS } from "@/features/sales-report/periods";
import type { SalesReportDateRange } from "@/features/sales-report/types";
import { formatDateKey } from "@/lib/format";

const DATE_KEY_FORMAT = "yyyy-MM-dd";

type ReportDateRangePickerProps = {
  value: SalesReportDateRange | null;
  onChange: (dateRange: SalesReportDateRange) => void;
};

function toDayPickerRange(
  value: SalesReportDateRange | null,
): DateRange | undefined {
  return value
    ? { from: parseISO(value.from), to: parseISO(value.to) }
    : undefined;
}

function describeDateRange({ from, to }: SalesReportDateRange): string {
  return from === to
    ? formatDateKey(from)
    : `${formatDateKey(from)} a ${formatDateKey(to)}`;
}

export function ReportDateRangePicker({
  value,
  onChange,
}: ReportDateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(
    undefined,
  );
  const today = new Date();

  function changeOpen(isPopoverOpen: boolean) {
    if (isPopoverOpen) setDraftRange(toDayPickerRange(value));
    setIsOpen(isPopoverOpen);
  }

  function applyRange() {
    if (!draftRange?.from) return;
    onChange({
      from: format(draftRange.from, DATE_KEY_FORMAT),
      to: format(draftRange.to ?? draftRange.from, DATE_KEY_FORMAT),
    });
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant={value ? "default" : "outline"}
            className="h-9"
          />
        }
      >
        <CalendarDays aria-hidden />
        <span className="tabular-nums">
          {value ? describeDateRange(value) : "Escolher datas"}
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          locale={ptBR}
          className="[--cell-size:--spacing(9)]"
          formatters={CALENDAR_FORMATTERS}
          selected={draftRange}
          defaultMonth={draftRange?.from ?? today}
          captionLayout="dropdown"
          endMonth={today}
          disabled={{ after: today }}
          max={MAX_SALES_REPORT_RANGE_DAYS}
          onSelect={setDraftRange}
        />
        <div className="flex justify-end gap-2 border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!draftRange?.from}
            onClick={applyRange}
          >
            Ver relatório
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
