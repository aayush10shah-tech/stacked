import { useState } from 'react';
import { DAYS, daily, firstClearStart, installments, run, type Plan, type Setup } from './money';

// A made-up student. No real person or account.
const SETUP: Setup = {
  balance: 14000, pay: 24000, firstPay: 4, weekly: 6000,
  bills: [{ name: 'Phone bill', amount: 4500, day: 9 }, { name: 'Bus pass', amount: 3600, day: 24 }],
  fee: 3500, payFirst: true,
};
const PLANS: Plan[] = [
  { id: 1, name: 'Headphones', price: 16000, start: 0, on: true },
  { id: 2, name: 'Sneakers', price: 14000, start: 6, on: true },
  { id: 3, name: 'Winter coat', price: 18000, start: 12, on: true },
  { id: 4, name: 'Concert ticket', price: 12000, start: 19, on: false },
];
const START = Date.UTC(2027, 0, 1);
const date = (d: number) => new Date(START + d * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const usd = (c: number) => `${c < 0 ? '−' : ''}$${(Math.abs(c) / 100).toFixed(2)}`;

function Money({ label, value, set }: { label: string; value: number; set: (c: number) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="cash">$<input type="number" min="0" max="100000" step="1" value={value / 100}
        onChange={(e) => set(Math.round(Math.min(1e5, Math.max(0, Number(e.target.value) || 0)) * 100))} /></span>
    </label>
  );
}

function Chart({ days, pays }: { days: { low: number }[]; pays: number[] }) {
  const W = 700, H = 240, top = Math.max(10000, ...days.map((d) => d.low)), bot = Math.min(-5000, ...days.map((d) => d.low));
  const x = (d: number) => (d / DAYS) * W, y = (v: number) => 8 + ((top - v) / (top - bot)) * (H - 16);
  const path = days.map((d, i) => `${i ? 'V' : 'M0 '}${y(d.low)}H${x(i + 1)}`).join('');
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Lowest balance on each day. Red bars mark days below zero.">
        {days.map((d, i) => d.low < 0 && <rect key={i} className="under" x={x(i)} width={x(1)} y={y(0)} height={y(d.low) - y(0)} />)}
        {pays.map((d) => <line key={d} className="payday" x1={x(d)} x2={x(d)} y1={0} y2={H} />)}
        <line className="zero" x1={0} x2={W} y1={y(0)} y2={y(0)} />
        <path className="bal" d={path} />
        <text x={4} y={y(0) - 4}>$0</text>
      </svg>
      <figcaption><span>{date(0)}</span><span>dotted lines are paydays</span><span>{date(DAYS - 1)}</span></figcaption>
    </figure>
  );
}

export default function App() {
  const [s, setS] = useState(SETUP);
  const [plans, setPlans] = useState(PLANS);
  const [price, setPrice] = useState(9000);
  const [all, setAll] = useState(false);
  const r = run(s, plans);
  const alone = run(s, []);
  const clear = price > 0 ? firstClearStart(s, plans, price) : null;
  const now = price > 0 ? run(s, [...plans, { id: -1, name: 'New', price, start: 0, on: true }]) : r;
  const edit = (id: number, p: Partial<Plan>) => setPlans(plans.map((q) => (q.id === id ? { ...q, ...p } : q)));
  const pays = r.entries.filter((e) => e.kind === 'pay').map((e) => e.day);
  const rows = all || r.firstNegative === null ? r.entries : r.entries.filter((e) => e.day >= r.firstNegative! - 8 && e.day <= r.firstNegative! + 8);
  const owed = plans.filter((p) => p.on).reduce((n, p) => n + p.price, 0);

  return (
    <main>
      <header>
        <h1>Stacked</h1>
        <p>Each pay-in-4 payment looks small. This puts all of them on one calendar with your paychecks and bills, and shows the day they collide.</p>
        <p className="demo">The numbers below belong to a made-up student. Change any of them. Nothing leaves this page.</p>
      </header>

      <section className={`verdict ${r.firstNegative === null ? 'ok' : 'bad'}`} aria-live="polite">
        {r.firstNegative === null
          ? <h2>No day below zero through {date(DAYS - 1)}.</h2>
          : <h2>The balance goes below zero on {date(r.firstNegative)}.</h2>}
        <p>Lowest point {usd(r.low)} on {date(r.lowDay)}. Fees {usd(r.fees)}. {usd(owed)} of purchases are in plans.
          {alone.firstNegative === null && r.firstNegative !== null && ' With every plan switched off, it never goes below zero.'}</p>
      </section>

      <Chart days={daily(s.balance, r.entries)} pays={pays} />

      <section>
        <h2>The plans</h2>
        <ul className="plans">
          {plans.map((p) => (
            <li key={p.id} className={p.on ? '' : 'off'}>
              <label className="name"><input type="checkbox" checked={p.on} onChange={(e) => edit(p.id, { on: e.target.checked })} />{p.name}</label>
              <Money label="Price" value={p.price} set={(c) => edit(p.id, { price: c })} />
              <label className="field"><span>Bought</span>
                <select value={p.start} onChange={(e) => edit(p.id, { start: Number(e.target.value) })}>
                  {Array.from({ length: 28 }, (_, d) => <option key={d} value={d}>{date(d)}</option>)}
                </select></label>
              <span className="parts">{installments(p).map((q) => <span key={q.day}>{date(q.day)} <b>{usd(q.amount)}</b></span>)}</span>
            </li>
          ))}
        </ul>
        <button onClick={() => setPlans([...plans, { id: Math.max(0, ...plans.map((p) => p.id)) + 1, name: `Purchase ${plans.length + 1}`, price: 6000, start: 0, on: true }])}>Add a plan</button>
      </section>

      <section className="one-more">
        <h2>One more?</h2>
        <Money label="Price of the next thing" value={price} set={setPrice} />
        {price > 0 && (
          <p aria-live="polite">
            Four payments of about {usd(price / 4)}. Bought on {date(0)}: {now.firstNegative === null ? 'no day below zero' : `below zero on ${date(now.firstNegative)}, lowest ${usd(now.low)}, fees ${usd(now.fees)}`}.{' '}
            {clear === null ? 'No start date in the next four weeks keeps every day at zero or above.' : `First start date with no day below zero: ${date(clear)}.`}
          </p>
        )}
      </section>

      <section>
        <h2>Money in, money out</h2>
        <div className="grid">
          <Money label="In the account today" value={s.balance} set={(v) => setS({ ...s, balance: v })} />
          <Money label="Paycheck, every 2 weeks" value={s.pay} set={(v) => setS({ ...s, pay: v })} />
          <label className="field"><span>Next payday</span>
            <select value={s.firstPay} onChange={(e) => setS({ ...s, firstPay: Number(e.target.value) })}>
              {Array.from({ length: 14 }, (_, d) => <option key={d} value={d}>{date(d)}</option>)}
            </select></label>
          <Money label="Spending per week" value={s.weekly} set={(v) => setS({ ...s, weekly: v })} />
          {s.bills.map((b, i) => <Money key={b.name} label={`${b.name}, monthly from ${date(b.day)}`} value={b.amount}
            set={(v) => setS({ ...s, bills: s.bills.map((c, j) => (j === i ? { ...c, amount: v } : c)) })} />)}
          <Money label="Overdraft fee (check your bank)" value={s.fee} set={(v) => setS({ ...s, fee: v })} />
        </div>
        <label className="check"><input type="checkbox" checked={s.payFirst} onChange={(e) => setS({ ...s, payFirst: e.target.checked })} />On payday, the paycheck posts before payments go out</label>
      </section>

      <section>
        <h2>The register</h2>
        <p>{all || r.firstNegative === null ? 'Every entry.' : 'The days around the first time it goes below zero.'}</p>
        <table>
          <thead><tr><th>Date</th><th>Entry</th><th>Amount</th><th>Balance</th></tr></thead>
          <tbody>
            {rows.map((e, i) => (
              <tr key={i} className={`${e.kind} ${e.balance < 0 ? 'neg' : ''}`}>
                <td>{date(e.day)}</td><td>{e.label}</td><td>{usd(e.amount)}</td><td>{usd(e.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.firstNegative !== null && <button onClick={() => setAll(!all)}>{all ? 'Show only the trouble spot' : 'Show every entry'}</button>}
      </section>

      <footer>
        <p><b>Educational model, not financial advice.</b> It assumes four equal payments two weeks apart with the first at purchase, one fee for each payment that leaves the balance negative, and monthly bills every 30 days. Real lenders and banks differ: some decline the payment, charge a late fee, cap fees or charge none. It only knows what you type in.</p>
        <p><a href="https://github.com/aayush10shah-tech/stacked">Source code</a>. Made by Aayush Shah with the assistance of Claude Code. The app itself uses no AI.</p>
      </footer>
    </main>
  );
}
