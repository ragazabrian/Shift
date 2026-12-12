/* Shift OS · Flagship Apple-HIG Payroll Processing, Statutory Register & Disbursement Dashboard
 * 4-Stage Pay Cycle Stepper · Search/Dept/Bank Filter & Sort · Totals Footer · Safe Input Validation
 * Employer Cost-to-Company Bar · Lock Confirmation Guard · Sequential Digital Payslip Inspector
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Download01Icon,
  File01Icon,
  RefreshIcon,
  Search01Icon,
  Tick02Icon
} from "@hugeicons/core-free-icons";
import {
  buildCsv,
  computeEmployeePayroll,
  fmtPhp,
  triggerDownload
} from "../services/phPayrollEngine.js";

const PAY_STEPS = [
  { id: 1, label: "1. DTR & Biometrics" },
  { id: 2, label: "2. Adjustments & OT" },
  { id: 3, label: "3. PH Statutory & Tax" },
  { id: 4, label: "4. Approve & Disburse" }
];

const clampNum = (raw, min, max) => {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
};

export default function PayrollHub({
  employees,
  activeCompany,
  payFrequency,
  onChangeFrequency,
  cutoffLabel,
  onChangeCutoff,
  adjustments,
  onUpdateAdjustment,
  onResetAdjustments,
  runStatus,
  onToggleLockRun,
  onNotify
}) {
  const [selectedSlipId, setSelectedSlipId] = useState(null);
  const [bankFilter, setBankFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("netDesc");
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);
  const [payslipsReleasedAt, setPayslipsReleasedAt] = useState(null);

  const allRows = useMemo(
    () =>
      employees.map((emp) =>
        computeEmployeePayroll(emp, adjustments[emp.id] || {}, payFrequency)
      ),
    [employees, adjustments, payFrequency]
  );

  const departments = useMemo(
    () => ["ALL", ...Array.from(new Set(employees.map((e) => e.department)))],
    [employees]
  );

  const visibleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allRows.filter((r) => {
      if (bankFilter !== "ALL" && r.bank !== bankFilter) return false;
      if (deptFilter !== "ALL" && r.department !== deptFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.employeeCode.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.costCenter.toLowerCase().includes(q)
      );
    });
    const sorted = [...list];
    if (sortBy === "netDesc") sorted.sort((a, b) => b.netPay - a.netPay);
    else if (sortBy === "grossDesc") sorted.sort((a, b) => b.grossPay - a.grossPay);
    else if (sortBy === "taxDesc") sorted.sort((a, b) => b.withholdingTax - a.withholdingTax);
    else if (sortBy === "nameAsc") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [allRows, bankFilter, deptFilter, searchQuery, sortBy]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, r) => ({
        basic: acc.basic + r.periodBasic,
        gross: acc.gross + r.grossPay,
        sss: acc.sss + r.sssEe,
        philHealth: acc.philHealth + r.philHealthEe,
        pagIbig: acc.pagIbig + r.pagIbigEe + r.mp2Ee,
        tax: acc.tax + r.withholdingTax,
        loans: acc.loans + r.loanDeduction + r.hmoDeduction,
        net: acc.net + r.netPay,
        erShare: acc.erShare + r.sssEr + r.sssEc + r.philHealthEr + r.pagIbigEr
      }),
      { basic: 0, gross: 0, sss: 0, philHealth: 0, pagIbig: 0, tax: 0, loans: 0, net: 0, erShare: 0 }
    );
  }, [visibleRows]);

  const totalCostToCompany = totals.gross + totals.erShare;
  const hasAdjustments = Object.keys(adjustments || {}).length > 0;
  const currentStep = runStatus === "Approved" ? 4 : hasAdjustments ? 3 : 2;
  const isFiltered = bankFilter !== "ALL" || deptFilter !== "ALL" || searchQuery.trim().length > 0;

  const activeSlipIdx = useMemo(
    () => visibleRows.findIndex((r) => r.employeeId === selectedSlipId),
    [visibleRows, selectedSlipId]
  );
  const activeSlip = activeSlipIdx >= 0 ? visibleRows[activeSlipIdx] : null;

  useEffect(() => {
    if (!selectedSlipId || typeof window === "undefined") return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedSlipId(null);
      else if (e.key === "ArrowLeft" && activeSlipIdx > 0) {
        setSelectedSlipId(visibleRows[activeSlipIdx - 1].employeeId);
      } else if (e.key === "ArrowRight" && activeSlipIdx >= 0 && activeSlipIdx < visibleRows.length - 1) {
        setSelectedSlipId(visibleRows[activeSlipIdx + 1].employeeId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedSlipId, activeSlipIdx, visibleRows]);

  const clearFilters = () => {
    setBankFilter("ALL");
    setDeptFilter("ALL");
    setSearchQuery("");
  };

  const exportPayrollRegisterCsv = () => {
    const headers = [
      "Code", "Employee", "Department", "Cost Center", "Bank", "Account",
      "Basic Period", "OT Pay", "Night Diff", "De Minimis", "Retro/Reimb",
      "Late/UT Ded", "Gross Pay", "SSS EE", "PhilHealth EE", "Pag-IBIG EE",
      "BIR WTax", "Loans/HMO", "Total Deductions", "Net Pay", "Employer Statutory Share"
    ];
    const csvRows = visibleRows.map((r) => [
      r.employeeCode, r.name, r.department, r.costCenter, r.bank, r.bankAccount,
      r.periodBasic, r.overtimePay, r.nightDiffPay, r.deMinimisPeriod,
      r.retroPay + r.reimbursement + r.leaveConversion, r.tardinessDeduction,
      r.grossPay, r.sssEe, r.philHealthEe, r.pagIbigEe + r.mp2Ee,
      r.withholdingTax, r.loanDeduction + r.hmoDeduction, r.totalDeductions, r.netPay,
      (r.sssEr + r.sssEc + r.philHealthEr + r.pagIbigEr).toFixed(2)
    ]);
    triggerDownload(`Shift_Payroll_Register_${cutoffLabel.replace(/\s+/g, "_")}.csv`, buildCsv(headers, csvRows));
    onNotify?.(`Exported Payroll Register CSV (${visibleRows.length} employees).`);
  };

  const exportBankDisbursement = () => {
    const headers = ["Bank Rail", "Account Number", "Employee Name", "Employee Code", "Net Disbursement (PHP)", "Cutoff", "Remarks"];
    const csvRows = visibleRows.map((r) => [
      r.bank, r.bankAccount, r.name, r.employeeCode, r.netPay.toFixed(2), cutoffLabel, `SHIFT PAYROLL ${cutoffLabel}`
    ]);
    triggerDownload(
      `Shift_Bank_Disbursement_${bankFilter}_${cutoffLabel.replace(/\s+/g, "_")}.csv`,
      buildCsv(headers, csvRows)
    );
    onNotify?.(`Generated ${bankFilter} bank payout file for ${visibleRows.length} employees (${fmtPhp(totals.net)}).`);
  };

  const downloadSinglePayslip = (slip) => {
    const erTotal = slip.sssEr + slip.sssEc + slip.philHealthEr + slip.pagIbigEr;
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
      `EMPLOYER STATUTORY CONTRIBUTIONS (NON-DEDUCTED)`,
      `  SSS ER + EC:             ${fmtPhp(slip.sssEr + slip.sssEc)}`,
      `  PhilHealth ER:           ${fmtPhp(slip.philHealthEr)}`,
      `  Pag-IBIG ER:             ${fmtPhp(slip.pagIbigEr)}`,
      `  Total Employer Share:    ${fmtPhp(erTotal)}`,
      `--------------------------------------------------`,
      `NET PAY CREDITED:          ${fmtPhp(slip.netPay)}`
    ].join("\n");
    triggerDownload(`Payslip_${slip.employeeCode}_${cutoffLabel.replace(/\s+/g, "_")}.txt`, text, "text/plain;charset=utf-8");
    onNotify?.(`Downloaded digital payslip for ${slip.name}.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* 1. Apple-HIG 4-Stage Pay Cycle Stepper */}
      <div className="shift-stepper" role="region" aria-label="Payroll Cycle Progress">
        {PAY_STEPS.map((st) => {
          const done = st.id < currentStep || (st.id === 4 && runStatus === "Approved");
          const active = st.id === currentStep && !done;
          return (
            <div key={st.id} className={`shift-step ${done ? "is-done" : active ? "is-active" : ""}`}>
              <span className="shift-step__dot">{done ? "✓" : st.id}</span>
              <span className="shift-step__label">{st.label}</span>
            </div>
          );
        })}
      </div>

      {/* 2. Executive KPI Strip (Total Cash Outflow + Net + Tax + Statutory) */}
      <div className="shift-kpi-strip" style={{ marginBottom: 0 }}>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Net Bank Disbursement</span>
          <span className="shift-kpi-value" style={{ color: "#296ef1" }}>{fmtPhp(totals.net)}</span>
          <span className="shift-kpi-sub">
            <span className={`shift-pill ${runStatus === "Approved" ? "shift-pill--green" : "shift-pill--blue"}`}>
              {runStatus}
            </span>
            <span>{visibleRows.length} of {allRows.length} staff</span>
          </span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Total Cost to Company</span>
          <span className="shift-kpi-value">{fmtPhp(totalCostToCompany)}</span>
          <span className="shift-kpi-sub">Gross {fmtPhp(totals.gross)} + ER {fmtPhp(totals.erShare)}</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">BIR Withholding Tax</span>
          <span className="shift-kpi-value">{fmtPhp(totals.tax)}</span>
          <span className="shift-kpi-sub">TRAIN Law + 10% EWT (Form 2307)</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">SSS · PhilHealth · Pag-IBIG</span>
          <span className="shift-kpi-value">{fmtPhp(totals.sss + totals.philHealth + totals.pagIbig)}</span>
          <span className="shift-kpi-sub">EE Statutory · R-3 / RF-1 / MCRF synced</span>
        </div>
      </div>

      {/* 3. Locked / Confirmation / ESS Release Status Banners (Apple HIG Clarity & Forgiveness) */}
      {runStatus === "Approved" && (
        <div className="shift-banner shift-banner--green" role="status">
          <div>
            <strong>Pay Run Locked &amp; Approved for {cutoffLabel}.</strong> Inline editing is frozen to protect audit integrity.
            {payslipsReleasedAt && <span> Digital payslips released to Shift ESS at {payslipsReleasedAt}.</span>}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="brix-btn brix-btn--primary brix-btn--sm"
              onClick={() => {
                const ts = new Date().toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" });
                setPayslipsReleasedAt(ts);
                onNotify?.(`Released ${visibleRows.length} digital payslips to Shift ESS.`);
              }}
            >
              {payslipsReleasedAt ? "Re-send ESS Payslips" : "Release Payslips to ESS"}
            </button>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={onToggleLockRun}>
              Reopen for Edits
            </button>
          </div>
        </div>
      )}

      {confirmLockOpen && runStatus !== "Approved" && (
        <div className="shift-banner shift-banner--blue" role="alertdialog" aria-label="Confirm Payroll Approval">
          <div>
            <strong>Confirm Pay Run Approval ({cutoffLabel}):</strong> Lock {allRows.length} employees for total net disbursement of <strong>{fmtPhp(allRows.reduce((s, r) => s + r.netPay, 0))}</strong>?
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setConfirmLockOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="brix-btn brix-btn--primary brix-btn--sm"
              onClick={() => {
                setConfirmLockOpen(false);
                onToggleLockRun();
              }}
            >
              <HugeiconsIcon icon={Tick02Icon} size={14} /> Confirm &amp; Lock
            </button>
          </div>
        </div>
      )}

      {/* 4. Main Payroll Register Card */}
      <section className="brix-card" style={{ gap: 16 }}>
        {/* Row A: Cutoff, Frequency & Primary Actions */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <select
              className="shift-select"
              value={cutoffLabel}
              onChange={(e) => onChangeCutoff(e.target.value)}
              aria-label="Payroll Cutoff Period"
            >
              <option value="Dec 01 - Dec 15, 2026">Dec 01 - Dec 15, 2026</option>
              <option value="Nov 16 - Nov 30, 2026">Nov 16 - Nov 30, 2026</option>
              <option value="Dec 16 - Dec 31, 2026">Dec 16 - Dec 31, 2026</option>
            </select>
            <div className="shift-seg" role="group" aria-label="Pay Frequency">
              {["semi-monthly", "monthly", "weekly"].map((freq) => (
                <button
                  key={freq}
                  type="button"
                  aria-pressed={payFrequency === freq}
                  className={`shift-seg-btn ${payFrequency === freq ? "is-active" : ""}`}
                  onClick={() => onChangeFrequency(freq)}
                >
                  {freq === "semi-monthly" ? "Semi-Monthly" : freq === "monthly" ? "Monthly" : "Weekly"}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {hasAdjustments && runStatus !== "Approved" && (
              <button
                type="button"
                className="brix-btn brix-btn--ghost brix-btn--sm"
                onClick={() => {
                  onResetAdjustments?.();
                  onNotify?.("Reset all manual payroll adjustments to DTR defaults.");
                }}
              >
                <HugeiconsIcon icon={RefreshIcon} size={14} /> Reset Edits
              </button>
            )}
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportBankDisbursement}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Bank Payout CSV
            </button>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportPayrollRegisterCsv}>
              <HugeiconsIcon icon={File01Icon} size={14} /> Register CSV
            </button>
            {runStatus !== "Approved" && (
              <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => setConfirmLockOpen(true)}>
                <HugeiconsIcon icon={Tick02Icon} size={14} /> Approve &amp; Lock
              </button>
            )}
          </div>
        </div>

        {/* Row B: Search, Department, Bank Rail Filter & Sort (Live Table Filtering) */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 200 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--brix-muted)", pointerEvents: "none", display: "inline-flex" }}>
              <HugeiconsIcon icon={Search01Icon} size={14} />
            </span>
            <input
              type="search"
              className="shift-input"
              aria-label="Search employees in payroll register"
              placeholder="Search employee name, ID, or cost center..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: "100%", paddingLeft: 34 }}
            />
          </div>
          <select
            className="shift-select"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by Department"
          >
            {departments.map((d) => (
              <option key={d} value={d}>{d === "ALL" ? "All Departments" : d}</option>
            ))}
          </select>
          <select
            className="shift-select"
            value={bankFilter}
            onChange={(e) => setBankFilter(e.target.value)}
            aria-label="Filter by Bank Rail"
          >
            <option value="ALL">All Bank Rails</option>
            <option value="BPI">BPI BizLink</option>
            <option value="BDO">BDO Corporate</option>
            <option value="UnionBank">UnionBank Portal</option>
            <option value="Metrobank">Metrobank Direct</option>
          </select>
          <select
            className="shift-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort Payroll Register"
          >
            <option value="netDesc">Sort: Highest Net Pay</option>
            <option value="grossDesc">Sort: Highest Gross Pay</option>
            <option value="taxDesc">Sort: Highest BIR Tax</option>
            <option value="nameAsc">Sort: Employee A-Z</option>
          </select>
          {isFiltered && (
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        {/* Flush Payroll Register Table with Reconciliation Footer */}
        {visibleRows.length === 0 ? (
          <div style={{ padding: "36px 20px", textAlign: "center", borderRadius: 18, background: "var(--brix-surface-2)" }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>No matching employees in this payroll view</div>
            <p style={{ margin: "4px 0 14px", fontSize: 13, color: "var(--brix-muted)" }}>
              Try clearing your search query, department, or bank rail filter.
            </p>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={clearFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Cost Center</th>
                  <th className="num">Basic</th>
                  <th className="num">OT (h)</th>
                  <th className="num">ND (h)</th>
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
                {visibleRows.map((r) => {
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
                          aria-label={`Overtime hours for ${r.name}`}
                          value={adj.otHours ?? r.otHours}
                          onChange={(e) => onUpdateAdjustment(r.employeeId, { otHours: clampNum(e.target.value, 0, 80) })}
                          className="shift-input shift-cell-input"
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          min={0}
                          max={80}
                          disabled={locked}
                          aria-label={`Night differential hours for ${r.name}`}
                          value={adj.nightDiffHours ?? r.nightDiffHours}
                          onChange={(e) => onUpdateAdjustment(r.employeeId, { nightDiffHours: clampNum(e.target.value, 0, 80) })}
                          className="shift-input shift-cell-input"
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          min={0}
                          max={480}
                          disabled={locked}
                          aria-label={`Late minutes for ${r.name}`}
                          value={adj.lateMins ?? r.lateMins}
                          onChange={(e) => onUpdateAdjustment(r.employeeId, { lateMins: clampNum(e.target.value, 0, 480) })}
                          className="shift-input shift-cell-input"
                        />
                      </td>
                      <td className="num">
                        <input
                          type="number"
                          step={500}
                          min={-50000}
                          max={500000}
                          disabled={locked}
                          aria-label={`Retroactive pay adjustment for ${r.name}`}
                          value={adj.retroPay ?? 0}
                          onChange={(e) => onUpdateAdjustment(r.employeeId, { retroPay: clampNum(e.target.value, -50000, 500000) })}
                          className="shift-input shift-cell-input shift-cell-input--wide"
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
              <tfoot>
                <tr className="shift-table-totals">
                  <td colSpan={2}>Totals ({visibleRows.length} employees)</td>
                  <td className="num">{fmtPhp(totals.basic)}</td>
                  <td colSpan={4} className="num" style={{ color: "var(--brix-muted)", fontSize: 11.5 }}>ER Statutory: {fmtPhp(totals.erShare)}</td>
                  <td className="num">{fmtPhp(totals.gross)}</td>
                  <td className="num">{fmtPhp(totals.sss + totals.philHealth + totals.pagIbig)}</td>
                  <td className="num">{fmtPhp(totals.tax)}</td>
                  <td className="num" style={{ color: "#296ef1" }}>{fmtPhp(totals.net)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* 5. Portaled Digital Payslip Modal (Sequential Prev/Next + Employer Share + Print/Download) */}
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
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className="shift-pill shift-pill--blue">Digital Payslip · {cutoffLabel}</span>
                  <span className="shift-pill shift-pill--muted">{activeSlipIdx + 1} / {visibleRows.length}</span>
                </div>
                <h3 style={{ margin: "8px 0 2px", fontSize: 20, fontWeight: 600 }}>{activeSlip.name}</h3>
                <div style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>
                  {activeSlip.employeeCode} · {activeSlip.department} · {activeSlip.bank} ({activeSlip.bankAccount})
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="brix-btn brix-btn--ghost brix-btn--sm"
                  disabled={activeSlipIdx <= 0}
                  onClick={() => setSelectedSlipId(visibleRows[activeSlipIdx - 1].employeeId)}
                  aria-label="Previous employee payslip"
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
                </button>
                <button
                  type="button"
                  className="brix-btn brix-btn--ghost brix-btn--sm"
                  disabled={activeSlipIdx >= visibleRows.length - 1}
                  onClick={() => setSelectedSlipId(visibleRows[activeSlipIdx + 1].employeeId)}
                  aria-label="Next employee payslip"
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
                </button>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setSelectedSlipId(null)} aria-label="Close">
                  <HugeiconsIcon icon={Cancel01Icon} size={15} />
                </button>
              </div>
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

            {/* Employer Statutory Transparency Box */}
            <div className="shift-payslip-box" style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <span style={{ fontSize: 12, color: "var(--brix-muted)" }}>Employer Statutory Share (Company Paid):</span>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                <span>SSS ER+EC: <strong>{fmtPhp(activeSlip.sssEr + activeSlip.sssEc)}</strong></span>
                <span>PhilHealth ER: <strong>{fmtPhp(activeSlip.philHealthEr)}</strong></span>
                <span>Pag-IBIG ER: <strong>{fmtPhp(activeSlip.pagIbigEr)}</strong></span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, padding: "14px 18px", borderRadius: 18, background: "rgba(41, 110, 241, 0.12)" }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>Net Take-Home Pay Credited to {activeSlip.bank}</div>
                <div style={{ fontSize: 24, fontWeight: 600, color: "#296ef1", fontVariantNumeric: "tabular-nums" }}>{fmtPhp(activeSlip.netPay)}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="brix-btn brix-btn--ghost brix-btn--sm"
                  onClick={() => { if (typeof window !== "undefined") window.print(); }}
                >
                  Print / PDF
                </button>
                <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => downloadSinglePayslip(activeSlip)}>
                  <HugeiconsIcon icon={Download01Icon} size={14} /> Download Slip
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
