/* Shift OS · Employee Self-Service (ESS) Mobile & Web Portal
 * Geo-Tagged Punch · Leave Balances · Loan Tracker · Digital Payslips · Announcements Feed
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { computeEmployeePayroll, fmtPhp, triggerDownload } from "../services/phPayrollEngine.js";

export default function EmployeeSelfServiceHub({
  employees,
  loans,
  requests,
  announcements,
  onAcknowledgeAnnouncement,
  onFileRequest,
  onClockAction,
  onNotify
}) {
  const [activeEmpId, setActiveEmpId] = useState(employees[0]?.id || "emp-001");
  const [quickType, setQuickType] = useState("Vacation Leave");
  const [quickDate, setQuickDate] = useState("2026-12-21");
  const [quickReason, setQuickReason] = useState("");

  const emp = employees.find((e) => e.id === activeEmpId) || employees[0];
  const latestSlip = useMemo(() => (emp ? computeEmployeePayroll(emp, {}, "semi-monthly") : null), [emp]);
  const myLoans = useMemo(() => loans.filter((l) => l.employeeId === emp?.id), [loans, emp]);
  const myRequests = useMemo(() => requests.filter((r) => r.employeeId === emp?.id), [requests, emp]);

  const handleQuickFile = (e) => {
    e.preventDefault();
    if (!quickReason.trim() || !emp) return;
    onFileRequest({
      id: `req-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      type: quickType,
      dateRange: quickDate,
      hoursOrDays: quickType === "Overtime" ? "2 hrs" : "1 day",
      reason: quickReason.trim(),
      status: "Pending",
      filedAt: "Just now (ESS)"
    });
    setQuickReason("");
    onNotify?.(`Filed ${quickType} via Shift ESS.`);
  };

  if (!emp || !latestSlip) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Employee Persona Switcher for ESS Preview */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <span className="shift-pill shift-pill--blue">Shift ESS · Mobile &amp; Web Self-Service</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>Viewing ESS as:</span>
          <select className="shift-select" value={activeEmpId} onChange={(e) => setActiveEmpId(e.target.value)}>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}
          </select>
        </div>
      </div>

      {/* ESS Top KPI Cards */}
      <div className="shift-kpi-strip">
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Latest Net Payslip</span>
          <span className="shift-kpi-value">{fmtPhp(latestSlip.netPay)}</span>
          <span className="shift-kpi-sub">Dec 01 - Dec 15 · {emp.bank}</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Vacation Leave Balance</span>
          <span className="shift-kpi-value">{emp.vlBalance} days</span>
          <span className="shift-kpi-sub">Convertible up to 10 days tax-exempt</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Sick Leave Balance</span>
          <span className="shift-kpi-value">{emp.slBalance} days</span>
          <span className="shift-kpi-sub">Medical cert required for 3+ consecutive days</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Active Loan Trackers</span>
          <span className="shift-kpi-value">{myLoans.length}</span>
          <span className="shift-kpi-sub">
            {myLoans.length > 0 ? `${fmtPhp(myLoans.reduce((s, l) => s + l.remaining, 0))} remaining` : "Zero active loans"}
          </span>
        </div>
      </div>

      <div className="shift-grid-2">
        {/* Quick ESS Filing & Mobile Time-In */}
        <section className="brix-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Quick Online Filing &amp; Geo-Punch</h3>
            <button
              type="button"
              className="brix-btn brix-btn--primary brix-btn--sm"
              onClick={() => {
                onClockAction({ action: "Time In", time: new Date().toLocaleTimeString("en-PH", { hour12: false, hour: "2-digit", minute: "2-digit" }), geo: `${emp.branch} Mobile Geo-Tag` });
                onNotify?.(`Recorded mobile geo-tagged punch for ${emp.name}.`);
              }}
            >
              Mobile Geo Time-In
            </button>
          </div>
          <form onSubmit={handleQuickFile} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="shift-grid-2">
              <select className="shift-select" value={quickType} onChange={(e) => setQuickType(e.target.value)}>
                <option value="Vacation Leave">Vacation Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Overtime">Overtime</option>
                <option value="Official Business">Official Business</option>
                <option value="Time Correction">Time Correction</option>
                <option value="Change Shift">Change Shift</option>
              </select>
              <input type="date" className="shift-input" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} />
            </div>
            <input
              type="text"
              className="shift-input"
              placeholder="Enter request details for manager approval..."
              value={quickReason}
              onChange={(e) => setQuickReason(e.target.value)}
              required
            />
            <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm" style={{ width: "fit-content" }}>
              Submit ESS Request
            </button>
          </form>

          <div style={{ borderTop: "1px solid var(--brix-border)", paddingTop: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>My Recent Requests ({myRequests.length})</div>
            {myRequests.length === 0 ? (
              <div style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>No pending requests filed yet.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {myRequests.map((r) => (
                  <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 12, background: "var(--brix-surface-2)" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{r.type} · {r.dateRange}</div>
                      <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{r.reason}</div>
                    </div>
                    <span className={`shift-pill ${r.status === "Approved" ? "shift-pill--green" : r.status === "Rejected" ? "shift-pill--red" : "shift-pill--amber"}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Company Announcements & Digital Payslip */}
        <section className="brix-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Company Announcements &amp; Payslips</h3>
            <button
              type="button"
              className="brix-btn brix-btn--ghost brix-btn--sm"
              onClick={() => {
                triggerDownload(`Shift_ESS_Payslip_${emp.code}.txt`, `SHIFT ESS PAYSLIP\n${emp.name} (${emp.code})\nGross: ${fmtPhp(latestSlip.grossPay)}\nDeductions: ${fmtPhp(latestSlip.totalDeductions)}\nNet Pay: ${fmtPhp(latestSlip.netPay)}`, "text/plain");
                onNotify?.(`Downloaded latest ESS payslip for ${emp.name}.`);
              }}
            >
              <HugeiconsIcon icon={Download01Icon} size={14} /> Download Payslip
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {announcements.map((a) => (
              <article key={a.id} style={{ padding: "12px 14px", borderRadius: 18, background: "var(--brix-surface-2)", display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="shift-pill shift-pill--blue">{a.category}</span>
                  <span style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{a.date}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{a.title}</div>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--brix-muted)", lineHeight: 1.5 }}>{a.body}</p>
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                  <button
                    type="button"
                    className={`brix-btn brix-btn--sm ${a.acknowledged ? "brix-btn--ghost" : "brix-btn--primary"}`}
                    onClick={() => onAcknowledgeAnnouncement(a.id)}
                  >
                    <HugeiconsIcon icon={Tick02Icon} size={13} /> {a.acknowledged ? "Acknowledged" : "Acknowledge"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
