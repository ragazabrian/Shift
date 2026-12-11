/* Shift OS · Philippine Statutory Compliance & Government Remittance Reports
 * BIR 1601-C · BIR 2316 · BIR Alphalist · BIR 2307 · SSS R-3 · PhilHealth RF-1 · Pag-IBIG MCRF
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Download01Icon, File01Icon } from "@hugeicons/core-free-icons";
import {
  buildCsv,
  computeEmployeePayroll,
  computePagIbig,
  computePhilHealth,
  computeSSS,
  fmtPhp,
  triggerDownload
} from "../services/phPayrollEngine.js";

export default function StatutoryComplianceHub({ employees, activeCompany, onNotify }) {
  const [preview2316EmpId, setPreview2316EmpId] = useState(null);

  const monthlyRollup = useMemo(() => {
    return employees.map((emp) => {
      const monthly = computeEmployeePayroll(emp, {}, "monthly");
      const sss = computeSSS(emp.monthlyBasic);
      const ph = computePhilHealth(emp.monthlyBasic);
      const hdmf = computePagIbig(emp.monthlyBasic, emp.mp2Voluntary || 0);
      return { emp, monthly, sss, ph, hdmf };
    });
  }, [employees]);

  const sums = useMemo(() => {
    return monthlyRollup.reduce(
      (acc, r) => ({
        bir1601c: acc.bir1601c + (r.emp.employmentType === "Consultant" ? 0 : r.monthly.withholdingTax),
        bir2307: acc.bir2307 + (r.emp.employmentType === "Consultant" ? r.monthly.withholdingTax : 0),
        sssTotal: acc.sssTotal + r.sss.total,
        phTotal: acc.phTotal + r.ph.total,
        hdmfTotal: acc.hdmfTotal + r.hdmf.total
      }),
      { bir1601c: 0, bir2307: 0, sssTotal: 0, phTotal: 0, hdmfTotal: 0 }
    );
  }, [monthlyRollup]);

  const previewRow = monthlyRollup.find((r) => r.emp.id === preview2316EmpId) || null;

  const exportReport = (kind) => {
    if (kind === "1601C") {
      const csv = buildCsv(
        ["TIN", "Employee", "Monthly Gross", "Non-Taxable De Minimis", "Statutory EE", "Taxable Comp", "BIR 1601-C Tax Withheld"],
        monthlyRollup
          .filter((r) => r.emp.employmentType !== "Consultant")
          .map((r) => [r.emp.tin, r.emp.name, r.monthly.grossPay, r.monthly.nonTaxableEarnings, r.monthly.mandatoryStatutoryEe, r.monthly.taxableIncome, r.monthly.withholdingTax])
      );
      triggerDownload("Shift_BIR_1601C_Dec2026.csv", csv);
    } else if (kind === "ALPHALIST") {
      const csv = buildCsv(
        ["TIN", "Employee", "Annualized Gross", "Annual Statutory EE", "13th Month Exempt", "Annual Taxable", "Annual Tax Withheld"],
        monthlyRollup.map((r) => [
          r.emp.tin, r.emp.name, (r.monthly.grossPay * 12).toFixed(2),
          (r.monthly.mandatoryStatutoryEe * 12).toFixed(2),
          Math.min(90000, r.emp.monthlyBasic).toFixed(2),
          (r.monthly.taxableIncome * 12).toFixed(2),
          (r.monthly.withholdingTax * 12).toFixed(2)
        ])
      );
      triggerDownload("Shift_BIR_Alphalist_2026.csv", csv);
    } else if (kind === "2307") {
      const csv = buildCsv(
        ["TIN", "Payee", "ATC", "Income Payment", "EWT Rate", "BIR 2307 Tax Withheld"],
        monthlyRollup
          .filter((r) => r.emp.employmentType === "Consultant")
          .map((r) => [r.emp.tin, r.emp.name, "WI010", r.monthly.grossTaxableEarnings, "10%", r.monthly.withholdingTax])
      );
      triggerDownload("Shift_BIR_Form_2307_Dec2026.csv", csv);
    } else if (kind === "SSS_R3") {
      const csv = buildCsv(
        ["SSS Number", "Employee", "MSC", "SS EE", "SS ER", "EC", "Total SSS Remittance"],
        monthlyRollup.map((r) => [r.emp.sss, r.emp.name, r.sss.msc, r.sss.ee, r.sss.er, r.sss.ec, r.sss.total])
      );
      triggerDownload("Shift_SSS_R3_Dec2026.csv", csv);
    } else if (kind === "PH_RF1") {
      const csv = buildCsv(
        ["PhilHealth PIN", "Employee", "Salary Basis", "EE Share", "ER Share", "Total PhilHealth"],
        monthlyRollup.map((r) => [r.emp.philHealth, r.emp.name, r.ph.basis, r.ph.ee, r.ph.er, r.ph.total])
      );
      triggerDownload("Shift_PhilHealth_RF1_Dec2026.csv", csv);
    } else if (kind === "HDMF_MCRF") {
      const csv = buildCsv(
        ["Pag-IBIG MID", "Employee", "MFS Basis", "Mandatory EE", "MP2 EE", "ER Share", "Total Pag-IBIG"],
        monthlyRollup.map((r) => [r.emp.pagIbig, r.emp.name, r.hdmf.basis, r.hdmf.mandatoryEe, r.hdmf.mp2, r.hdmf.er, r.hdmf.total])
      );
      triggerDownload("Shift_PagIBIG_MCRF_Dec2026.csv", csv);
    }
    onNotify?.(`Exported ${kind} statutory compliance file.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-kpi-strip">
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">BIR Form 1601-C (Monthly)</span>
          <span className="shift-kpi-value">{fmtPhp(sums.bir1601c)}</span>
          <span className="shift-kpi-sub">Due 10th of following month · {activeCompany?.rdo || "All RDOs"}</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">SSS R-3 Remittance</span>
          <span className="shift-kpi-value">{fmtPhp(sums.sssTotal)}</span>
          <span className="shift-kpi-sub">15% Total (10% ER + 5% EE + EC)</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">PhilHealth RF-1</span>
          <span className="shift-kpi-value">{fmtPhp(sums.phTotal)}</span>
          <span className="shift-kpi-sub">5% Premium Rate · ₱100k Ceiling</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Pag-IBIG MCRF + MP2</span>
          <span className="shift-kpi-value">{fmtPhp(sums.hdmfTotal)}</span>
          <span className="shift-kpi-sub">₱10,000 MFS + Voluntary MP2</span>
        </div>
      </div>

      {/* Government Filing Cards */}
      <div className="shift-grid-3">
        {[
          { code: "1601C", title: "BIR Form 1601-C", desc: "Monthly Remittance Return of Income Taxes Withheld on Compensation", total: fmtPhp(sums.bir1601c) },
          { code: "ALPHALIST", title: "BIR Alphalist (Schedule 1)", desc: "Annualized Compensation & Withholding Tax Datamart for eBIRForms", total: `${employees.length} records` },
          { code: "2307", title: "BIR Form 2307 (EWT)", desc: "Certificate of Creditable Tax Withheld at Source for Consultants", total: fmtPhp(sums.bir2307) },
          { code: "SSS_R3", title: "SSS R-3 & PRN Schedule", desc: "Regular Social Security, WISP, and Employees' Compensation Contribution List", total: fmtPhp(sums.sssTotal) },
          { code: "PH_RF1", title: "PhilHealth RF-1", desc: "Employer's Remittance Report formatted for EPRS upload", total: fmtPhp(sums.phTotal) },
          { code: "HDMF_MCRF", title: "Pag-IBIG MCRF", desc: "Membership Contribution Remittance Form including MP2 Savings", total: fmtPhp(sums.hdmfTotal) }
        ].map((rep) => (
          <article key={rep.code} className="brix-card" style={{ gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="shift-pill shift-pill--blue">{rep.code}</span>
              <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{rep.total}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>{rep.title}</h3>
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--brix-muted)", lineHeight: 1.45 }}>{rep.desc}</p>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" style={{ marginTop: "auto", width: "fit-content" }} onClick={() => exportReport(rep.code)}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Export CSV
            </button>
          </article>
        ))}
      </div>

      {/* Per-Employee Statutory & BIR 2316 Table */}
      <section className="brix-card" style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Employee Statutory &amp; BIR Form 2316 Ledger</h3>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--brix-muted)" }}>Monthly employer + employee statutory breakdown and instant Form 2316 certificate preview.</p>
          </div>
        </div>
        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr>
                <th>Employee &amp; TIN</th>
                <th className="num">SSS (EE+ER+EC)</th>
                <th className="num">PhilHealth (EE+ER)</th>
                <th className="num">Pag-IBIG (EE+ER)</th>
                <th className="num">Monthly WTax</th>
                <th>BIR Form 2316</th>
              </tr>
            </thead>
            <tbody>
              {monthlyRollup.map(({ emp, monthly, sss, ph, hdmf }) => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{emp.name}</div>
                    <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>TIN {emp.tin} · {emp.employmentType}</div>
                  </td>
                  <td className="num">{fmtPhp(sss.total)}</td>
                  <td className="num">{fmtPhp(ph.total)}</td>
                  <td className="num">{fmtPhp(hdmf.total)}</td>
                  <td className="num" style={{ fontWeight: 600 }}>{fmtPhp(monthly.withholdingTax)}</td>
                  <td>
                    <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setPreview2316EmpId(emp.id)}>
                      <HugeiconsIcon icon={File01Icon} size={13} /> Preview 2316
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {previewRow && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          style={{ justifyContent: "center", alignItems: "center", padding: 16 }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setPreview2316EmpId(null); }}
        >
          <div className="shift-payslip-sheet">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span className="shift-pill shift-pill--green">BIR Form No. 2316 · Taxable Year 2026</span>
                <h3 style={{ margin: "8px 0 2px", fontSize: 19, fontWeight: 600 }}>{previewRow.emp.name}</h3>
                <div style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>TIN {previewRow.emp.tin} · Employer: {activeCompany?.name || "Shift Technologies PH Corp."}</div>
              </div>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setPreview2316EmpId(null)}>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
            <div className="shift-payslip-box">
              <div className="shift-payslip-line"><span>Gross Compensation Income (Annualized)</span><span className="num">{fmtPhp(previewRow.monthly.grossPay * 12)}</span></div>
              <div className="shift-payslip-line"><span>Less: Non-Taxable De Minimis &amp; Statutory EE</span><span className="num">{fmtPhp((previewRow.monthly.nonTaxableEarnings + previewRow.monthly.mandatoryStatutoryEe) * 12)}</span></div>
              <div className="shift-payslip-line"><span>Taxable Compensation Income</span><span className="num">{fmtPhp(previewRow.monthly.taxableIncome * 12)}</span></div>
              <div className="shift-payslip-line" style={{ fontWeight: 600, borderTop: "1px solid var(--brix-border)", paddingTop: 8 }}>
                <span>Total Taxes Withheld (Jan - Dec 2026)</span><span className="num" style={{ color: "#296ef1" }}>{fmtPhp(previewRow.monthly.withholdingTax * 12)}</span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="brix-btn brix-btn--primary brix-btn--sm"
                onClick={() => {
                  triggerDownload(`BIR_2316_${previewRow.emp.code}_2026.txt`, `BIR FORM 2316 (2026)\nEmployee: ${previewRow.emp.name}\nTIN: ${previewRow.emp.tin}\nAnnualized Gross: ${fmtPhp(previewRow.monthly.grossPay * 12)}\nTaxable Income: ${fmtPhp(previewRow.monthly.taxableIncome * 12)}\nTax Withheld: ${fmtPhp(previewRow.monthly.withholdingTax * 12)}`, "text/plain");
                  onNotify?.(`Downloaded BIR Form 2316 for ${previewRow.emp.name}.`);
                }}
              >
                <HugeiconsIcon icon={Download01Icon} size={14} /> Download Form 2316
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
