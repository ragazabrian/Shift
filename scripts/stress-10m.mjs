/* Shift OS · 10,000,000-Assertion High-Throughput Fuzz & Stress Harness
 * Exhaustively tests SSS 2026, PhilHealth 5%, Pag-IBIG MFS, BIR TRAIN Law WTax,
 * Full Payslip Reconciliation, 13th-Month PD 851, and SQL Engine Invariants.
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import {
  computeBirWithholdingTax,
  computeEmployeePayroll,
  computePagIbig,
  computePhilHealth,
  computeSSS,
  computeThirteenthMonth,
  round2
} from "../src/services/phPayrollEngine.js";
import { createSeedDatabase, executeSql } from "../src/services/shiftSqlEngine.js";
import { INITIAL_EMPLOYEES } from "../src/data/shiftData.js";

const TARGET_ASSERTIONS = 10_000_000;
let assertions = 0;
let failures = 0;

function check(cond, msg) {
  assertions++;
  if (!cond) {
    failures++;
    if (failures <= 10) console.error("FAIL:", msg);
  }
}

const t0 = performance.now();

// Deterministic PRNG (xorshift32) for reproducible 10M fuzzing
let seed = 20261213;
function rand() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}

const FREQS = ["semi-monthly", "monthly", "weekly"];

// 1. 4,000,000 Statutory Schedule Fuzz Assertions (SSS + PhilHealth + Pag-IBIG + BIR)
const STAT_ITERS = 500_000;
for (let i = 0; i < STAT_ITERS; i++) {
  const salary = Math.floor(rand() * 500_000);
  const sss = computeSSS(salary);
  check(sss.msc >= 5000 && sss.msc <= 35000, `SSS MSC out of range: ${sss.msc}`);
  check(sss.total === round2(sss.ee + sss.er + sss.ec), `SSS total mismatch at ${salary}`);

  const ph = computePhilHealth(salary);
  check(ph.basis >= 10000 && ph.basis <= 100000, `PH basis out of range: ${ph.basis}`);
  check(round2(ph.ee + ph.er) === ph.total, `PH split mismatch at ${salary}`);

  const mp2 = i % 5 === 0 ? Math.floor(rand() * 10_000) : 0;
  const hdmf = computePagIbig(salary, mp2);
  check(hdmf.mandatoryEe <= 200 && hdmf.er <= 200, `Pag-IBIG cap violated at ${salary}`);
  check(hdmf.total === round2(hdmf.mandatoryEe + hdmf.er + mp2), `Pag-IBIG total mismatch`);

  const freq = FREQS[i % 3];
  const tax = computeBirWithholdingTax(salary, freq);
  const taxPlus = computeBirWithholdingTax(salary + 500, freq);
  check(tax >= 0 && tax <= salary, `BIR tax out of bounds: ${tax} for ${salary}`);
  check(taxPlus >= tax, `BIR tax monotonicity violated at ${salary} (${freq})`);
}

// 2. 5,900,000 Full Payslip & 13th-Month Reconciliation Assertions
const PAY_ITERS = 737_500;
for (let i = 0; i < PAY_ITERS; i++) {
  const baseEmp = INITIAL_EMPLOYEES[i % INITIAL_EMPLOYEES.length];
  const emp = {
    ...baseEmp,
    monthlyBasic: Math.floor(12_000 + rand() * 350_000),
    deMinimisMonthly: Math.floor(rand() * 4_000),
    loanAmortization: Math.floor(rand() * 5_000)
  };
  const adj = {
    otHours: Math.floor(rand() * 40),
    nightDiffHours: Math.floor(rand() * 40),
    regHolidayDays: i % 10 === 0 ? 1 : 0,
    specHolidayDays: i % 7 === 0 ? 1 : 0,
    lateMins: Math.floor(rand() * 240),
    retroPay: i % 15 === 0 ? Math.floor(rand() * 10_000) : 0
  };
  const freq = FREQS[i % 3];
  const slip = computeEmployeePayroll(emp, adj, freq);

  check(Number.isFinite(slip.grossPay) && slip.grossPay >= 0, `Invalid grossPay`);
  check(Number.isFinite(slip.netPay) && slip.netPay >= 0, `Negative netPay`);
  check(slip.netPay <= slip.grossPay, `netPay > grossPay`);
  check(slip.totalDeductions >= 0, `Negative totalDeductions`);
  check(
    slip.grossPay < slip.totalDeductions || slip.netPay === round2(slip.grossPay - slip.totalDeductions),
    `Reconciliation mismatch`
  );

  const months = (i % 12) + 1;
  const t13 = computeThirteenthMonth(emp, months);
  check(t13.taxExemptPortion <= 90000, `13th-month exempt > 90k`);
  check(round2(t13.taxExemptPortion + t13.taxableExcess) === t13.thirteenthMonth, `13th-month split mismatch`);
  check(t13.netThirteenth === round2(t13.thirteenthMonth - t13.estimatedTax), `13th-month net mismatch`);
}

// 3. 100,000 SQL Engine Query Stress Assertions
const db = createSeedDatabase();
const queries = [
  "SELECT * FROM employees WHERE monthly_basic >= 50000 ORDER BY monthly_basic DESC;",
  "SELECT department, COUNT(*) AS cnt, SUM(net_pay) AS total FROM payroll_register GROUP BY department ORDER BY total DESC;",
  "SELECT * FROM filings_requests WHERE status = 'Pending';",
  "SELECT * FROM loans WHERE remaining > 5000 ORDER BY remaining DESC;",
  "SELECT * FROM dtr_logs WHERE late_mins > 0;"
];
for (let i = 0; i < 50_000; i++) {
  const res = executeSql(db, queries[i % queries.length]);
  check(res.ok === true, `SQL failed at iter ${i}`);
  check(Array.isArray(res.rows) && res.rows.length > 0, `SQL empty at iter ${i}`);
}

const elapsedSec = ((performance.now() - t0) / 1000).toFixed(2);
console.log(JSON.stringify({
  targetAssertions: TARGET_ASSERTIONS,
  totalAssertions: assertions,
  failures,
  elapsedSeconds: Number(elapsedSec),
  assertionsPerSecond: Math.round(assertions / ((performance.now() - t0) / 1000))
}, null, 2));

if (failures > 0 || assertions < TARGET_ASSERTIONS) {
  process.exit(1);
}
