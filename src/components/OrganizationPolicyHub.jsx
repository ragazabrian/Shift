/* Shift OS · Multi-Company Entities, Cost Centers & Configurable Payroll Policies
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React from "react";
import CircleFlag from "./CircleFlag.jsx";
import { fmtPhp } from "../services/phPayrollEngine.js";

export default function OrganizationPolicyHub({
  companies,
  employees,
  activeCompanyId,
  onSelectCompany,
  policy,
  onUpdatePolicy
}) {
  const costCenters = Array.from(new Set(employees.map((e) => e.costCenter))).map((cc) => {
    const members = employees.filter((e) => e.costCenter === cc);
    const monthlyPayroll = members.reduce((s, m) => s + (Number(m.monthlyBasic) || 0), 0);
    return { cc, count: members.length, monthlyPayroll };
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Multi-Company Cards */}
      <div className="shift-grid-3">
        {companies.map((c) => {
          const count = employees.filter((e) => e.companyId === c.id).length;
          const active = activeCompanyId === c.id;
          return (
            <article key={c.id} className="brix-card" style={{ gap: 10, outline: active ? "2px solid #296ef1" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--brix-muted)" }}>
                  <CircleFlag code={c.country} size={16} /> {c.rdo}
                </span>
                <span className="shift-pill shift-pill--blue">{count} staff</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>{c.name}</h3>
              <div style={{ fontSize: 12, color: "var(--brix-muted)", display: "flex", flexDirection: "column", gap: 3 }}>
                <span>TIN: {c.tin}</span>
                <span>SSS: {c.sssId} · PhilHealth: {c.philHealthId}</span>
                <span>Bank Rail: {c.bankPartner}</span>
              </div>
              <button
                type="button"
                className={`brix-btn brix-btn--sm ${active ? "brix-btn--primary" : "brix-btn--ghost"}`}
                style={{ marginTop: "auto", width: "fit-content" }}
                onClick={() => onSelectCompany(active ? "ALL" : c.id)}
              >
                {active ? "Filtering Active (Show All)" : "Filter Workspace to Entity"}
              </button>
            </article>
          );
        })}
      </div>

      <div className="shift-grid-2">
        {/* Cost Center Allocation Table */}
        <section className="brix-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Department &amp; Cost Center Allocation</h3>
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr>
                  <th>Cost Center</th>
                  <th className="num">Headcount</th>
                  <th className="num">Monthly Base Allocation</th>
                </tr>
              </thead>
              <tbody>
                {costCenters.map((row) => (
                  <tr key={row.cc}>
                    <td style={{ fontWeight: 500 }}>{row.cc}</td>
                    <td className="num">{row.count}</td>
                    <td className="num" style={{ fontWeight: 600 }}>{fmtPhp(row.monthlyPayroll)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Configurable Payroll Policy Engine */}
        <section className="brix-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Configurable Company Payroll &amp; Timekeeping Rules</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Late Grace Period (Minutes)</div>
                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>Waives tardiness within threshold before deducting</div>
              </div>
              <input
                type="number"
                className="shift-input"
                style={{ width: 84, textAlign: "right" }}
                value={policy.graceMins}
                onChange={(e) => onUpdatePolicy({ graceMins: Number(e.target.value) })}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>DOLE Annual Work Days Factor</div>
                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>261 days (5-day week) or 313 days (6-day week)</div>
              </div>
              <select
                className="shift-select"
                value={policy.workDaysFactor}
                onChange={(e) => onUpdatePolicy({ workDaysFactor: Number(e.target.value) })}
              >
                <option value={261}>261 Days (Mon-Fri)</option>
                <option value={313}>313 Days (Mon-Sat)</option>
                <option value={365}>365 Days (All Days)</option>
              </select>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Default Monthly Rice Subsidy (De Minimis)</div>
                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>BIR tax-exempt ceiling is ₱2,000/month</div>
              </div>
              <input
                type="number"
                className="shift-input"
                style={{ width: 110, textAlign: "right" }}
                value={policy.riceSubsidy}
                onChange={(e) => onUpdatePolicy({ riceSubsidy: Number(e.target.value) })}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
