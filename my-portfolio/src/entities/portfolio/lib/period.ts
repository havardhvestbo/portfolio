const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type Period = {
  /** Months since year 0, so periods can be compared. */
  start: number;
  /** Undefined while it is still going on. */
  end?: number;
};

/** Reads the API's "2021-08 – 2024-06" and "2026-08 – Present". */
export function parsePeriod(text: string): Period | null {
  const [start, end] = [...text.matchAll(/(\d{4})-(\d{2})/g)].map(([, year, month]) => Number(year) * 12 + Number(month) - 1);
  return start === undefined ? null : { start, end };
}

const yearOf = (moment: number) => Math.floor(moment / 12);
const monthOf = (moment: number) => MONTHS[moment % 12];

/** "2021–2024", "June–July 2024" or "Since August 2026". */
export function formatPeriod(text: string) {
  const period = parsePeriod(text);
  if (!period) return text;
  const { start, end } = period;
  if (end === undefined) return `Since ${monthOf(start)} ${yearOf(start)}`;
  if (yearOf(start) !== yearOf(end)) return `${yearOf(start)}–${yearOf(end)}`;
  return start === end ? `${monthOf(start)} ${yearOf(start)}` : `${monthOf(start)}–${monthOf(end)} ${yearOf(start)}`;
}
