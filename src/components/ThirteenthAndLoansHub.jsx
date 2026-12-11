/* Shift OS · 13th-Month Pay (PD 851), Loan Monitoring & Leave Conversion Hub
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import {
  buildCsv,
  computeThirteenthMonth,
  fmtPhp,
  triggerDownload
} from "../services/phPayrollEngine.js";

export default function ThirteenthAndLoansHub({
  employees,
  loans,
  onAddLoan,
  onRecordLoanPayment,
  onNotify
}) {
  const [subTab, setSubTab] = useState("thirteenth");
  const [newLoan, setNewLoan] = useState({
    employeeId: employees[0]?.id || "emp-002",
    loanType: "SSS Salary Loan",
    principal: 24000,
    monthlyAmort: 1200
  });

  const thirteenthRows = useMemo(
    () =>
      employees
        .filter((e) => e.employmentType !== "Consultant")
        .map((e) => ({
          emp: e,
          calc: computeThirteenthMonth(e, e.monthsWorkedYtd || 12)
        })),
    [employees]
  );

  const total13th = useMemo(
    () => thirteenthRows.reduce((s, r) => s + r.calc.netThirteenth, 0),
    [thirteenthRows]
  );
  const totalLoanBalance = useMemo(
    () => loans.reduce((s, l) => s + (Number(l.remaining) || 0), 0),
    [loans]
  );

  const export13thCsv = () => {
    const headers = ["Code", "Employee", "Monthly Basic", "Months Worked", "Total Basic Earned", "Gross 13th Month", "Tax Exempt (<=90k)", "Taxable Excess", "Est Tax", "Net 13th Month"];
    const rows = thirteenthRows.map(({ emp, calc }) => [
      emp.code, emp.name, emp.monthlyBasic, calc.months, calc.totalBasicEarned,
      calc.thirteenthMonth, calc.taxExemptPortion, calc.taxableExcess, calc.estimatedTax, calc.netThirteenth
    ]);
    triggerDownload("Shift_13th_Month_Pay_2026.csv", buildCsv(headers, rows));
    onNotify?.("Exported 13th-Month Pay schedule CSV.");
  };

  const handleCreateLoan = (e) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === newLoan.employeeId);
    if (!emp) return;
    onAddLoan({
      id: `ln-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      loanType: newLoan.loanType,
      principal: Number(newLoan.principal) || 0,
      monthlyAmort: Number(newLoan.monthlyAmort) || 0,
      remaining: Number(newLoan.principal) || 0,
      startDate: "2026-12-15",
      maturity: "2028-06-15",
      status: "Active"
    });
    onNotify?.(`Added ${newLoan.loanType} for ${emp.name}.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-kpi-strip">
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Net 13th-Month Pay Pool</span>
          <span className="shift-kpi-value">{fmtPhp(total13th)}</span>
          <span className="shift-kpi-sub">PD 851 · Release on Dec 15, 2026</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">BIR Tax-Exempt Cap</span>
          <span className="shift-kpi-value">₱90,000.00</span>
          <span className="shift-kpi-sub">Auto-checked per employee under TRAIN Law</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Active Employee Loans</span>
          <span className="shift-kpi-value">{loans.length}</span>
          <span className="shift-kpi-sub">SSS, Pag-IBIG MPL &amp; Company Advances</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Remaining Loan Balance</span>
          <span className="shift-kpi-value">{fmtPhp(totalLoanBalance)}</span>
          <span className="shift-kpi-sub">Auto-deducted each semi-monthly cutoff</span>
        </div>
      </div>

      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div className="shift-seg">
            <button type="button" className={`shift-seg-btn ${subTab === "thirteenth" ? "is-active" : ""}`} onClick={() => setSubTab("thirteenth")}>
              13th-Month Pay (PD 851)
            </button>
            <button type="button" className={`shift-seg-btn ${subTab === "loans" ? "is-active" : ""}`} onClick={() => setSubTab("loans")}>
              Loan &amp; Amortization Ledger
            </button>
          </div>
          {subTab === "thirteenth" && (
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={export13thCsv}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Export 13th-Month CSV
            </button>
          )}
        </div>

        {subTab === "thirteenth" ? (
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th className="num">Monthly Basic</th>
                  <th className="num">Months YTD</th>
                  <th className="num">Gross 13th-Month</th>
                  <th className="num">Tax-Exempt (&le;90k)</th>
                  <th className="num">Taxable Excess</th>
                  <th className="num">Est. Tax</th>
                  <th className="num">Net Payout</th>
                </tr>
              </thead>
              <tbody>
                {thirteenthRows.map(({ emp, calc }) => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{emp.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{emp.code} · {emp.department}</div>
                    </td>
                    <td className="num">{fmtPhp(emp.monthlyBasic)}</td>
                    <td className="num">{calc.months} / 12</td>
                    <td className="num">{fmtPhp(calc.thirteenthMonth)}</td>
                    <td className="num" style={{ color: "#10b981" }}>{fmtPhp(calc.taxExemptPortion)}</td>
                    <td className="num">{fmtPhp(calc.taxableExcess)}</td>
                    <td className="num" style={{ color: "var(--brix-muted)" }}>{fmtPhp(calc.estimatedTax)}</td>
                    <td className="num" style={{ fontWeight: 600, color: "#296ef1" }}>{fmtPhp(calc.netThirteenth)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <form
              onSubmit={handleCreateLoan}
              style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: 14, borderRadius: 18, background: "var(--brix-surface-2)", alignItems: "center" }}
            >
              <select
                className="shift-select"
                value={newLoan.employeeId}
                onChange={(e) => setNewLoan((s) => ({ ...s, employeeId: e.target.value }))}
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
              <select
                className="shift-select"
                value={newLoan.loanType}
                onChange={(e) => setNewLoan((s) => ({ ...s, loanType: e.target.value }))}
              >
                <option value="SSS Salary Loan">SSS Salary Loan</option>
                <option value="SSS Calamity Loan">SSS Calamity Loan</option>
                <option value="Pag-IBIG MPL">Pag-IBIG MPL</option>
                <option value="Pag-IBIG Calamity Loan">Pag-IBIG Calamity Loan</option>
                <option value="Company Cash Advance">Company Cash Advance</option>
              </select>
              <input
                type="number"
                className="shift-input"
                placeholder="Principal PHP"
                value={newLoan.principal}
                onChange={(e) => setNewLoan((s) => ({ ...s, principal: e.target.value }))}
                style={{ width: 130 }}
              />
              <input
                type="number"
                className="shift-input"
                placeholder="Monthly Amort"
                value={newLoan.monthlyAmort}
                onChange={(e) => setNewLoan((s) => ({ ...s, monthlyAmort: e.target.value }))}
                style={{ width: 130 }}
              />
              <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm">
                <HugeiconsIcon icon={Add01Icon} size={14} /> Enroll Loan
              </button>
            </form>

            <div className="shift-table-wrap">
              <table className="shift-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Loan Type</th>
                    <th className="num">Principal</th>
                    <th className="num">Monthly Amort</th>
                    <th className="num">Remaining Balance</th>
                    <th>Maturity</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontWeight: 500 }}>{l.employeeName}</td>
                      <td><span className="shift-pill shift-pill--blue">{l.loanType}</span></td>
                      <td className="num">{fmtPhp(l.principal)}</td>
                      <td className="num">{fmtPhp(l.monthlyAmort)}</td>
                      <td className="num" style={{ fontWeight: 600 }}>{fmtPhp(l.remaining)}</td>
                      <td style={{ fontSize: 12, color: "var(--brix-muted)" }}>{l.maturity}</td>
                      <td>
                        <button
                          type="button"
                          className="brix-btn brix-btn--ghost brix-btn--sm"
                          disabled={l.remaining <= 0}
                          onClick={() => onRecordLoanPayment(l.id)}
                        >
                          {l.remaining <= 0 ? "Paid Off" : "Post Cutoff Ded."}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
