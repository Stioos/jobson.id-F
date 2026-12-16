"use client";

import * as React from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

interface DatePickerProps {
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

function parseIsoDate(value: string): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(value: string): string {
  const parsed = parseIsoDate(value);
  if (!parsed) return "";
  const d = String(parsed.getDate()).padStart(2, "0");
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const y = parsed.getFullYear();
  return `${d} - ${m} - ${y}`;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "DD - MM - YYYY",
  className,
}: DatePickerProps) {
  const selectedDate = React.useMemo(() => parseIsoDate(value), [value]);
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<"days" | "months" | "years">("days");
  const [pendingValue, setPendingValue] = React.useState<string>(value);

  const currentYear = new Date().getFullYear();
  const initialView = selectedDate ?? new Date(currentYear, 0, 1);
  const [viewYear, setViewYear] = React.useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(initialView.getMonth());

  React.useEffect(() => {
    if (open) {
      setPendingValue(value);
      const target = selectedDate ?? new Date(new Date().getFullYear(), 0, 1);
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
      setMode("days");
    }
  }, [open, selectedDate, value]);

  const yearsList = React.useMemo(() => {
    const startYear = new Date().getFullYear();
    const minYear = 1920;
    const list: number[] = [];
    for (let y = startYear; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, []);

  const handlePrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = React.useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { date: Date; inCurrentMonth: boolean }[] = [];

    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      cells.push({
        date: new Date(viewYear, viewMonth - 1, daysInPrevMonth - i),
        inCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        date: new Date(viewYear, viewMonth, day),
        inCurrentMonth: true,
      });
    }

    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      cells.push({
        date: new Date(viewYear, viewMonth + 1, day),
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const todayStr = formatIsoDate(new Date());
  const pendingDate = React.useMemo(() => parseIsoDate(pendingValue), [pendingValue]);
  const selectedStr = pendingDate ? formatIsoDate(pendingDate) : "";
  const displayValue = formatDisplayDate(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "relative flex h-11 w-full items-center rounded-xl border border-border bg-background/80 pl-10 pr-10 text-left text-sm transition-colors hover:border-cyan-500/60 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:border-white/10 dark:bg-slate-950/60 cursor-pointer",
            displayValue
              ? "text-foreground dark:text-white"
              : "text-muted-foreground/70 dark:text-slate-500",
            className
          )}
        >
          <CalendarIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-500" />
          <span className="truncate">{displayValue || placeholder}</span>
          <CalendarIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-slate-400" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[300px] rounded-2xl border border-white/10 bg-[#0b1120] p-4 text-white shadow-2xl"
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMode((m) => (m === "months" ? "days" : "months"))}
              className="inline-flex items-center gap-1 text-sm font-semibold text-white transition-colors hover:text-blue-400 cursor-pointer"
            >
              <span>{MONTHS[viewMonth]}</span>
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 text-blue-500 transition-transform",
                  mode === "months" && "rotate-90"
                )}
              />
            </button>

            <button
              type="button"
              onClick={() => setMode((m) => (m === "years" ? "days" : "years"))}
              className="inline-flex items-center gap-1 text-sm font-semibold text-white transition-colors hover:text-blue-400 cursor-pointer"
            >
              <span>{viewYear}</span>
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 text-blue-500 transition-transform",
                  mode === "years" && "rotate-90"
                )}
              />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-blue-400 transition-colors hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-blue-400 transition-colors hover:bg-white/10 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {mode === "days" && (
          <>
            <div className="mb-2 grid grid-cols-7 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="py-1 text-[11px] font-semibold tracking-wider text-slate-400"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
              {calendarDays.map(({ date, inCurrentMonth }) => {
                const iso = formatIsoDate(date);
                const isSelected = iso === selectedStr;
                const isToday = iso === todayStr;

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      setPendingValue(iso);
                      if (!inCurrentMonth) {
                        setViewYear(date.getFullYear());
                        setViewMonth(date.getMonth());
                      }
                    }}
                    className={cn(
                      "mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-sm transition-all cursor-pointer",
                      isSelected
                        ? "bg-gradient-to-br from-blue-500 to-violet-500 font-semibold text-white shadow-[0_4px_14px_rgba(99,102,241,0.45)]"
                        : inCurrentMonth
                        ? isToday
                          ? "bg-white/10 font-medium text-white hover:bg-white/15"
                          : "text-slate-100 hover:bg-white/10"
                        : "text-slate-600 hover:bg-white/5 hover:text-slate-400"
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {mode === "months" && (
          <div className="grid grid-cols-3 gap-2 py-2">
            {MONTHS.map((month, idx) => {
              const active = idx === viewMonth;
              return (
                <button
                  key={month}
                  type="button"
                  onClick={() => {
                    setViewMonth(idx);
                    setMode("days");
                  }}
                  className={cn(
                    "rounded-xl py-2 text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "bg-gradient-to-br from-blue-500 to-violet-500 font-semibold text-white"
                      : "text-slate-200 hover:bg-white/10"
                  )}
                >
                  {month.slice(0, 3)}
                </button>
              );
            })}
          </div>
        )}

        {mode === "years" && (
          <div className="scroll-thin grid max-h-[216px] grid-cols-3 gap-2 overflow-y-auto py-2 pr-1">
            {yearsList.map((yr) => {
              const active = yr === viewYear;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setViewYear(yr);
                    setMode("days");
                  }}
                  className={cn(
                    "rounded-xl py-2 text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "bg-gradient-to-br from-blue-500 to-violet-500 font-semibold text-white"
                      : "text-slate-200 hover:bg-white/10"
                  )}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={() => {
              setPendingValue("");
              onChange("");
              setOpen(false);
            }}
            className="text-xs font-medium text-slate-400 transition-colors hover:text-white cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(pendingValue);
              setOpen(false);
            }}
            className="rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 px-3 py-1 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
          >
            Set
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
