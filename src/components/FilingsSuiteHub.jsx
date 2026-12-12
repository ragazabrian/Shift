/* Shift OS · Complete Filing Suite (All Filings · Leave · Undertime · 201 Update · Time Log)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

const TABS = [
  { id: "all", label: "All Filings" },
  { id: "leave", label: "Leave" },
  { id: "undertime", label: "Undertime" },
  { id: "update201", label: "201 Update" },
  { id: "timelog", label: "Time Log" }
];

export default function FilingsSuiteHub({
  initialTab = "all",
  employees,
  requests,
  onFileRequest,
  onActRequest,
  onNotify
}) {
  const [tab, setTab] = useState(initialTab);
  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    employeeId: employees[0]?.id || "emp-001",
    type: "Vacation Leave",
    dateRange: "2026-12-18",
    hoursOrDays: "1 day",
    fieldFrom: "BGC Taguig Address",
    fieldTo: "Makati City Address",
    reason: ""
  });

  const tabMatches = (r, t) => {
    const lt = (r.type || "").toLowerCase();
    if (t === "all") return true;
    if (t === "leave") return lt.includes("leave");
    if (t === "undertime") return lt.includes("undertime");
    if (t === "update201") return lt.includes("201");
    if (t === "timelog") return lt.includes("time") || lt.includes("log") || lt.includes("overtime");
    return true;
  };

  const tabItems = useMemo(() => requests.filter((r) => tabMatches(r, tab)), [requests, tab]);
  const counts = useMemo(() => ({
    All: tabItems.length,
    Pending: tabItems.filter((r) => r.status === "Pending").length,
    Approved: tabItems.filter((r) => r.status === "Approved").length,
    Disapproved: tabItems.filter((r) => r.status === "Rejected" || r.status === "Disapproved").length
  }), [tabItems]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tabItems.filter((r) => {
      if (statusFilter === "Pending" && r.status !== "Pending") return false;
      if (statusFilter === "Approved" && r.status !== "Approved") return false;
      if (statusFilter === "Disapproved" && r.status !== "Rejected" && r.status !== "Disapproved") return false;
      if (!q) return true;
      return r.employeeName.toLowerCase().includes(q) || r.type.toLowerCase().includes(q) || (r.reason || "").toLowerCase().includes(q);
    });
  }, [tabItems, statusFilter, query]);

  const openModalForTab = () => {
    const defaultType =
      tab === "leave" ? "Vacation Leave" :
      tab === "undertime" ? "Undertime" :
      tab === "update201" ? "201 Update" :
      tab === "timelog" ? "Time Log Correction" : "Vacation Leave";
    setDraft((s) => ({ ...s, type: defaultType }));
    setModalOpen(true);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!draft.reason.trim()) return;
    const emp = employees.find((x) => x.id === draft.employeeId);
    onFileRequest({
      id: `req-${Date.now()}`,
      employeeId: draft.employeeId,
      employeeName: emp?.name || "Employee",
      type: draft.type,
      dateRange: draft.dateRange,
      hoursOrDays: draft.hoursOrDays,
      reason: draft.type === "201 Update" ? `${draft.fieldFrom} -> ${draft.fieldTo} (${draft.reason.trim()})` : draft.reason.trim(),
      status: "Pending",
      filedAt: "Just now"
    });
    setDraft((s) => ({ ...s, reason: "" }));
    setModalOpen(false);
    onNotify?.(`Submitted ${draft.type} filing.`);
  };

  const ctaLabel =
    tab === "leave" ? "+ File Leave" :
    tab === "undertime" ? "+ File Undertime" :
    tab === "update201" ? "+ File 201 Update" :
    tab === "timelog" ? "+ File Time Log" : "+ File something";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div className="shift-seg" role="tablist" aria-label="Filing Categories">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`shift-seg-btn ${tab === t.id ? "is-active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={openModalForTab}>
          <HugeiconsIcon icon={Add01Icon} size={14} /> {ctaLabel.replace("+ ", "")}
        </button>
      </div>

      <section className="brix-card" style={{ gap: 14 }}>
        {/* Status Count Pills + Search */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["All", "Pending", "Approved", "Disapproved"].map((st) => (
              <button
                key={st}
                type="button"
                className={`brix-btn brix-btn--sm ${statusFilter === st ? "brix-btn--primary" : "brix-btn--ghost"}`}
                onClick={() => setStatusFilter(st)}
              >
                {st} ({counts[st]})
              </button>
            ))}
          </div>
          <input
            type="search"
            className="shift-input"
            placeholder="Search filings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ minWidth: 220 }}
          />
        </div>

        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Employee</th>
                <th>{tab === "leave" ? "Leave Type" : tab === "update201" ? "201 Field Change" : tab === "timelog" ? "Time Log Type" : "Type"}</th>
                <th>Scope / Hours</th>
                <th>Details / Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{r.dateRange}</td>
                  <td style={{ fontWeight: 500 }}>{r.employeeName}</td>
                  <td><span className="shift-pill shift-pill--blue">{r.type}</span></td>
                  <td style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>{r.hoursOrDays}</td>
                  <td style={{ fontSize: 12.5, color: "var(--brix-muted)", maxWidth: 280 }}>{r.reason}</td>
                  <td>
                    <span className={`shift-pill ${r.status === "Approved" ? "shift-pill--green" : r.status === "Pending" ? "shift-pill--amber" : "shift-pill--red"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" disabled={r.status === "Approved"} onClick={() => onActRequest(r.id, "Approved")}>
                        <HugeiconsIcon icon={Tick02Icon} size={13} />
                      </button>
                      <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" disabled={r.status === "Rejected"} onClick={() => onActRequest(r.id, "Rejected")}>
                        <HugeiconsIcon icon={Cancel01Icon} size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "32px 16px", color: "var(--brix-muted)" }}>
                    <div style={{ fontWeight: 600, color: "var(--brix-ink)", marginBottom: 4 }}>No filings found</div>
                    <div>Nothing was filed for these dates and filters.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Portaled File Request Modal */}
      {modalOpen && typeof document !== "undefined" && createPortal(
        <div className="brix-drawer-backdrop" style={{ justifyContent: "center", alignItems: "center", padding: 16 }} role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <form className="shift-payslip-sheet" style={{ maxWidth: 500 }} onSubmit={handleCreate}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>New Filing Request</h3>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setModalOpen(false)}>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <select className="shift-select" value={draft.employeeId} onChange={(e) => setDraft((s) => ({ ...s, employeeId: e.target.value }))}>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select className="shift-select" value={draft.type} onChange={(e) => setDraft((s) => ({ ...s, type: e.target.value }))}>
                <option value="Vacation Leave">Vacation Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Undertime">Undertime</option>
                <option value="Overtime">Overtime</option>
                <option value="Official Business">Official Business</option>
                <option value="201 Update">201 Update</option>
                <option value="Time Log Correction">Time Log Correction</option>
                <option value="Change Shift">Change Shift</option>
              </select>
              <div className="shift-grid-2">
                <input className="shift-input" type="date" value={draft.dateRange} onChange={(e) => setDraft((s) => ({ ...s, dateRange: e.target.value }))} />
                <input className="shift-input" placeholder="e.g. 1 day / 2 hrs" value={draft.hoursOrDays} onChange={(e) => setDraft((s) => ({ ...s, hoursOrDays: e.target.value }))} />
              </div>
              {draft.type === "201 Update" && (
                <div className="shift-grid-2">
                  <input className="shift-input" placeholder="From value" value={draft.fieldFrom} onChange={(e) => setDraft((s) => ({ ...s, fieldFrom: e.target.value }))} />
                  <input className="shift-input" placeholder="To value" value={draft.fieldTo} onChange={(e) => setDraft((s) => ({ ...s, fieldTo: e.target.value }))} />
                </div>
              )}
              <input className="shift-input" placeholder="Reason or notes for approver..." value={draft.reason} onChange={(e) => setDraft((s) => ({ ...s, reason: e.target.value }))} required />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm">Submit Filing</button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
}
