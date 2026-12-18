"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles } from "lucide-react";

export interface MagicCalendarEvent {
  day: number;
  month?: number; // 0-indexed (6 = July)
  year?: number;
  title: string;
  subtitle?: string;
  dotColor?: string;
  accentColor?: string;
  featured?: boolean;
  floorIndex: number;
}

export interface MagicCalendarProps {
  events?: MagicCalendarEvent[];
  selectedFloorIndex?: number;
  onSelectDate?: (event: MagicCalendarEvent) => void;
  defaultMonth?: number; // 0-indexed
  defaultYear?: number;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SPARKLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 13) % 94) + 3,
  top: ((i * 53 + 7) % 90) + 4,
  size: i % 5 === 0 ? 10 : 2 + (i % 3),
  isFlake: i % 5 === 0,
  delay: (i * 0.35) % 4,
  duration: 3.5 + (i % 4),
  opacity: i % 5 === 0 ? 0.55 : 0.3 + (i % 4) * 0.15,
}));

const MAGIC_CALENDAR_CSS = `
@keyframes mc-twinkle {
  0%, 100% { opacity: 0.25; transform: translateY(0) scale(0.9); }
  50% { opacity: 0.9; transform: translateY(-4px) scale(1.1); }
}
.mc-card {
  container-type: inline-size;
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  background: radial-gradient(circle at 75% 15%, rgba(56, 103, 214, 0.28), transparent 55%),
              linear-gradient(168deg, #0b1128 0%, #132046 56%, #1c2c5d 100%);
  color: #f8fafc;
  padding: 20px 20px 18px;
  box-shadow: 0 20px 44px -10px rgba(7, 11, 28, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  user-select: none;
  width: 100%;
}
@container (min-width: 360px) {
  .mc-card {
    padding: 24px 26px 20px;
  }
}
@container (min-width: 440px) {
  .mc-card {
    padding: 28px 32px 24px;
  }
}
.mc-particle {
  position: absolute;
  pointer-events: none;
  animation: mc-twinkle ease-in-out infinite;
}
.mc-nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  border: 0;
  background: transparent;
  color: #cbd5e1;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;
}
.mc-nav-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}
.mc-day-btn {
  position: relative;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 36px;
  aspect-ratio: 1;
  border-radius: 9999px;
  border: 0;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: transform 150ms ease, background-color 150ms ease, color 150ms ease;
}
@container (min-width: 360px) {
  .mc-day-btn {
    max-width: 40px;
    font-size: 14.5px;
  }
}
@container (min-width: 440px) {
  .mc-day-btn {
    max-width: 46px;
    font-size: 15.5px;
  }
}
.mc-day-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
  transform: scale(1.06);
}
.mc-day-btn[data-selected="true"] {
  background: #ffffff;
  color: #0f172a;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(255, 255, 255, 0.3);
}
.mc-reset-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 150ms ease, color 150ms ease, transform 200ms ease;
}
.mc-reset-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  transform: rotate(-35deg);
}
`;

export function MagicCalendar({
  events = [],
  selectedFloorIndex,
  onSelectDate,
  defaultMonth = 6, // July
  defaultYear = 1996,
  label = "Choose a date",
  className,
  style,
}: MagicCalendarProps) {
  const [month, setMonth] = React.useState(defaultMonth);
  const [year, setYear] = React.useState(defaultYear);

  const activeEvent = React.useMemo(
    () => events.find((e) => e.floorIndex === selectedFloorIndex) ?? events[0],
    [events, selectedFloorIndex]
  );

  const [focusedDay, setFocusedDay] = React.useState<number>(activeEvent?.day ?? 18);

  React.useEffect(() => {
    if (activeEvent) setFocusedDay(activeEvent.day);
  }, [activeEvent]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const eventByDay = React.useMemo(() => {
    const map = new Map<number, MagicCalendarEvent>();
    for (const ev of events) {
      map.set(ev.day, ev);
    }
    return map;
  }, [events]);

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const jumpToBirthday = () => {
    setMonth(defaultMonth);
    setYear(defaultYear);
    const birthdayEvent = eventByDay.get(18) ?? events[0];
    if (birthdayEvent) {
      setFocusedDay(birthdayEvent.day);
      onSelectDate?.(birthdayEvent);
    }
  };

  const selectedDateObj = new Date(year, month, Math.min(focusedDay, daysInMonth));
  const selectedWeekdayName = WEEKDAY_NAMES[selectedDateObj.getDay()];
  const currentEvent = eventByDay.get(focusedDay);
  const accent = currentEvent?.accentColor ?? "#4ade80";

  return (
    <div className={className} style={{ width: "100%", ...style }}>
      <style>{MAGIC_CALENDAR_CSS}</style>
      <div className="mc-card">
        {/* Ambient Starry Snowflakes */}
        {SPARKLES.map((s) =>
          s.isFlake ? (
            <span
              key={s.id}
              aria-hidden="true"
              className="mc-particle"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                fontSize: `${s.size}px`,
                color: "rgba(255, 255, 255, 0.7)",
                opacity: s.opacity,
                animationDelay: `${s.delay}s`,
                animationDuration: `${s.duration}s`,
              }}
            >
              ❄
            </span>
          ) : (
            <span
              key={s.id}
              aria-hidden="true"
              className="mc-particle"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                borderRadius: "9999px",
                background: "rgba(255, 255, 255, 0.85)",
                boxShadow: "0 0 6px rgba(255, 255, 255, 0.6)",
                opacity: s.opacity,
                animationDelay: `${s.delay}s`,
                animationDuration: `${s.duration}s`,
              }}
            />
          )
        )}

        {/* Top Label */}
        {label && (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontSize: 10,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#94a3b8",
              marginBottom: 8,
            }}
          >
            {label}
          </div>
        )}

        {/* Month / Year Header */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#ffffff", letterSpacing: "-0.01em" }}>
              {MONTH_NAMES[month]}
            </span>
            <span style={{ fontSize: 18, fontWeight: 400, color: "#64748b" }}>
              {year}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              onClick={jumpToBirthday}
              style={{
                border: 0,
                background: "transparent",
                color: "#f87171",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
                padding: "2px 6px",
                borderRadius: 6,
              }}
            >
              18 Jul
            </button>
            <button
              type="button"
              aria-label="Previous month"
              className="mc-nav-btn"
              onClick={handlePrevMonth}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              aria-label="Next month"
              className="mc-nav-btn"
              onClick={handleNextMonth}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Weekday Row */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            marginBottom: 6,
            textAlign: "center",
          }}
        >
          {WEEKDAYS.map((wd, idx) => (
            <span
              key={idx}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: "#64748b",
                letterSpacing: "0.06em",
              }}
            >
              {wd}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            rowGap: 4,
          }}
        >
          {cells.map((day, idx) => {
            if (day === null) {
              return <span key={`empty-${idx}`} />;
            }
            const ev = eventByDay.get(day);
            const isSelected = focusedDay === day;
            const col = idx % 7;
            const isWeekend = col === 0 || col === 6;

            return (
              <button
                key={day}
                type="button"
                data-selected={isSelected}
                aria-label={`${MONTH_NAMES[month]} ${day}, ${year}${ev ? ` · ${ev.title}` : ""}`}
                aria-pressed={isSelected}
                className="mc-day-btn"
                style={{
                  color: isSelected
                    ? "#0f172a"
                    : ev?.featured
                      ? "#ffffff"
                      : isWeekend
                        ? "#94a3b8"
                        : "#e2e8f0",
                  fontWeight: isSelected || ev?.featured ? 700 : 500,
                }}
                onClick={() => {
                  setFocusedDay(day);
                  if (ev) {
                    onSelectDate?.(ev);
                  } else if (events.length > 0) {
                    const fallback = events[(day - 1) % events.length];
                    onSelectDate?.({ ...fallback, day });
                  }
                }}
              >
                <span style={{ lineHeight: 1 }}>{day}</span>
                {ev?.featured && (
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: "9999px",
                      marginTop: 2,
                      backgroundColor: ev.dotColor ?? "#4ade80",
                      boxShadow: isSelected ? "none" : `0 0 6px ${ev.dotColor ?? "#4ade80"}`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Divider */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            height: 1,
            background: "rgba(255, 255, 255, 0.12)",
            margin: "14px 0 12px",
          }}
        />

        {/* Selected Date Footer */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 500,
                lineHeight: 1,
                color: accent,
                fontVariantNumeric: "tabular-nums",
                flexShrink: 0,
              }}
            >
              {focusedDay}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11.5, color: "#cbd5e1", lineHeight: 1.25 }}>
                {selectedWeekdayName}, {MONTH_NAMES[month]} {year}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 3,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#ffffff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <Sparkles size={13} style={{ color: accent, flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                  {currentEvent ? currentEvent.title : "Pick a glowing date dot"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Reset to birthday date"
            className="mc-reset-btn"
            onClick={jumpToBirthday}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default MagicCalendar;
