/** All money is whole cents. Dates are day numbers counted from the first day shown. */
export interface Plan { id: number; name: string; price: number; start: number; on: boolean }
export interface Setup {
  balance: number;
  pay: number; firstPay: number; // a paycheck every 14 days
  weekly: number; // spending, taken every 7 days starting on day 6
  bills: { name: string; amount: number; day: number }[]; // monthly, repeating every 30 days
  fee: number; // charged for each payment that leaves the balance below zero
  payFirst: boolean; // does a same-day paycheck post before payments?
}
export interface Entry { day: number; label: string; amount: number; balance: number; kind: 'pay' | 'bill' | 'plan' | 'fee' }

export const DAYS = 70;

/** Four equal parts, two weeks apart. Leftover cents go on the first payment. */
export function installments(p: Pick<Plan, 'price' | 'start'>): { day: number; amount: number }[] {
  const part = Math.floor(p.price / 4);
  return [0, 1, 2, 3].map((i) => ({ day: p.start + 14 * i, amount: i === 0 ? p.price - 3 * part : part }));
}

export function run(s: Setup, plans: Plan[]) {
  const items: Omit<Entry, 'balance'>[] = [];
  for (let d = 0; d < DAYS; d++) {
    const today: typeof items = [];
    if (d >= s.firstPay && (d - s.firstPay) % 14 === 0 && s.pay > 0) today.push({ day: d, label: 'Paycheck', amount: s.pay, kind: 'pay' });
    const out: typeof items = [];
    for (const b of s.bills) if (d >= b.day && (d - b.day) % 30 === 0) out.push({ day: d, label: b.name, amount: -b.amount, kind: 'bill' });
    if (d % 7 === 6 && s.weekly > 0) out.push({ day: d, label: 'Weekly spending', amount: -s.weekly, kind: 'bill' });
    for (const p of plans) if (p.on)
      installments(p).forEach((q, i) => { if (q.day === d) out.push({ day: d, label: `${p.name} (${i + 1} of 4)`, amount: -q.amount, kind: 'plan' }); });
    items.push(...(s.payFirst ? [...today, ...out] : [...out, ...today]));
  }
  let bal = s.balance, low = bal, lowDay = 0, fees = 0;
  let firstNegative: number | null = null;
  const entries: Entry[] = [];
  const note = (day: number) => {
    if (bal < low) { low = bal; lowDay = day; }
    if (bal < 0 && firstNegative === null) firstNegative = day;
  };
  for (const it of items) {
    bal += it.amount;
    entries.push({ ...it, balance: bal });
    note(it.day);
    if (it.amount < 0 && bal < 0 && s.fee > 0) {
      bal -= s.fee; fees += s.fee;
      entries.push({ day: it.day, label: 'Overdraft fee', amount: -s.fee, balance: bal, kind: 'fee' });
      note(it.day);
    }
  }
  return { entries, low, lowDay, fees, firstNegative, end: bal };
}

/** Lowest balance on each day, for the chart. */
export function daily(start: number, entries: Entry[]) {
  let bal = start, i = 0;
  return Array.from({ length: DAYS }, (_, d) => {
    let low: number | null = null;
    while (i < entries.length && entries[i].day === d) { bal = entries[i].balance; low = low === null ? bal : Math.min(low, bal); i++; }
    return { low: low ?? bal, close: bal };
  });
}

/** First start day (0..27) on which one more plan keeps every day of the window at or above zero. */
export function firstClearStart(s: Setup, plans: Plan[], price: number): number | null {
  for (let start = 0; start < 28; start++)
    if (run(s, [...plans, { id: -1, name: 'New', price, start, on: true }]).firstNegative === null) return start;
  return null;
}
