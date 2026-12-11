/* Shift OS · Leave Management, Overtime, Official Business & Shift Swap Approvals
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

const REQUEST_TYPES = [
  "Vacation Leave",
  "Sick Leave",
  "Maternity / Paternity Leave",
  "Solo Parent Leave",
  "Overtime",
  "Official Business",
  "Time Correction",
  "Change Shift"
];

export default function ApprovalsAndLeavesHub({
  employees,
  requests,
  onActRequest,
  onFileRequest,
  onNotify
}) {
  const [filterStatus, setFilterStatus] = useState("All");
  const [form, setForm] = useState({
    employeeId: employees[0]?.id || "emp-001",
    type: "Vacation Leave",
    dateRange: "2026-12-18",
    hoursOrDays: "1 day",
    reason: ""
  });

  const filtered = filterStatus === "All" ? requests : requests.filter((r) => r.status === filterStatus);
  const pendingCount = requests.filter((r) => r.status === "Pending").length;
  const approvedCount = requests.filter((r) => r.status === "Approved").length;

  const submitForm = (e) => {
    e.preventDefault();
    if (!form.reason.trim()) return;
    const emp = employees.find((x) => x.id === form.employeeId);
    onFileRequest({
      id: `req-${Date.now()}`,
      employeeId: form.employeeId,
      employeeName: emp?.name || "Employee",
      type: form.type,
      dateRange: form.dateRange,
      hoursOrDays: form.hoursOrDays,
      reason: form.reason.trim(),
      status: "Pending",
      filedAt: "Just now"
    });
    setForm((s) => ({ ...s, reason: "" }));
    onNotify?.(`Filed ${form.type} request for ${emp?.name}.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-kpi-strip">
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Pending Manager Approvals</span>
          <span className="shift-kpi-value">{pendingCount}</span>
          <span className="shift-kpi-sub">Leave, OT, OB, Time Correction &amp; Shift Swaps</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Approved This Cutoff</span>
          <span className="shift-kpi-value">{approvedCount}</span>
          <span className="shift-kpi-sub">Auto-synced to DTR &amp; Payroll Engine</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Statutory Leave Policies</span>
          <span className="shift-kpi-value">RA 11210 · 8187</span>
          <span className="shift-kpi-sub">Maternity (105d), Paternity (7d), Solo Parent (7d)</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Avg Approval SLA</span>
          <span className="shift-kpi-value">2.4 hrs</span>
          <span className="shift-kpi-sub">Multi-level routing with instant ESS alerts</span>
        </div>
      </div>

      {/* File New Request Bar */}
      <section className="brix-card" style={{ gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>File Leave, Overtime, Official Business or Schedule Request</h3>
        <form onSubmit={submitForm} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <select className="shift-select" value={form.employeeId} onChange={(e) => setForm((s) => ({ ...s, employeeId: e.target.value }))}>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select className="shift-select" value={form.type} onChange={(e) => setForm((s) => ({ ...s, type: e.target.value }))}>
            {REQUEST_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input type="text" className="shift-input" value={form.dateRange} onChange={(e) => setForm((s) => ({ ...s, dateRange: e.target.value }))} placeholder="Date / Range" style={{ width: 140 }} />
          <input type="text" className="shift-input" value={form.hoursOrDays} onChange={(e) => setForm((s) => ({ ...s, hoursOrDays: e.target.value }))} placeholder="e.g. 2 days / 3 hrs" style={{ width: 120 }} />
          <input type="text" className="shift-input" value={form.reason} onChange={(e) => setForm((s) => ({ ...s, reason: e.target.value }))} placeholder="Reason or justification..." style={{ flex: "1 1 200px" }} required />
          <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm">
            <HugeiconsIcon icon={Add01Icon} size={14} /> Submit Filing
          </button>
        </form>
      </section>

      {/* Approval Queue Table */}
      <section className="brix-card" style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Centralized Approval Queue</h3>
          <div className="shift-seg">
            {["All", "Pending", "Approved", "Rejected"].map((st) => (
              <button key={st} type="button" className={`shift-seg-btn ${filterStatus === st ? "is-active" : ""}`} onClick={() => setFilterStatus(st)}>
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Request Type</th>
                <th>Date / Scope</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((req) => (
                <tr key={req.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{req.employeeName}</div>
                    <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{req.filedAt}</div>
                  </td>
                  <td><span className="shift-pill shift-pill--blue">{req.type}</span></td>
                  <td>
                    <div style={{ fontSize: 12.5 }}>{req.dateRange}</div>
                    <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{req.hoursOrDays}</div>
                  </td>
                  <td style={{ maxWidth: 280, fontSize: 12.5, color: "var(--brix-muted)" }}>{req.reason}</td>
                  <td>
                    <span className={`shift-pill ${req.status === "Approved" ? "shift-pill--green" : req.status === "Rejected" ? "shift-pill--red" : "shift-pill--amber"}`}>
                      {req.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="brix-btn brix-btn--primary brix-btn--sm"
                        disabled={req.status === "Approved"}
                        onClick={() => onActRequest(req.id, "Approved")}
                      >
                        <HugeiconsIcon icon={Tick02Icon} size={13} /> Approve
                      </button>
                      <button
                        type="button"
                        className="brix-btn brix-btn--ghost brix-btn--sm"
                        disabled={req.status === "Rejected"}
                        onClick={() => onActRequest(req.id, "Rejected")}
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={13} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
