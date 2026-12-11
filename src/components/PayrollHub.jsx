/* Shift OS · Payroll Processing, Live PH Statutory Register & Bank Disbursement Hub
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Download01Icon,
  File01Icon,
  Tick02Icon
} from "@hugeicons/core-free-icons";
import {
  buildCsv,
  computeEmployeePayroll,
  fmtPhp,
  triggerDownload
} from "../services/phPayrollEngine.js";

export default function PayrollHub({
  employees,
  activeCompany,
  payFrequency,
  onChangeFrequency,
  cutoffLabel,
  onChangeCutoff,
  adjustments,
  onUpdateAdjustment,
  runStatus,
  onToggleLockRun,
  onNotify
}) {
  const [selectedSlipId, setSelectedSlipId] = useState(null);
  const [bankFilter, setBankFilter] = useState("ALL");

  const rows = useMemo(
    () =>
      employees.map((emp) =>
        computeEmployeePayroll(emp, adjustments[emp.id] || {}, payFrequency)
      ),
    [employees, adjustments, payFrequency]
  );

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => ({
        gross: acc.gross + r.grossPay,
        sss: acc.sss + r.sssEe,
        philHealth: acc.philHealth + r.philHealthEe,
        pagIbig: acc.pagIbig + r.pagIbigEe + r.mp2Ee,
        tax: acc.tax + r.withholdingTax,
        loans: acc.loans + r.loanDeduction + r.hmoDeduction,
        net: acc.net + r.netPay,
        erShare: acc.erShare + r.sssEr + r.sssEc + r.philHealthEr + r.pagIbigEr
      }),
      { gross: 0, sss: 0, philHealth: 0, pagIbig: 0, tax: 0, loans: 0, net: 0, erShare: 0 }
    );
  }, [rows]);

  const activeSlip = useMemo(
    () => rows.find((r) => r.employeeId === selectedSlipId) || null,
    [rows, selectedSlipId]
  );

  const exportPayrollRegisterCsv = () => {
    const headers = [
      "Code", "Employee", "Department", "Cost Center", "Bank", "Account",
      "Basic Period", "OT Pay", "Night Diff", "De Minimis", "Retro/Reimb",
      "Late/UT Ded", "Gross Pay", "SSS EE", "PhilHealth EE", "Pag-IBIG EE",
      "BIR WTax", "Loans/HMO", "Total Deductions", "Net Pay"
    ];
    const csvRows = rows.map((r) => [
      r.employeeCode, r.name, r.department, r.costCenter, r.bank, r.bankAccount,
      r.periodBasic, r.overtimePay, r.nightDiffPay, r.deMinimisPeriod,
      r.retroPay + r.reimbursement + r.leaveConversion, r.tardinessDeduction,
      r.grossPay, r.sssEe, r.philHealthEe, r.pagIbigEe + r.mp2Ee,
      r.withholdingTax, r.loanDeduction + r.hmoDeduction, r.totalDeductions, r.netPay
    ]);
    triggerDownload(`Shift_Payroll_Register_${cutoffLabel.replace(/\s+/g, "_")}.csv`, buildCsv(headers, csvRows));
    onNotify?.("Exported Payroll Register CSV.");
  };

  const exportBankDisbursement = () => {
    const targetRows = bankFilter === "ALL" ? rows : rows.filter((r) => r.bank === bankFilter);
    const headers = ["Bank Rail", "Account Number", "Employee Name", "Employee Code", "Net Disbursement (PHP)", "Cutoff", "Remarks"];
    const csvRows = targetRows.map((r) => [
      r.bank, r.bankAccount, r.name, r.employeeCode, r.netPay.toFixed(2), cutoffLabel, `SHIFT PAYROLL ${cutoffLabel}`
    ]);
    triggerDownload(
      `Shift_Bank_Disbursement_${bankFilter}_${cutoffLabel.replace(/\s+/g, "_")}.csv`,
      buildCsv(headers, csvRows)
    );
    onNotify?.(`Generated ${bankFilter} bank payout file for ${targetRows.length} employees.`);
  };

  const downloadSinglePayslip = (slip) => {
    const text = [
      `SHIFT OS · OFFICIAL DIGITAL PAYSLIP`,
      `Company: ${activeCompany?.name || "All Shift Entities"}`,
      `Cutoff: ${cutoffLabel} (${payFrequency})`,
      `Employee: ${slip.name} (${slip.employeeCode})`,
      `Department: ${slip.department} · ${slip.costCenter}`,
      `Bank: ${slip.bank} · ${slip.bankAccount}`,
      `--------------------------------------------------`,
      `EARNINGS`,
      `  Basic Pay (Period):      ${fmtPhp(slip.periodBasic)}`,
      `  Overtime (${slip.otHours}h):          ${fmtPhp(slip.overtimePay)}`,
      `  Night Diff (${slip.nightDiffHours}h):       ${fmtPhp(slip.nightDiffPay)}`,
      `  De Minimis (Non-Tax):    ${fmtPhp(slip.deMinimisPeriod)}`,
      `  Retro / Leave / Reimb:   ${fmtPhp(slip.retroPay + slip.leaveConversion + slip.reimbursement)}`,
      `  Less Late/UT (${slip.lateMins}m):     -${fmtPhp(slip.tardinessDeduction)}`,
      `  GROSS PAY:               ${fmtPhp(slip.grossPay)}`,
      `--------------------------------------------------`,
      `DEDUCTIONS`,
      `  SSS (EE):                ${fmtPhp(slip.sssEe)}`,
      `  PhilHealth (EE):         ${fmtPhp(slip.philHealthEe)}`,
      `  Pag-IBIG + MP2 (EE):     ${fmtPhp(slip.pagIbigEe + slip.mp2Ee)}`,
      `  BIR Withholding Tax:     ${fmtPhp(slip.withholdingTax)}`,
      `  Loans & HMO:             ${fmtPhp(slip.loanDeduction + slip.hmoDeduction)}`,
      `  TOTAL DEDUCTIONS:        ${fmtPhp(slip.totalDeductions)}`,
      `--------------------------------------------------`,
      `NET PAY CREDITED:          ${fmtPhp(slip.netPay)}`
    ].join("\n");
    triggerDownload(`Payslip_${slip.employeeCode}_${cutoffLabel.replace(/\s+/g, "_")}.txt`, text, "text/plain;charset=utf-8");
    onNotify?.(`Downloaded digital payslip for ${slip.name}.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Top KPI Strip */}
      <div className="shift-kpi-strip">
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Total Net Disbursement</span>
          <span className="shift-kpi-value">{fmtPhp(totals.net)}</span>
          <span className="shift-kpi-sub">
            <span className={`shift-pill ${runStatus === "Approved" ? "shift-pill--green" : "shift-pill--blue"}`}>
              {runStatus}
            </span>
            <span>{rows.length} employees</span>
          </span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Gross Payroll Cost</span>
          <span className="shift-kpi-value">{fmtPhp(totals.gross)}</span>
          <span className="shift-kpi-sub">Employer Statutory Share: {fmtPhp(totals.erShare)}</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">BIR Withholding Tax</span>
          <span className="shift-kpi-value">{fmtPhp(totals.tax)}</span>
          <span className="shift-kpi-sub">TRAIN Law + 10% EWT (2307)</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">SSS · PhilHealth · Pag-IBIG</span>
          <span className="shift-kpi-value">{fmtPhp(totals.sss + totals.philHealth + totals.pagIbig)}</span>
          <span className="shift-kpi-sub">EE Share · Auto-synced to R-3 / RF-1 / MCRF</span>
        </div>
      </div>

      {/* Payroll Controls Bar */}
      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <select
              className="shift-select"
              value={cutoffLabel}
              onChange={(e) => onChangeCutoff(e.target.value)}
              aria-label="Payroll Cutoff"
            >
              <option value="Dec 01 - Dec 15, 2026">Dec 01 - Dec 15, 2026</option>
              <option value="Nov 16 - Nov 30, 2026">Nov 16 - Nov 30, 2026</option>
              <option value="Dec 16 - Dec 31, 2026">Dec 16 - Dec 31, 2026</option>
            </select>
            <div className="shift-seg">
              {["semi-monthly", "monthly", "weekly"].map((freq) => (
                <button
                  key={freq}
                  type="button"
                  className={`shift-seg-btn ${payFrequency === freq ? "is-active" : ""}`}
                  onClick={() => onChangeFrequency(freq)}
                >
                  {freq === "semi-monthly" ? "Semi-Monthly" : freq === "monthly" ? "Monthly" : "Weekly"}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <select
              className="shift-select"
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
              aria-label="Bank Disbursement Rail"
            >
              <option value="ALL">All Bank Rails (InstaPay / PESONet)</option>
              <option value="BPI">BPI BizLink</option>
              <option value="BDO">BDO Corporate</option>
              <option value="UnionBank">UnionBank Portal</option>
              <option value="Metrobank">Metrobank Direct</option>
            </select>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportBankDisbursement}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Bank Payout CSV
            </button>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportPayrollRegisterCsv}>
              <HugeiconsIcon icon={File01Icon} size={14} /> Export Register
            </button>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={onToggleLockRun}>
              <HugeiconsIcon icon={Tick02Icon} size={14} />
              {runStatus === "Approved" ? "Reopen Pay Run" : "Approve & Lock Pay Run"}
            </button>
          </div>
        </div>

        {/* Flush Payroll Register Table */}
        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Cost Center</th>
                <th className="num">Basic (Period)</th>
                <th className="num">OT Hrs</th>
                <th className="num">ND Hrs</th>
                <th className="num">Late (m)</th>
                <th className="num">Retro / Adj</th>
                <th className="num">Gross Pay</th>
                <th className="num">Gov Ded.</th>
                <th className="num">BIR Tax</th>
                <th className="num">Net Pay</th>
                <th>Payslip</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const adj = adjustments[r.employeeId] || {};
                const locked = runStatus === "Approved";
                return (
                  <tr key={r.employeeId}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{r.employeeCode} · {r.bank}</div>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--brix-muted)" }}>{r.costCenter}</td>
                    <td className="num">{fmtPhp(r.periodBasic)}</td>
                    <td className="num">
                      <input
                        type="number"
                        min={0}
                        max={80}
                        disabled={locked}
                        value={adj.otHours ?? r.otHours}
                        onChange={(e) => onUpdateAdjustment(r.employeeId, { otHours: Number(e.target.value) })}
                        className="shift-input"
                        style={{ width: 60, minHeight: 30, padding: "0 8px", textAlign: "right" }}
                      />
                    </td>
                    <td className="num">
                      <input
                        type="number"
                        min={0}
                        max={80}
                        disabled={locked}
                        value={adj.nightDiffHours ?? r.nightDiffHours}
                        onChange={(e) => onUpdateAdjustment(r.employeeId, { nightDiffHours: Number(e.target.value) })}
                        className="shift-input"
                        style={{ width: 60, minHeight: 30, padding: "0 8px", textAlign: "right" }}
                      />
                    </td>
                    <td className="num">
                      <input
                        type="number"
                        min={0}
                        max={480}
                        disabled={locked}
                        value={adj.lateMins ?? r.lateMins}
                        onChange={(e) => onUpdateAdjustment(r.employeeId, { lateMins: Number(e.target.value) })}
                        className="shift-input"
                        style={{ width: 62, minHeight: 30, padding: "0 8px", textAlign: "right" }}
                      />
                    </td>
                    <td className="num">
                      <input
                        type="number"
                        step={500}
                        disabled={locked}
                        value={adj.retroPay ?? 0}
                        onChange={(e) => onUpdateAdjustment(r.employeeId, { retroPay: Number(e.target.value) })}
                        className="shift-input"
                        style={{ width: 82, minHeight: 30, padding: "0 8px", textAlign: "right" }}
                      />
                    </td>
                    <td className="num" style={{ fontWeight: 500 }}>{fmtPhp(r.grossPay)}</td>
                    <td className="num" style={{ color: "var(--brix-muted)" }}>
                      {fmtPhp(r.sssEe + r.philHealthEe + r.pagIbigEe + r.mp2Ee)}
                    </td>
                    <td className="num" style={{ color: "var(--brix-muted)" }}>{fmtPhp(r.withholdingTax)}</td>
                    <td className="num" style={{ fontWeight: 600, color: "#296ef1" }}>{fmtPhp(r.netPay)}</td>
                    <td>
                      <button
                        type="button"
                        className="brix-btn brix-btn--ghost brix-btn--sm"
                        onClick={() => setSelectedSlipId(r.employeeId)}
                      >
                        View Slip
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Portaled Digital Payslip Modal */}
      {activeSlip && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          style={{ justifyContent: "center", alignItems: "center", padding: 16 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Digital Payslip for ${activeSlip.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSlipId(null);
          }}
        >
          <div className="shift-payslip-sheet">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <span className="shift-pill shift-pill--blue">Digital Payslip · {cutoffLabel}</span>
                <h3 style={{ margin: "8px 0 2px", fontSize: 20, fontWeight: 600 }}>{activeSlip.name}</h3>
                <div style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>
                  {activeSlip.employeeCode} · {activeSlip.department} · {activeSlip.bank} ({activeSlip.bankAccount})
                </div>
              </div>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setSelectedSlipId(null)} aria-label="Close">
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>

            <div className="shift-payslip-grid">
              <div className="shift-payslip-box">
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--brix-muted)" }}>EARNINGS</span>
                <div className="shift-payslip-line"><span>Basic Pay ({payFrequency})</span><span className="num">{fmtPhp(activeSlip.periodBasic)}</span></div>
                <div className="shift-payslip-line"><span>Overtime ({activeSlip.otHours}h @ 125%)</span><span className="num">{fmtPhp(activeSlip.overtimePay)}</span></div>
                <div className="shift-payslip-line"><span>Night Diff ({activeSlip.nightDiffHours}h @ 10%)</span><span className="num">{fmtPhp(activeSlip.nightDiffPay)}</span></div>
                <div className="shift-payslip-line"><span>De Minimis (Tax-Exempt)</span><span className="num">{fmtPhp(activeSlip.deMinimisPeriod)}</span></div>
                <div className="shift-payslip-line"><span>Retro / Leave Conv. / Reimb.</span><span className="num">{fmtPhp(activeSlip.retroPay + activeSlip.leaveConversion + activeSlip.reimbursement)}</span></div>
                <div className="shift-payslip-line" style={{ color: "#ef4444" }}><span>Less Tardiness/UT ({activeSlip.lateMins}m)</span><span className="num">-{fmtPhp(activeSlip.tardinessDeduction)}</span></div>
                <div className="shift-payslip-line" style={{ borderTop: "1px solid var(--brix-border)", paddingTop: 8, fontWeight: 600 }}>
                  <span>Total Gross Pay</span><span className="num">{fmtPhp(activeSlip.grossPay)}</span>
                </div>
              </div>

              <div className="shift-payslip-box">
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--brix-muted)" }}>DEDUCTIONS &amp; TAX</span>
                <div className="shift-payslip-line"><span>SSS Employee Share</span><span className="num">{fmtPhp(activeSlip.sssEe)}</span></div>
                <div className="shift-payslip-line"><span>PhilHealth Employee Share</span><span className="num">{fmtPhp(activeSlip.philHealthEe)}</span></div>
                <div className="shift-payslip-line"><span>Pag-IBIG Mandatory + MP2</span><span className="num">{fmtPhp(activeSlip.pagIbigEe + activeSlip.mp2Ee)}</span></div>
                <div className="shift-payslip-line"><span>BIR Withholding Tax</span><span className="num">{fmtPhp(activeSlip.withholdingTax)}</span></div>
                <div className="shift-payslip-line"><span>Loans &amp; HMO Dependents</span><span className="num">{fmtPhp(activeSlip.loanDeduction + activeSlip.hmoDeduction)}</span></div>
                <div className="shift-payslip-line" style={{ borderTop: "1px solid var(--brix-border)", paddingTop: 8, fontWeight: 600 }}>
                  <span>Total Deductions</span><span className="num">{fmtPhp(activeSlip.totalDeductions)}</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", borderRadius: 18, background: "rgba(41, 110, 241, 0.12)" }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>Net Take-Home Pay Credited to {activeSlip.bank}</div>
                <div style={{ fontSize: 24, fontWeight: 600, color: "#296ef1", fontVariantNumeric: "tabular-nums" }}>{fmtPhp(activeSlip.netPay)}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => downloadSinglePayslip(activeSlip)}>
                  <HugeiconsIcon icon={Download01Icon} size={14} /> Download Payslip
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
