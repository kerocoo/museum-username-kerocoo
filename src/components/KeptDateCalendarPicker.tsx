import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MAX_KEPT_DATE_LEN } from '../types';

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const WEEKDAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function formatKeptDateParts(
  day: number,
  monthIndex: number,
  year: number
): string {
  const dd = String(day).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  return `${dd} - ${mm} - ${year}`;
}

export function getRelativeFormattedDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatKeptDateParts(d.getDate(), d.getMonth(), d.getFullYear());
}

export function parseKeptDateParts(raw: string): {
  day: number;
  monthIndex: number;
  year: number;
} | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{1,2})\s*[-/. ]\s*(\d{1,2})\s*[-/. ]\s*(\d{4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || year < 2000 || year > 2100) return null;

  const maxDays = new Date(year, month, 0).getDate();
  if (day < 1 || day > maxDays) return null;

  return { day, monthIndex: month - 1, year };
}

interface KeptDateCalendarPickerProps {
  value: string;
  onChange: (nextValue: string) => void;
}

export function KeptDateCalendarPicker({
  value,
  onChange,
}: KeptDateCalendarPickerProps) {
  const [open, setOpen] = useState(false);

  const today = useMemo(() => {
    const now = new Date();
    return {
      day: now.getDate(),
      monthIndex: now.getMonth(),
      year: now.getFullYear(),
    };
  }, []);

  const parsedSelected = useMemo(() => parseKeptDateParts(value), [value]);

  const [viewYear, setViewYear] = useState<number>(
    () => parsedSelected?.year ?? today.year
  );
  const [viewMonth, setViewMonth] = useState<number>(
    () => parsedSelected?.monthIndex ?? today.monthIndex
  );

  // Keep calendar synced when editing an item or clicking quick presets
  useEffect(() => {
    if (parsedSelected) {
      setViewYear(parsedSelected.year);
      setViewMonth(parsedSelected.monthIndex);
    }
  }, [parsedSelected]);

  const yearChoices = useMemo(() => {
    // 4 consecutive years centered around viewYear (quick tap without scrolling)
    const start = Math.max(2020, viewYear - 2);
    return [start, start + 1, start + 2, start + 3];
  }, [viewYear]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push(d);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handleSelectYear = (nextYear: number) => {
    setViewYear(nextYear);
    if (parsedSelected) {
      const maxDays = new Date(nextYear, viewMonth + 1, 0).getDate();
      const safeDay = Math.min(parsedSelected.day, maxDays);
      onChange(formatKeptDateParts(safeDay, viewMonth, nextYear));
    }
  };

  const handleSelectMonth = (nextMonthIndex: number) => {
    setViewMonth(nextMonthIndex);
    if (parsedSelected) {
      const maxDays = new Date(viewYear, nextMonthIndex + 1, 0).getDate();
      const safeDay = Math.min(parsedSelected.day, maxDays);
      onChange(formatKeptDateParts(safeDay, nextMonthIndex, viewYear));
    }
  };

  const handleSelectDay = (day: number) => {
    onChange(formatKeptDateParts(day, viewMonth, viewYear));
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-white">
          Tanggal Keep (Opsional)
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChange(getRelativeFormattedDate(0));
              setOpen(false);
            }}
            className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-[#d8ff9f] hover:text-white cursor-pointer"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(getRelativeFormattedDate(-1));
              setOpen(false);
            }}
            className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-white/90 hover:text-white cursor-pointer"
          >
            Kemarin
          </button>
          {value.trim() && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2 py-0.5 rounded-md bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/35 text-[11px] font-semibold text-rose-100 cursor-pointer"
            >
              Hapus
            </button>
          )}
        </div>
      </div>

      <div className="flex items-stretch gap-2">
        <input
          type="text"
          maxLength={MAX_KEPT_DATE_LEN}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Tap kalender atau kosongkan (misal: 24 - 11 - 2026)"
          className="flex-1 min-w-0 rounded-xl bg-white/10 border border-white/25 px-3.5 py-2.5 text-sm text-white placeholder-white/70 font-mono-num focus:outline-none focus:border-white"
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Buka kalender pilih tanggal"
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
            open
              ? 'bg-[#729642] border-white text-white shadow-sm'
              : 'bg-white/15 hover:bg-white/25 border-white/30 text-white'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>{open ? 'Tutup' : 'Kalender'}</span>
        </button>
      </div>

      {open && (
        <div className="rounded-2xl bg-[#1f320f]/95 border border-white/30 p-3.5 shadow-xl space-y-3">
          {/* Header + Close */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#d8ff9f]">
              Tap Tahun · Bulan · Tanggal
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup kalender"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 1. Quick-Tap Year Row */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectYear(Math.max(2020, viewYear - 1))}
              aria-label="Tahun sebelumnya"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 grid grid-cols-4 gap-1.5">
              {yearChoices.map((yr) => {
                const isSelectedYear = yr === viewYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleSelectYear(yr)}
                    className={`min-h-[32px] rounded-lg text-xs font-bold font-mono-num border transition-colors cursor-pointer ${
                      isSelectedYear
                        ? 'bg-[#729642] border-white text-white shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 border-white/15 text-white/90'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => handleSelectYear(Math.min(2099, viewYear + 1))}
              aria-label="Tahun berikutnya"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 2. Quick-Tap Month Grid (12 Months) */}
          <div className="grid grid-cols-6 gap-1">
            {MONTH_SHORT_ID.map((label, idx) => {
              const isSelectedMonth = idx === viewMonth;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleSelectMonth(idx)}
                  className={`min-h-[30px] rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    isSelectedMonth
                      ? 'bg-[#729642] border-white text-white shadow-sm'
                      : 'bg-white/10 hover:bg-white/20 border-white/15 text-white/90'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* 3. Quick-Tap Day Grid */}
          <div className="space-y-1">
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAY_LABELS.map((wd) => (
                <span
                  key={wd}
                  className="text-[10px] font-bold uppercase text-white/70 py-0.5"
                >
                  {wd}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }

                const isSelected =
                  parsedSelected !== null &&
                  parsedSelected.day === day &&
                  parsedSelected.monthIndex === viewMonth &&
                  parsedSelected.year === viewYear;

                const isTodayCell =
                  today.day === day &&
                  today.monthIndex === viewMonth &&
                  today.year === viewYear;

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`h-9 rounded-lg text-xs font-bold font-mono-num transition-all cursor-pointer flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#8bc34a] text-[#142307] border-2 border-white shadow-md scale-[1.04]'
                        : isTodayCell
                          ? 'bg-white/15 hover:bg-[#729642] text-[#e7ffb8] border border-[#b4ec6b]/70'
                          : 'bg-white/5 hover:bg-[#729642]/80 text-white border border-transparent'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
