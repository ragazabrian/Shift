/* Shift OS · Philippine Payroll, Statutory & DOLE Computation Engine
 * Implements 2025/2026 SSS (15%), PhilHealth (5%), Pag-IBIG (₱10k MFS), BIR TRAIN Law Withholding Tax,
 * DOLE Overtime/Night Diff/Holiday Pay, De Minimis Exemptions, 13th-Month Pay, and Statutory CSV Exports.
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function fmtPhp(amount) {
  const val = Number(amount) || 0;
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val);
}

/**
 * 2025/2026 SSS Contribution Schedule (15% total = 10% ER + 5% EE, MSC ₱5,000 - ₱35,000)
 */
export function computeSSS(monthlyBasic) {
  const clamped = Math.max(5000, Math.min(35000, Math.round(monthlyBasic / 500) * 500));
  const regularMsc = Math.min(20000, clamped);
  const wispMsc = Math.max(0, clamped - 20000);
  const eeRegular = round2(regularMsc * 0.05);
  const erRegular = round2(regularMsc * 0.10);
  const eeWisp = round2(wispMsc * 0.05);
  const erWisp = round2(wispMsc * 0.10);
  const ec = clamped <= 14500 ? 10 : 30;
  return {
    msc: clamped,
    ee: round2(eeRegular + eeWisp),
    er: round2(erRegular + erWisp),
    ec,
    wispEe: eeWisp,
    wispEr: erWisp,
    total: round2(eeRegular + eeWisp + erRegular + erWisp + ec)
  };
}

/**
 * PhilHealth Contribution (5% of Basic Monthly Salary, Floor ₱10,000, Ceiling ₱100,000, 50/50 split)
 */
export function computePhilHealth(monthlyBasic) {
  const basis = Math.max(10000, Math.min(100000, Number(monthlyBasic) || 0));
  const total = round2(basis * 0.05);
  const ee = round2(total / 2);
  const er = round2(total - ee);
  return { basis, ee, er, total };
}

/**
 * Pag-IBIG / HDMF Contribution (2% EE + 2% ER capped at ₱10,000 MFS = ₱200 EE / ₱200 ER)
 */
export function computePagIbig(monthlyBasic, mp2Extra = 0) {
  const basis = Math.min(10000, Math.max(1500, Number(monthlyBasic) || 0));
  const ee = round2(basis * 0.02);
  const er = round2(basis * 0.02);
  const mp2 = round2(Math.max(0, Number(mp2Extra) || 0));
  return { basis, ee: round2(ee + mp2), mandatoryEe: ee, er, mp2, total: round2(ee + er + mp2) };
}

/**
 * BIR TRAIN Law Revised Withholding Tax Table (Effective 2023-2026)
 * @param {number} taxableIncome Taxable income for the period
 * @param {"semi-monthly"|"monthly"|"weekly"} frequency Pay frequency
 */
export function computeBirWithholdingTax(taxableIncome, frequency = "semi-monthly") {
  const income = Math.max(0, Number(taxableIncome) || 0);
  const bracketsByFreq = {
    "semi-monthly": [
      { max: 10417, base: 0, rate: 0, over: 0 },
      { max: 16666, base: 0, rate: 0.15, over: 10417 },
      { max: 33332, base: 937.5, rate: 0.20, over: 16667 },
      { max: 83332, base: 4270.7, rate: 0.25, over: 33333 },
      { max: 333332, base: 16770.7, rate: 0.30, over: 83333 },
      { max: Infinity, base: 91770.7, rate: 0.35, over: 333333 }
    ],
    monthly: [
      { max: 20833, base: 0, rate: 0, over: 0 },
      { max: 33332, base: 0, rate: 0.15, over: 20833 },
      { max: 66666, base: 1875, rate: 0.20, over: 33333 },
      { max: 166666, base: 8541.8, rate: 0.25, over: 66667 },
      { max: 666666, base: 33541.8, rate: 0.30, over: 166667 },
      { max: Infinity, base: 183541.8, rate: 0.35, over: 666667 }
    ],
    weekly: [
      { max: 4808, base: 0, rate: 0, over: 0 },
      { max: 7691, base: 0, rate: 0.15, over: 4808 },
      { max: 15384, base: 432.6, rate: 0.20, over: 7692 },
      { max: 38461, base: 1971.2, rate: 0.25, over: 15385 },
      { max: 153845, base: 7740.45, rate: 0.30, over: 38462 },
      { max: Infinity, base: 42355.65, rate: 0.35, over: 153846 }
    ]
  };
  const table = bracketsByFreq[frequency] || bracketsByFreq["semi-monthly"];
  for (const b of table) {
    if (income <= b.max) {
      return round2(b.base + Math.max(0, income - b.over) * b.rate);
    }
  }
  return 0;
}

/**
 * Computes a complete employee payslip for a given pay period.
 */
export function computeEmployeePayroll(emp, adj = {}, frequency = "semi-monthly") {
  const divisor = frequency === "monthly" ? 1 : frequency === "weekly" ? 4 : 2;
  const monthlyBasic = Number(emp.monthlyBasic) || 0;
  const dailyRate = round2((monthlyBasic * 12) / 261); // DOLE 261-day factor for 5-day workweek
  const hourlyRate = round2(dailyRate / 8);
  const minuteRate = hourlyRate / 60;

  const periodBasic = round2(monthlyBasic / divisor);
  const otHours = Number(adj.otHours ?? emp.defaultOtHours ?? 0);
  const nightDiffHours = Number(adj.nightDiffHours ?? emp.defaultNdHours ?? 0);
  const regHolidayDays = Number(adj.regHolidayDays ?? 0);
  const specHolidayDays = Number(adj.specHolidayDays ?? 0);
  const lateMins = Number(adj.lateMins ?? emp.defaultLateMins ?? 0);
  const undertimeMins = Number(adj.undertimeMins ?? 0);
  const retroPay = Number(adj.retroPay ?? 0);
  const leaveConversion = Number(adj.leaveConversion ?? 0);
  const reimbursement = Number(adj.reimbursement ?? 0);

  const overtimePay = round2(otHours * hourlyRate * 1.25);
  const nightDiffPay = round2(nightDiffHours * hourlyRate * 0.10);
  const holidayPay = round2(regHolidayDays * dailyRate * 1.0 + specHolidayDays * dailyRate * 0.30);
  const deMinimisPeriod = round2((Number(emp.deMinimisMonthly) || 0) / divisor);
  const tardinessDeduction = round2((lateMins + undertimeMins) * minuteRate);

  const grossTaxableEarnings = round2(
    Math.max(0, periodBasic - tardinessDeduction) + overtimePay + nightDiffPay + holidayPay + retroPay
  );
  const nonTaxableEarnings = round2(deMinimisPeriod + leaveConversion + reimbursement);
  const grossPay = round2(grossTaxableEarnings + nonTaxableEarnings);

  // Statutory contributions (split per period)
  const sssFull = computeSSS(monthlyBasic);
  const phFull = computePhilHealth(monthlyBasic);
  const hdmfFull = computePagIbig(monthlyBasic, emp.mp2Voluntary || 0);

  const sssEe = round2(sssFull.ee / divisor);
  const sssEr = round2(sssFull.er / divisor);
  const sssEc = round2(sssFull.ec / divisor);
  const philHealthEe = round2(phFull.ee / divisor);
  const philHealthEr = round2(phFull.er / divisor);
  const pagIbigEe = round2(hdmfFull.mandatoryEe / divisor);
  const pagIbigEr = round2(hdmfFull.er / divisor);
  const mp2Ee = round2(hdmfFull.mp2 / divisor);

  const mandatoryStatutoryEe = round2(sssEe + philHealthEe + pagIbigEe);
  const taxableIncome = round2(Math.max(0, grossTaxableEarnings - mandatoryStatutoryEe));
  const withholdingTax = emp.employmentType === "Consultant"
    ? round2(grossTaxableEarnings * 0.10) // 10% EWT (BIR 2307)
    : computeBirWithholdingTax(taxableIncome, frequency);

  const loanDeduction = round2((Number(emp.loanAmortization) || 0) / divisor);
  const hmoDeduction = round2((Number(emp.hmoDependent) || 0) / divisor);

  const totalDeductions = round2(
    mandatoryStatutoryEe + mp2Ee + withholdingTax + loanDeduction + hmoDeduction
  );
  const netPay = round2(Math.max(0, grossPay - totalDeductions));

  return {
    employeeId: emp.id,
    employeeCode: emp.code,
    name: emp.name,
    department: emp.department,
    costCenter: emp.costCenter,
    companyId: emp.companyId,
    bank: emp.bank,
    bankAccount: emp.bankAccount,
    frequency,
    monthlyBasic,
    dailyRate,
    hourlyRate,
    periodBasic,
    otHours,
    overtimePay,
    nightDiffHours,
    nightDiffPay,
    holidayPay,
    retroPay,
    leaveConversion,
    reimbursement,
    deMinimisPeriod,
    lateMins,
    undertimeMins,
    tardinessDeduction,
    grossTaxableEarnings,
    nonTaxableEarnings,
    grossPay,
    sssEe,
    sssEr,
    sssEc,
    philHealthEe,
    philHealthEr,
    pagIbigEe,
    pagIbigEr,
    mp2Ee,
    mandatoryStatutoryEe,
    taxableIncome,
    withholdingTax,
    loanDeduction,
    hmoDeduction,
    totalDeductions,
    netPay
  };
}

/**
 * 13th-Month Pay Calculation (PD 851) with ₱90,000 BIR Tax-Exemption Threshold
 */
export function computeThirteenthMonth(emp, monthsWorked = 12) {
  const months = Math.max(1, Math.min(12, Number(monthsWorked) || 12));
  const totalBasicEarned = round2((Number(emp.monthlyBasic) || 0) * months);
  const thirteenthMonth = round2(totalBasicEarned / 12);
  const taxExemptPortion = round2(Math.min(90000, thirteenthMonth));
  const taxableExcess = round2(Math.max(0, thirteenthMonth - 90000));
  const estimatedTax = round2(taxableExcess * 0.20);
  return {
    months,
    totalBasicEarned,
    thirteenthMonth,
    taxExemptPortion,
    taxableExcess,
    estimatedTax,
    netThirteenth: round2(thirteenthMonth - estimatedTax)
  };
}

/**
 * Generate downloadable CSV content
 */
export function buildCsv(headers, rows) {
  const escapeCell = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
}

export function triggerDownload(filename, content, mime = "text/csv;charset=utf-8") {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
