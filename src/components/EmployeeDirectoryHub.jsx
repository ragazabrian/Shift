/* Shift OS · Core HRIS & Employee 201 Masterfile (Side Peek Drawer + Add Employee Modal)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, Download01Icon, File01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import CircleFlag from "./CircleFlag.jsx";
import { buildCsv, fmtPhp, triggerDownload } from "../services/phPayrollEngine.js";
import ShiftSmartTable from "./ShiftSmartTable.jsx";

export default function EmployeeDirectoryHub({
  employees,
  companies,
  onAddEmployee,
  onUpdateEmployee,
  onNotify
}) {
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [peekId, setPeekId] = useState(null);
  const [peekTab, setPeekTab] = useState("profile");
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    role: "",
    department: "Operations",
    companyId: companies[0]?.id || "shift-ph",
    branch: "BGC Taguig HQ",
    employmentType: "Regular",
    monthlyBasic: 42000,
    bank: "BPI"
  });

  const departments = useMemo(() => ["ALL", ...Array.from(new Set(employees.map((e) => e.department)))], [employees]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== "ALL" && e.department !== deptFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.branch.toLowerCase().includes(q)
      );
    });
  }, [employees, query, deptFilter]);

  const peekEmp = employees.find((e) => e.id === peekId) || null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    const code = `SHF-${1010 + employees.length}`;
    onAddEmployee({
      id: `emp-${Date.now()}`,
      code,
      name: draft.name.trim(),
      role: draft.role.trim() || "Specialist",
      department: draft.department,
      costCenter: `CC-${draft.department.slice(0, 3).toUpperCase()}`,
      companyId: draft.companyId,
      branch: draft.branch,
      country: "PH",
      employmentType: draft.employmentType,
      hireDate: "2026-12-11",
      monthlyBasic: Number(draft.monthlyBasic) || 35000,
      deMinimisMonthly: 2500,
      mp2Voluntary: 0,
      loanAmortization: 0,
      hmoDependent: 0,
      defaultOtHours: 0,
      defaultNdHours: 0,
      defaultLateMins: 0,
      tin: "510-000-111-000",
      sss: "34-9901283-0",
      philHealth: "02-099182734-1",
      pagIbig: "1210-9988-1122",
      bank: draft.bank,
      bankAccount: "3109-0011-22",
      vlBalance: 15,
      slBalance: 15,
      monthsWorkedYtd: 1,
      biometricId: `BIO-${400 + employees.length}`,
      docs201: ["Employment Contract.pdf", "Onboarding Checklist.pdf"],
      movements: [{ date: "2026-12-11", type: "Hired", detail: `Onboarded to ${draft.branch}` }]
    });
    setAddOpen(false);
    setDraft((s) => ({ ...s, name: "", role: "" }));
    onNotify?.(`Added ${draft.name.trim()} (${code}) to Employee 201 Masterfile.`);
  };

  const exportMasterfileCsv = () => {
    const headers = ["Code", "Name", "Role", "Department", "Branch", "Type", "Monthly Basic", "TIN", "SSS", "PhilHealth", "Pag-IBIG", "Bank"];
    const rows = filtered.map((e) => [e.code, e.name, e.role, e.department, e.branch, e.employmentType, e.monthlyBasic, e.tin, e.sss, e.philHealth, e.pagIbig, `${e.bank} ${e.bankAccount}`]);
    triggerDownload("Shift_Employee_201_Masterfile.csv", buildCsv(headers, rows));
    onNotify?.("Exported Employee 201 Masterfile CSV.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              className="shift-input"
              placeholder="Search employee name, ID, role, branch..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ minWidth: 240 }}
            />
            <select className="shift-select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              {departments.map((d) => <option key={d} value={d}>{d === "ALL" ? "All Departments" : d}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportMasterfileCsv}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Export 201 CSV
            </button>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => setAddOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} size={14} /> Add Employee
            </button>
          </div>
        </div>

        <ShiftSmartTable
          tableId="employee-201"
          rowKey="id"
          rows={filtered}
          exportFilename="Shift_Employee_201_Masterfile.csv"
          onNotify={onNotify}
          onCellEdit={(empId, key, val) => {
            onUpdateEmployee(empId, { [key]: val });
            onNotify?.(`Updated ${key} inline.`);
          }}
          columns={[
            {
              key: "name",
              label: "Employee",
              editable: true,
              render: (emp) => (
                <div>
                  <div style={{ fontWeight: 500 }}>{emp.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{emp.code} · {emp.biometricId}</div>
                </div>
              )
            },
            { key: "role", label: "Role", editable: true },
            { key: "department", label: "Department", editable: true },
            {
              key: "branch",
              label: "Branch",
              editable: true,
              render: (emp) => (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                  <CircleFlag code={emp.country || "PH"} size={15} /> {emp.branch}
                </span>
              )
            },
            {
              key: "employmentType",
              label: "Status",
              render: (emp) => (
                <span className={`shift-pill ${emp.employmentType === "Regular" ? "shift-pill--green" : "shift-pill--blue"}`}>
                  {emp.employmentType}
                </span>
              )
            },
            { key: "monthlyBasic", label: "Monthly Basic", align: "right", editable: true, editType: "number", render: (emp) => <span style={{ fontWeight: 500 }}>{fmtPhp(emp.monthlyBasic)}</span> },
            { key: "vlBalance", label: "VL / SL", align: "right", exportValue: (e) => `${e.vlBalance} / ${e.slBalance}`, render: (emp) => <span style={{ fontSize: 12, color: "var(--brix-muted)" }}>{emp.vlBalance}d / {emp.slBalance}d</span> },
            {
              key: "actions",
              label: "201 File",
              sortable: false,
              noExport: true,
              render: (emp) => (
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => { setPeekId(emp.id); setPeekTab("profile"); }}>
                  Open 201
                </button>
              )
            }
          ]}
        />
      </section>

      {/* Portaled Employee 201 Side Peek Drawer */}
      {peekEmp && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setPeekId(null); }}
        >
          <div className="brix-drawer">
            <div className="brix-drawer__head">
              <div>
                <span className="shift-pill shift-pill--blue">{peekEmp.code} · 201 Digital File</span>
                <h3 style={{ margin: "6px 0 0", fontSize: 18, fontWeight: 600 }}>{peekEmp.name}</h3>
                <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>{peekEmp.role} · {peekEmp.branch}</div>
              </div>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setPeekId(null)}>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
            <div className="brix-drawer__body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="shift-seg">
                {[
                  { id: "profile", label: "Profile & Pay" },
                  { id: "gov", label: "Gov IDs & Bank" },
                  { id: "docs", label: `201 Docs (${peekEmp.docs201.length})` },
                  { id: "history", label: "Movements" }
                ].map((t) => (
                  <button key={t.id} type="button" className={`shift-seg-btn ${peekTab === t.id ? "is-active" : ""}`} onClick={() => setPeekTab(t.id)}>
                    {t.label}
                  </button>
                ))}
              </div>

              {peekTab === "profile" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { key: "role", label: "Job Title", type: "text" },
                    { key: "department", label: "Department", type: "text" },
                    { key: "costCenter", label: "Cost Center", type: "text" },
                    { key: "monthlyBasic", label: "Monthly Basic Salary (PHP)", type: "number" },
                    { key: "deMinimisMonthly", label: "Monthly De Minimis (Tax-Exempt PHP)", type: "number" }
                  ].map((f) => (
                    <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label className="brix-field-label">{f.label}</label>
                      <input
                        type={f.type}
                        className="shift-input"
                        value={peekEmp[f.key] ?? ""}
                        onChange={(e) => onUpdateEmployee(peekEmp.id, { [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                      />
                    </div>
                  ))}
                </div>
              )}

              {peekTab === "gov" && (
                <div className="shift-payslip-box">
                  <div className="shift-payslip-line"><span>TIN</span><strong>{peekEmp.tin}</strong></div>
                  <div className="shift-payslip-line"><span>SSS Number</span><strong>{peekEmp.sss}</strong></div>
                  <div className="shift-payslip-line"><span>PhilHealth PIN</span><strong>{peekEmp.philHealth}</strong></div>
                  <div className="shift-payslip-line"><span>Pag-IBIG MID</span><strong>{peekEmp.pagIbig}</strong></div>
                  <div className="shift-payslip-line"><span>Payroll Bank</span><strong>{peekEmp.bank} · {peekEmp.bankAccount}</strong></div>
                  <div className="shift-payslip-line"><span>Biometric ID</span><strong>{peekEmp.biometricId}</strong></div>
                </div>
              )}

              {peekTab === "docs" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {peekEmp.docs201.map((doc, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: 14, background: "var(--brix-surface-2)" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                        <HugeiconsIcon icon={File01Icon} size={15} /> {doc}
                      </span>
                      <span className="shift-pill shift-pill--green">Verified</span>
                    </div>
                  ))}
                </div>
              )}

              {peekTab === "history" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {peekEmp.movements.map((m, idx) => (
                    <div key={idx} style={{ padding: "10px 12px", borderRadius: 14, background: "var(--brix-surface-2)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                        <strong>{m.type}</strong>
                        <span style={{ color: "var(--brix-muted)" }}>{m.date}</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--brix-muted)", marginTop: 4 }}>{m.detail}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="brix-drawer__foot">
              <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => setPeekId(null)}>
                <HugeiconsIcon icon={Tick02Icon} size={14} /> Done
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Portaled Add New Employee Modal */}
      {addOpen && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          style={{ justifyContent: "center", alignItems: "center", padding: 16 }}
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}
        >
          <form className="shift-payslip-sheet" style={{ maxWidth: 500 }} onSubmit={handleCreate}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Onboard New Employee (201 File)</h3>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setAddOpen(false)}>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input className="shift-input" placeholder="Full Name (e.g. Rafael Santos)" value={draft.name} onChange={(e) => setDraft((s) => ({ ...s, name: e.target.value }))} required />
              <input className="shift-input" placeholder="Job Title (e.g. Payroll Analyst)" value={draft.role} onChange={(e) => setDraft((s) => ({ ...s, role: e.target.value }))} required />
              <div className="shift-grid-2">
                <input className="shift-input" placeholder="Department" value={draft.department} onChange={(e) => setDraft((s) => ({ ...s, department: e.target.value }))} />
                <input className="shift-input" type="number" placeholder="Monthly Basic PHP" value={draft.monthlyBasic} onChange={(e) => setDraft((s) => ({ ...s, monthlyBasic: e.target.value }))} />
              </div>
              <div className="shift-grid-2">
                <select className="shift-select" value={draft.companyId} onChange={(e) => setDraft((s) => ({ ...s, companyId: e.target.value }))}>
                  {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select className="shift-select" value={draft.bank} onChange={(e) => setDraft((s) => ({ ...s, bank: e.target.value }))}>
                  <option value="BPI">BPI</option>
                  <option value="BDO">BDO</option>
                  <option value="UnionBank">UnionBank</option>
                  <option value="Metrobank">Metrobank</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setAddOpen(false)}>Cancel</button>
              <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm">Create Employee 201</button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
}
