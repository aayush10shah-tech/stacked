import { describe, expect, it } from 'vitest';
import { daily, firstClearStart, installments, run, type Setup } from '../src/money';

const base: Setup = { balance: 10000, pay: 0, firstPay: 0, weekly: 0, bills: [], fee: 3500, payFirst: true };
const plan = (price: number, start = 0) => ({ id: 1, name: 'A', price, start, on: true });

describe('pay in 4', () => {
  it('splits into four parts that add up, two weeks apart', () => {
    const q = installments({ price: 1001, start: 3 });
    expect(q.map((x) => x.amount)).toEqual([251, 250, 250, 250]);
    expect(q.map((x) => x.day)).toEqual([3, 17, 31, 45]);
  });
  it('finds the first day below zero and charges a fee for each failing payment', () => {
    const r = run(base, [plan(20000)]); // 50 a time against 100
    expect(r.firstNegative).toBe(28);
    expect(r.fees).toBe(7000);
    expect(r.end).toBe(10000 - 20000 - 7000);
  });
  it('ignores a plan that is switched off', () => {
    expect(run(base, [{ ...plan(90000), on: false }]).firstNegative).toBeNull();
  });
  it('same-day order decides whether there is a fee', () => {
    const s = { ...base, balance: 0, pay: 5000, bills: [{ name: 'Phone', amount: 4000, day: 0 }] };
    expect(run(s, []).fees).toBe(0);
    expect(run({ ...s, payFirst: false }, []).fees).toBe(3500);
  });
  it('keeps the low point of a day even if a paycheck lifts it', () => {
    const s = { ...base, balance: 0, pay: 9000, payFirst: false, fee: 0, bills: [{ name: 'Phone', amount: 4000, day: 0 }] };
    expect(daily(s.balance, run(s, []).entries)[0]).toEqual({ low: -4000, close: 5000 });
  });
  it('finds a later start date, or says there is none', () => {
    const s = { ...base, balance: 0, pay: 10000, firstPay: 5 };
    expect(firstClearStart(s, [], 8000)).toBe(5);
    expect(firstClearStart(base, [], 100000)).toBeNull();
  });
});
