import { useMemo, useState } from 'react';

type Props = {
  minDate: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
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

export function CottageMobileDateRangeCalendar({ minDate, checkIn, checkOut, onChange }: Props) {
  const min = useMemo(() => new Date(`${minDate}T12:00:00`), [minDate]);
  const [monthCount, setMonthCount] = useState(14);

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

  const isEndpoint = (iso: string) => iso === checkIn || iso === checkOut;
  const inSpan = (iso: string) => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return false;
    return iso > checkIn && iso < checkOut;
  };

  return (
    <div className="cottage-mobile-date-calendar">
      <div className="cottage-mobile-date-calendar__scroll">
        <button
          type="button"
          className="cottage-mobile-date-calendar__load-more"
          onClick={() => setMonthCount((n) => n + 6)}
        >
          Load more dates
        </button>
        {months.map(({ year, month }) => (
          <section key={`${year}-${month}`} className="cottage-mobile-date-calendar__month" aria-label={monthTitle(year, month)}>
            <h3 className="cottage-mobile-date-calendar__month-title">{monthTitle(year, month)}</h3>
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
                      onClick={() => pickDay(iso)}
                    >
                      <span className="cottage-mobile-date-calendar__day-num">{Number(iso.slice(8, 10))}</span>
                    </button>
                  );
                }),
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}