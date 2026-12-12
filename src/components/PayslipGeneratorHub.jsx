/* Shift OS · Payroll -> Payslip Generator (Month / Year / Payout + Show/Hide Amounts + Print)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon, File01Icon } from "@hugeicons/core-free-icons";
import { computeEmployeePayroll, fmtPhp, triggerDownload } from "../services/phPayrollEngine.js";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const PAYOUTS = [
  "1st Period (1st - 15th)",
  "2nd Period (16th - End of Month)",
  "13th-Month Pay Release"
];

export default function PayslipGeneratorHub({ employees, activeCompany, onNotify }) {
  const [empId, setEmpId] = useState(employees[0]?.id || "emp-001");
  const [month, setMonth] = useState("December");
  const [year, setYear] = useState("2026");
  const [payout, setPayout] = useState(PAYOUTS[0]);
  const [generated, setGenerated] = useState(true);
  const [showAmounts, setShowAmounts] = useState(true);

  const emp = employees.find((e) => e.id === empId) || employees[0];
  const slip = useMemo(() => (emp ? computeEmployeePayroll(emp, {}, "semi-monthly") : null), [emp]);
  const mask = (v) => (showAmounts ? fmtPhp(v) : "₱ ••••••");

  const handleDownload = () => {
    if (!slip) return;
    const text = [
      `SHIFT OS · DIGITAL PAYSLIP (${month} ${year} · ${payout})`,
      `Company: ${activeCompany?.name || "Shift Technologies PH Corp."}`,
      `Employee: ${slip.name} (${slip.employeeCode})`,
      `Gross Pay: ${fmtPhp(slip.grossPay)}`,
      `Total Deductions: ${fmtPhp(slip.totalDeductions)}`,
      `Net Pay: ${fmtPhp(slip.netPay)}`
    ].join("\n");
    triggerDownload(`Shift_Payslip_${slip.employeeCode}_${month}_${year}.txt`, text, "text/plain");
    onNotify?.(`Downloaded payslip for ${month} ${year}.`);
  };

  return (
    <div className="shift-grid-2" style={{ gridTemplateColumns: "minmax(260px, 0.42fr) minmax(0, 1fr)", alignItems: "start" }}>
      {/* Left: Pay Period Selector Card */}
      <section className="brix-card" style={{ gap: 14 }}>
        <span className="shift-card-kicker">PAY PERIOD</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <label className="brix-field-label">Employee</label>
            <select className="shift-select" style={{ width: "100%" }} value={empId} onChange={(e) => setEmpId(e.target.value)}>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.7fr", gap: 10 }}>
            <div>
              <label className="brix-field-label">Month</label>
              <select className="shift-select" style={{ width: "100%" }} value={month} onChange={(e) => setMonth(e.target.value)}>
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="brix-field-label">Year</label>
              <input className="shift-input" style={{ width: "100%" }} type="number" value={year} onChange={(e) => setYear(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="brix-field-label">Payout</label>
            <select className="shift-select" style={{ width: "100%" }} value={payout} onChange={(e) => setPayout(e.target.value)}>
              {PAYOUTS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <button
            type="button"
            className="brix-btn brix-btn--primary"
            style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
            onClick={() => {
              setGenerated(true);
              onNotify?.(`Generated payslip for ${month} ${year} (${payout}).`);
            }}
          >
            <HugeiconsIcon icon={File01Icon} size={15} /> Generate
          </button>
        </div>
      </section>

      {/* Right: Payslip Display Card */}
      <section className="brix-card" style={{ gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span className="shift-card-kicker">PAYSLIP · {month.toUpperCase()} {year}</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setShowAmounts((s) => !s)}>
              {showAmounts ? "Hide amounts" : "Show amounts"}
            </button>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => { if (typeof window !== "undefined") window.print(); }}>
              Print
            </button>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={handleDownload}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Download
            </button>
          </div>
        </div>

        {!generated || !slip ? (
          <div style={{ padding: "48px 16px", textAlign: "center", color: "var(--brix-muted)" }}>
            <div style={{ fontWeight: 600, color: "var(--brix-ink)", marginBottom: 4 }}>No payslip shown</div>
            <div style={{ fontSize: 13 }}>Pick the month, year and payout, then press Generate.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, padding: "12px 14px", borderRadius: 16, background: "var(--brix-surface-2)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{slip.name}</div>
                <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>{slip.employeeCode} · {slip.department} · {payout}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>Bank Account</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{slip.bank} · {slip.bankAccount}</div>
              </div>
            </div>

            <div className="shift-payslip-grid">
              <div className="shift-payslip-box">
                <span className="shift-card-kicker">EARNINGS</span>
                <div className="shift-payslip-line"><span>Basic Pay</span><span className="num">{mask(slip.periodBasic)}</span></div>
                <div className="shift-payslip-line"><span>Overtime ({slip.otHours}h)</span><span className="num">{mask(slip.overtimePay)}</span></div>
                <div className="shift-payslip-line"><span>Night Diff ({slip.nightDiffHours}h)</span><span className="num">{mask(slip.nightDiffPay)}</span></div>
                <div className="shift-payslip-line"><span>De Minimis (Non-Tax)</span><span className="num">{mask(slip.deMinimisPeriod)}</span></div>
                <div className="shift-payslip-line" style={{ fontWeight: 600, borderTop: "1px solid rgba(128,128,128,0.15)", paddingTop: 8 }}>
                  <span>Gross Earnings</span><span className="num">{mask(slip.grossPay)}</span>
                </div>
              </div>

              <div className="shift-payslip-box">
                <span className="shift-card-kicker">DEDUCTIONS</span>
                <div className="shift-payslip-line"><span>SSS (EE)</span><span className="num">{mask(slip.sssEe)}</span></div>
                <div className="shift-payslip-line"><span>PhilHealth (EE)</span><span className="num">{mask(slip.philHealthEe)}</span></div>
                <div className="shift-payslip-line"><span>Pag-IBIG + MP2</span><span className="num">{mask(slip.pagIbigEe + slip.mp2Ee)}</span></div>
                <div className="shift-payslip-line"><span>BIR Withholding Tax</span><span className="num">{mask(slip.withholdingTax)}</span></div>
                <div className="shift-payslip-line" style={{ fontWeight: 600, borderTop: "1px solid rgba(128,128,128,0.15)", paddingTop: 8 }}>
                  <span>Total Deductions</span><span className="num">{mask(slip.totalDeductions)}</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", borderRadius: 18, background: "rgba(41, 110, 241, 0.12)" }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Net Pay Credited</span>
              <span style={{ fontSize: 22, fontWeight: 600, color: "#296ef1", fontVariantNumeric: "tabular-nums" }}>{mask(slip.netPay)}</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
