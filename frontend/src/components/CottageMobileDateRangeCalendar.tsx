import { useEffect, useMemo, useState } from 'react';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

type Props = {
  minDate: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  /** Airbnb-style two months side by side (desktop booking popover). */
  layout?: 'scroll' | 'twin';
  initialMonthCount?: number;
  showLoadMore?: boolean;
};

function isoFromParts(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function monthMatrix(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(isoFromParts(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

function monthTitle(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function MonthGrid({
  year,
  month,
  minDate,
  checkIn,
  checkOut,
  onPickDay,
}: {
  year: number;
  month: number;
  minDate: string;
  checkIn: string;
  checkOut: string;
  onPickDay: (iso: string) => void;
}) {
  const isEndpoint = (iso: string) => iso === checkIn || iso === checkOut;
  const inSpan = (iso: string) => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return false;
    return iso > checkIn && iso < checkOut;
  };

  return (
    <section className="cottage-mobile-date-calendar__month" aria-label={monthTitle(year, month)}>
      <h3 className="cottage-mobile-date-calendar__month-title">{monthTitle(year, month)}</h3>
      <div className="cottage-mobile-date-calendar__weekdays" aria-hidden>
        {WEEKDAY_LABELS.map((d, i) => (
          <span key={`${d}-${i}`} className="cottage-mobile-date-calendar__weekday">
            {d}
          </span>
        ))}
      </div>
      <div className="cottage-mobile-date-calendar__grid">
        {monthMatrix(year, month).flatMap((row, ri) =>
          row.map((iso, ci) => {
            if (!iso) {
              return <span key={`e-${year}-${month}-${ri}-${ci}`} className="cottage-mobile-date-calendar__pad" aria-hidden />;
            }
            const disabled = iso < minDate;
            const endpoint = isEndpoint(iso);
            const span = inSpan(iso);
            return (
              <button
                key={iso}
                type="button"
                disabled={disabled}
                className={[
                  'cottage-mobile-date-calendar__day',
                  endpoint ? 'cottage-mobile-date-calendar__day--endpoint' : '',
                  span ? 'cottage-mobile-date-calendar__day--span' : '',
                  disabled ? 'cottage-mobile-date-calendar__day--disabled' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onPickDay(iso)}
              >
                <span className="cottage-mobile-date-calendar__day-num">{Number(iso.slice(8, 10))}</span>
              </button>
            );
          }),
        )}
      </div>
    </section>
  );
}

export function CottageMobileDateRangeCalendar({
  minDate,
  checkIn,
  checkOut,
  onChange,
  layout = 'scroll',
  initialMonthCount = 14,
  showLoadMore = true,
}: Props) {
  const min = useMemo(() => new Date(`${minDate}T12:00:00`), [minDate]);
  const [monthCount, setMonthCount] = useState(initialMonthCount);
  const [monthOffset, setMonthOffset] = useState(0);

  useEffect(() => {
    setMonthOffset(0);
    setMonthCount(initialMonthCount);
  }, [minDate, initialMonthCount]);

  const months = useMemo(() => {
    const list: { year: number; month: number }[] = [];
    const start = new Date(min.getFullYear(), min.getMonth(), 1);
    for (let i = 0; i < monthCount; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
      list.push({ year: d.getFullYear(), month: d.getMonth() });
    }
    return list;
  }, [min, monthCount]);

  const pickDay = (iso: string) => {
    if (iso < minDate) return;
    if (!checkIn || (checkIn && checkOut)) {
      onChange(iso, '');
      return;
    }
    if (iso <= checkIn) {
      onChange(iso, checkIn);
      return;
    }
    onChange(checkIn, iso);
  };

  if (layout === 'twin') {
    const twinMonths = months.slice(monthOffset, monthOffset + 2);
    const canPageForward = monthOffset + 2 < months.length;

    return (
      <div className="cottage-mobile-date-calendar cottage-mobile-date-calendar--twin">
        <div className="cottage-mobile-date-calendar__twin">
          {twinMonths.map(({ year, month }) => (
            <MonthGrid
              key={`${year}-${month}`}
              year={year}
              month={month}
              minDate={minDate}
              checkIn={checkIn}
              checkOut={checkOut}
              onPickDay={pickDay}
            />
          ))}
        </div>
        {showLoadMore ? (
          <div className="cottage-mobile-date-calendar__twin-nav">
            <button
              type="button"
              className="cottage-mobile-date-calendar__month-nav"
              disabled={monthOffset <= 0}
              onClick={() => setMonthOffset((o) => Math.max(0, o - 2))}
            >
              Previous
            </button>
            <button
              type="button"
              className="cottage-mobile-date-calendar__month-nav"
              disabled={!canPageForward && monthCount <= monthOffset + 2}
              onClick={() => {
                if (canPageForward) {
                  setMonthOffset((o) => o + 2);
                  return;
                }
                setMonthCount((n) => n + 2);
              }}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="cottage-mobile-date-calendar">
      <div className="cottage-mobile-date-calendar__scroll">
        {showLoadMore ? (
          <button
            type="button"
            className="cottage-mobile-date-calendar__load-more"
            onClick={() => setMonthCount((n) => n + 6)}
          >
            Load more dates
          </button>
        ) : null}
        {months.map(({ year, month }) => (
          <MonthGrid
            key={`${year}-${month}`}
            year={year}
            month={month}
            minDate={minDate}
            checkIn={checkIn}
            checkOut={checkOut}
            onPickDay={pickDay}
          />
        ))}
      </div>
    </div>
  );
}