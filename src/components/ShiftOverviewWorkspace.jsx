/* Shift OS · Pure HR, Payroll & ESS Dashboard
 * Bundy Clock (Time In/Out + Logs/Missing Logs) · Interactive Monthly Calendar (Holiday/Leave/OB/OT)
 * Announcements · Pending Timelog · Executive Payroll-by-Period & Waiting-for-You Summary · Shift AI
 * Built on the Apple + BetterGov + Brix Design System (Borderless 26px Cards · Sovereign Blue #296ef1 · Inter)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  Clock01Icon,
  File01Icon,
  Mic01Icon,
  PauseIcon,
  RefreshIcon,
  Tick02Icon
} from "@hugeicons/core-free-icons";
import { useRealTimeClock } from "../hooks/useRealTimeClock.js";
import { computeEmployeePayroll, computeThirteenthMonth, fmtPhp } from "../services/phPayrollEngine.js";

const PH_CALENDAR_EVENTS = {
  "2026-12-08": [{ kind: "Holiday", title: "Feast of the Immaculate Conception (Special Non-Working)" }],
  "2026-12-11": [{ kind: "OT", title: "Year-End BIR 2316 Reconciliation OT (2.5 hrs)" }],
  "2026-12-12": [{ kind: "OB", title: "Davao Sasa Terminal Client Site Inspection" }],
  "2026-12-15": [{ kind: "Holiday", title: "Semi-Monthly Payroll & 13th-Month Pay Release" }],
  "2026-12-22": [{ kind: "Leave", title: "Miguel Antonio Reyes · Vacation Leave" }],
  "2026-12-23": [{ kind: "Leave", title: "Miguel Antonio Reyes · Vacation Leave" }],
  "2026-12-24": [{ kind: "Holiday", title: "Christmas Eve (Special Non-Working Holiday)" }],
  "2026-12-25": [{ kind: "Holiday", title: "Christmas Day (Regular Holiday · 200%)" }],
  "2026-12-30": [{ kind: "Holiday", title: "Rizal Day (Regular Holiday · 200%)" }],
  "2026-12-31": [{ kind: "Holiday", title: "Last Day of the Year (Special Non-Working)" }]
};

const PERIOD_BARS = [
  { label: "Sep 15", amount: 248000, pct: 64 },
  { label: "Sep 30", amount: 254000, pct: 68 },
  { label: "Oct 15", amount: 261000, pct: 72 },
  { label: "Oct 30", amount: 269000, pct: 78 },
  { label: "Nov 15", amount: 264000, pct: 75 },
  { label: "Nov 30", amount: 271500, pct: 84 },
  { label: "Dec 15", amount: 275525, pct: 96, current: true }
];

const WEEKDAY_HEADERS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function buildMonthGrid(year, monthIdx) {
  const firstDay = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIdx, 0).getDate();
  const cells = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, inMonth: false, iso: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(monthIdx + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    cells.push({ day: d, inMonth: true, iso: `${year}-${mm}-${dd}` });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length - (firstDay + daysInMonth) + 1, inMonth: false, iso: null });
  }
  return cells;
}

export default function ShiftOverviewWorkspace({
  employees,
  requests,
  dtrLogs,
  announcements,
  overviewStats,
  cutoffLabel,
  clockedIn,
  onClockPunch,
  onVerifyDtr,
  onAcknowledgeAnnouncement,
  onNavigate,
  onActRequest,
  onNotify
}) {
  const clock = useRealTimeClock();
  const [bundyTab, setBundyTab] = useState("logs");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December 2026
  const [selectedIso, setSelectedIso] = useState("2026-12-13");
  const [calFilters, setCalFilters] = useState({ Holiday: true, Leave: true, OB: true, OT: true });
  const [chatInput, setChatInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [expandedThoughts, setExpandedThoughts] = useState({});
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);
  const [voicePaused, setVoicePaused] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "m-init",
      role: "assistant",
      provenance: "grounded",
      thoughtMs: 360,
      thoughtSteps: [
        "Loaded live payroll register for all Philippine entities.",
        "Checked pending filings, missing time logs, and Dec 15 cutoff schedule."
      ],
      text: `Shift AI is ready. You have ${employees.length} active employees, next payout on Dec 15 (${fmtPhp(overviewStats.netPayroll)}), and ${overviewStats.pendingReqs.length} pending filings.`
    }
  ]);

  const monthCells = useMemo(() => buildMonthGrid(calYear, calMonth), [calYear, calMonth]);
  const monthName = new Date(calYear, calMonth, 1).toLocaleString("en-PH", { month: "long" });

  const myLogs = useMemo(() => dtrLogs.filter((l) => l.employeeId === "emp-001"), [dtrLogs]);
  const missingLogs = useMemo(
    () => dtrLogs.filter((l) => !l.timeOut || l.timeOut === "--:--" || l.status !== "Verified"),
    [dtrLogs]
  );

  const selectedEvents = useMemo(() => {
    const raw = PH_CALENDAR_EVENTS[selectedIso] || [];
    return raw.filter((ev) => calFilters[ev.kind]);
  }, [selectedIso, calFilters]);

  const selectedDateLabel = useMemo(() => {
    if (!selectedIso) return "Selected Date";
    const [y, m, d] = selectedIso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-PH", { weekday: "long", month: "short", day: "numeric" });
  }, [selectedIso]);

  const shiftMonth = (delta) => {
    const dt = new Date(calYear, calMonth + delta, 1);
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  const computeReply = (q) => {
    const lower = q.toLowerCase();
    const slips = employees.map((e) => computeEmployeePayroll(e, {}, "semi-monthly"));
    const totalNet = slips.reduce((s, r) => s + r.netPay, 0);
    const totalTax = slips.reduce((s, r) => s + r.withholdingTax, 0);
    const pending = requests.filter((r) => r.status === "Pending");

    if (lower.includes("13th") || lower.includes("thirteenth")) {
      const pool = employees
        .filter((e) => e.employmentType !== "Consultant")
        .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
      return {
        text: `Estimated net 13th-Month Pay (PD 851) is ${fmtPhp(pool)} with the ₱90,000 BIR tax-exemption threshold applied per employee.`,
        steps: ["Summed YTD basic salaries across regular personnel.", "Applied PD 851 & ₱90k BIR exemption cap."]
      };
    }
    if (lower.includes("filing") || lower.includes("pending") || lower.includes("leave") || lower.includes("ot")) {
      return {
        text: pending.length === 0
          ? "All leave, overtime, official business, and time log filings are approved."
          : `${pending.length} pending filings awaiting review: ${pending.map((p) => `${p.employeeName} (${p.type})`).join(", ")}.`,
        steps: ["Checked Shift Filing queue for pending requests."]
      };
    }
    return {
      text: `For ${cutoffLabel}, net payroll is ${fmtPhp(totalNet)} across ${employees.length} employees, BIR withholding tax is ${fmtPhp(totalTax)}, and ${missingLogs.length} time logs need verification.`,
      steps: ["Aggregated live semi-monthly payroll register.", "Synced DTR and statutory withholding totals."]
    };
  };

  const askShiftAi = (promptText) => {
    const q = (promptText ?? chatInput).trim();
    if (!q) return;
    setChatInput("");
    setMessages((prev) => [...prev.slice(-4), { id: `u-${Date.now()}`, role: "user", text: q }]);
    setThinking(true);
    setTimeout(() => {
      const res = computeReply(q);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          provenance: "source-derived",
          thoughtMs: 340,
          thoughtSteps: res.steps,
          text: res.text
        }
      ]);
      setThinking(false);
    }, 320);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ========================================================================
          ROW 1: EXACT ESS DASHBOARD TRI-COLUMN LAYOUT
          Left: BUNDY CLOCK (Time In / Time Out + Logs / Missing Logs)
          Center: CALENDAR (Monthly Grid + Holiday/Leave/OB/OT + Events)
          Right: ANNOUNCEMENTS + PENDING TIMELOG
         ======================================================================== */}
      <div className="shift-ess-dashboard-grid">
        {/* 1. BUNDY CLOCK CARD */}
        <section className="brix-card shift-dash-card" style={{ gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span className="shift-card-kicker">
              <HugeiconsIcon icon={Clock01Icon} size={14} /> BUNDY CLOCK
            </span>
            <span className="shift-pill shift-pill--green">Schedule today · 9:00 AM - 6:00 PM</span>
          </div>

          <div className="shift-bundy-split">
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div className="shift-clock-readout tabular">
                {clock.timeShort}
                <span className="shift-clock-sec">:{String(new Date().getSeconds()).padStart(2, "0")}</span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>
                {clock.fullDate || "Sunday, December 13, 2026"}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 132 }}>
              <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", color: "var(--brix-muted)" }}>PUNCH</span>
              <button
                type="button"
                className="shift-punch-btn shift-punch-btn--in"
                onClick={() => onClockPunch("Time In")}
              >
                Time In
              </button>
              <button
                type="button"
                className="shift-punch-btn shift-punch-btn--out"
                onClick={() => onClockPunch("Time Out")}
              >
                Time Out
              </button>
            </div>
          </div>

          {/* Logs / Missing Logs Segmented Tabs */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
            <div className="shift-seg" role="tablist" aria-label="Bundy Clock Logs">
              <button
                type="button"
                role="tab"
                aria-selected={bundyTab === "logs"}
                className={`shift-seg-btn ${bundyTab === "logs" ? "is-active" : ""}`}
                onClick={() => setBundyTab("logs")}
              >
                Logs ({myLogs.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={bundyTab === "missing"}
                className={`shift-seg-btn ${bundyTab === "missing" ? "is-active" : ""}`}
                onClick={() => setBundyTab("missing")}
              >
                Missing Logs ({missingLogs.length})
              </button>
            </div>

            <div className="shift-table-wrap">
              <table className="shift-table">
                <thead>
                  <tr>
                    <th>TIME IN</th>
                    <th>LOCATION</th>
                    <th>TIME OUT</th>
                  </tr>
                </thead>
                <tbody>
                  {(bundyTab === "logs" ? myLogs : missingLogs).slice(0, 4).map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{l.timeIn}</td>
                      <td style={{ fontSize: 12, color: "var(--brix-muted)" }}>{l.geo}</td>
                      <td style={{ fontVariantNumeric: "tabular-nums" }}>{l.timeOut || "--:--"}</td>
                    </tr>
                  ))}
                  {(bundyTab === "logs" ? myLogs : missingLogs).length === 0 && (
                    <tr>
                      <td colSpan={3} style={{ textAlign: "center", padding: "24px 12px", color: "var(--brix-muted)" }}>
                        No logs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE MONTHLY CALENDAR CARD */}
        <section className="brix-card shift-dash-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span className="shift-card-kicker">CALENDAR</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {[
                { key: "Holiday", color: "#64748b" },
                { key: "Leave", color: "#10b981" },
                { key: "OB", color: "#f59e0b" },
                { key: "OT", color: "#ef4444" }
              ].map((f) => (
                <label key={f.key} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, color: "var(--brix-muted)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={calFilters[f.key]}
                    onChange={() => setCalFilters((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
                    style={{ accentColor: f.color }}
                  />
                  <span>{f.key}</span>
                </label>
              ))}
              <button
                type="button"
                className="shift-hist-btn"
                title="Reset to December 2026"
                aria-label="Reset Calendar"
                onClick={() => { setCalYear(2026); setCalMonth(11); setSelectedIso("2026-12-13"); }}
              >
                <HugeiconsIcon icon={RefreshIcon} size={13} />
              </button>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>
              {monthName} <span style={{ fontWeight: 400, color: "var(--brix-muted)" }}>{calYear}</span>
            </div>
            <div className="shift-seg" style={{ padding: 2 }}>
              <button type="button" className="shift-seg-btn" style={{ padding: "4px 9px" }} onClick={() => shiftMonth(-1)} aria-label="Previous month">
                <HugeiconsIcon icon={ArrowLeft01Icon} size={13} />
              </button>
              <button
                type="button"
                className="shift-seg-btn"
                style={{ padding: "4px 10px", fontSize: 12 }}
                onClick={() => { setCalYear(2026); setCalMonth(11); setSelectedIso("2026-12-13"); }}
              >
                Today
              </button>
              <button type="button" className="shift-seg-btn" style={{ padding: "4px 9px" }} onClick={() => shiftMonth(1)} aria-label="Next month">
                <HugeiconsIcon icon={ArrowRight01Icon} size={13} />
              </button>
            </div>
          </div>

          <div className="shift-cal-split">
            {/* 7-Col Month Grid */}
            <div>
              <div className="shift-cal-grid shift-cal-head">
                {WEEKDAY_HEADERS.map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="shift-cal-grid">
                {monthCells.map((c, idx) => {
                  const evs = (c.iso && PH_CALENDAR_EVENTS[c.iso] || []).filter((e) => calFilters[e.kind]);
                  const isSel = c.iso && c.iso === selectedIso;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!c.inMonth}
                      className={`shift-cal-day ${c.inMonth ? "" : "is-outside"} ${isSel ? "is-selected" : ""}`}
                      onClick={() => c.iso && setSelectedIso(c.iso)}
                    >
                      <span>{c.day}</span>
                      {evs.length > 0 && <span className="shift-cal-dot" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Events Column */}
            <div className="shift-cal-events">
              <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", color: "var(--brix-muted)" }}>EVENTS</div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>{selectedDateLabel}</div>
              {selectedEvents.length === 0 ? (
                <div style={{ fontSize: 12.5, color: "var(--brix-muted)", paddingTop: 12 }}>Nothing scheduled</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {selectedEvents.map((ev, i) => (
                    <div key={i} style={{ padding: "8px 10px", borderRadius: 12, background: "var(--brix-surface-2)", fontSize: 12 }}>
                      <span className={`shift-pill ${ev.kind === "Leave" ? "shift-pill--green" : ev.kind === "OT" ? "shift-pill--red" : ev.kind === "OB" ? "shift-pill--amber" : "shift-pill--blue"}`} style={{ fontSize: 10, padding: "2px 7px", marginBottom: 4 }}>
                        {ev.kind}
                      </span>
                      <div style={{ lineHeight: 1.4 }}>{ev.title}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. RIGHT STACK: ANNOUNCEMENTS + PENDING TIMELOG */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="brix-card shift-dash-card" style={{ gap: 10, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="shift-card-kicker">ANNOUNCEMENTS</span>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" style={{ padding: "3px 10px", fontSize: 11.5 }} onClick={() => onNavigate("ess")}>
                All
              </button>
            </div>
            {announcements.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 10px", color: "var(--brix-muted)", fontSize: 12.5 }}>
                <div style={{ fontWeight: 500, color: "var(--brix-ink)" }}>No announcements yet</div>
                <div>News from HR shows up here.</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {announcements.slice(0, 2).map((a) => (
                  <div key={a.id} style={{ padding: "10px 12px", borderRadius: 14, background: "var(--brix-surface-2)", display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--brix-muted)" }}>
                      <span style={{ color: "#296ef1", fontWeight: 500 }}>{a.category}</span>
                      <span>{a.date}</span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>{a.title}</div>
                    {!a.acknowledged && (
                      <button
                        type="button"
                        className="brix-btn brix-btn--primary brix-btn--sm"
                        style={{ width: "fit-content", marginTop: 4, padding: "4px 10px", fontSize: 11 }}
                        onClick={() => onAcknowledgeAnnouncement(a.id)}
                      >
                        <HugeiconsIcon icon={Tick02Icon} size={12} /> Acknowledge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="brix-card shift-dash-card" style={{ gap: 10, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="shift-card-kicker">PENDING TIMELOG</span>
              <span className="shift-pill shift-pill--amber">{missingLogs.length}</span>
            </div>
            {missingLogs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "22px 10px", color: "var(--brix-muted)", fontSize: 12.5 }}>
                No pending time logs
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {missingLogs.slice(0, 2).map((l) => (
                  <div key={l.id} style={{ padding: "9px 11px", borderRadius: 14, background: "var(--brix-surface-2)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.name}</div>
                      <div style={{ fontSize: 11, color: "var(--brix-muted)" }}>{l.date} · {l.status}</div>
                    </div>
                    <button
                      type="button"
                      className="brix-btn brix-btn--primary brix-btn--sm"
                      style={{ padding: "4px 10px", fontSize: 11 }}
                      onClick={() => onVerifyDtr(l.id)}
                    >
                      Verify
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ========================================================================
          ROW 2: EXECUTIVE PAYROLL OVERVIEW (Employees · Next Payout · Pending Filings ·
          Payroll by Period Bar Chart · Waiting for You Approval Queue)
         ======================================================================== */}
      <div className="shift-kpi-strip" style={{ marginBottom: 0 }}>
        <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => onNavigate("employees")}>
          <span className="shift-kpi-label">Employees</span>
          <span className="shift-kpi-value">{overviewStats.headcount}</span>
          <span className="shift-kpi-sub">Active 201 files across 3 PH entities</span>
        </div>
        <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => onNavigate("payroll")}>
          <span className="shift-kpi-label">Next Payout</span>
          <span className="shift-kpi-value" style={{ color: "#296ef1" }}>Dec 15</span>
          <span className="shift-kpi-sub">{fmtPhp(overviewStats.netPayroll)} net disbursement</span>
        </div>
        <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => onNavigate("approvals")}>
          <span className="shift-kpi-label">Pending Filings</span>
          <span className="shift-kpi-value">{overviewStats.pendingReqs.length}</span>
          <span className="shift-kpi-sub">Leaves, OT, OB &amp; shift changes</span>
        </div>
        <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => onNavigate("thirteenth-loans")}>
          <span className="shift-kpi-label">13th-Month Accrual</span>
          <span className="shift-kpi-value">{fmtPhp(overviewStats.thirteenthPool)}</span>
          <span className="shift-kpi-sub">PD 851 · ₱90,000 BIR tax-exempt cap</span>
        </div>
      </div>

      <div className="shift-grid-2">
        {/* Payroll by Period Bar Chart */}
        <section className="brix-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Payroll by Period</h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--brix-muted)" }}>Semi-monthly net disbursement trend (PHP)</p>
            </div>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onNavigate("payroll")}>
              Open Payroll →
            </button>
          </div>
          <div className="shift-period-bars">
            {PERIOD_BARS.map((bar) => (
              <div key={bar.label} className="shift-period-bar-col">
                <div className="shift-period-bar-track">
                  <div
                    className={`shift-period-bar-fill ${bar.current ? "is-current" : ""}`}
                    style={{ height: `${bar.pct}%` }}
                    title={`${bar.label}: ${fmtPhp(bar.amount)}`}
                  />
                </div>
                <span style={{ fontSize: 11, color: bar.current ? "#296ef1" : "var(--brix-muted)", fontWeight: bar.current ? 600 : 400 }}>
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Waiting for You Approval List */}
        <section className="brix-card" style={{ gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Waiting for You</h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--brix-muted)" }}>Filings &amp; approvals needing your action</p>
            </div>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onNavigate("approvals")}>
              View All →
            </button>
          </div>
          {overviewStats.pendingReqs.length === 0 ? (
            <div style={{ padding: 16, borderRadius: 16, background: "var(--brix-surface-2)", fontSize: 13, color: "var(--brix-muted)" }}>
              You&apos;re all caught up. Zero pending filings.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {overviewStats.pendingReqs.slice(0, 4).map((req) => (
                <div key={req.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 14, background: "var(--brix-surface-2)", flexWrap: "wrap" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{req.employeeName} · <span style={{ color: "#296ef1" }}>{req.type}</span></div>
                    <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{req.dateRange} ({req.hoursOrDays})</div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => onActRequest(req.id, "Approved")}>Approve</button>
                    <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onActRequest(req.id, "Rejected")}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ========================================================================
          ROW 3: SHIFT AI PAYROLL & HR COPILOT (BetterGov / Brix Chat Pill + Voice)
         ======================================================================== */}
      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"} alt="Shift AI" width={30} height={30} style={{ borderRadius: 9 }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Shift AI · Payroll, Filing &amp; HR Copilot</div>
              <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>DOLE Labor Code · 2026 SSS / PhilHealth / Pag-IBIG · BIR TRAIN Law</div>
            </div>
          </div>
          <button
            type="button"
            className="brix-btn brix-btn--primary brix-btn--sm"
            onClick={() => {
              setLiveVoiceOpen((v) => !v);
              setVoicePaused(false);
              onNotify?.("Shift Live Voice toggled.");
            }}
          >
            <HugeiconsIcon icon={Mic01Icon} size={14} /> Shift Live Voice
          </button>
        </div>

        <AnimatePresence>
          {liveVoiceOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="brix-gemini-live"
              style={{ borderRadius: 22, padding: 20, minHeight: 200 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                <span className="shift-pill shift-pill--blue">Shift Live · Sovereign Blue Voice</span>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setLiveVoiceOpen(false)}>
                  <HugeiconsIcon icon={Cancel01Icon} size={14} /> End Live
                </button>
              </div>
              <div className={`brix-gemini-live__orb ${voicePaused ? "" : "is-speaking"}`} style={{ margin: "12px auto" }}>
                <div className="brix-gemini-live__core" />
              </div>
              <div style={{ fontSize: 13, textAlign: "center", color: "var(--brix-ink)" }}>
                {voicePaused ? "Paused. Tap Resume to continue." : `Ask about ${cutoffLabel} payroll, 13th-month pay, or pending filings.`}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setVoicePaused((p) => !p)}>
                  <HugeiconsIcon icon={PauseIcon} size={14} /> {voicePaused ? "Resume" : "Pause"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 200, overflowY: "auto" }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                background: m.role === "user" ? "#296ef1" : "var(--brix-surface-2)",
                color: m.role === "user" ? "#ffffff" : "var(--brix-ink)",
                padding: "10px 14px",
                borderRadius: 18,
                fontSize: 13,
                lineHeight: 1.5,
                maxWidth: "88%",
                display: "flex",
                flexDirection: "column",
                gap: 5
              }}
            >
              {m.role === "assistant" && m.thoughtSteps && (
                <button
                  type="button"
                  onClick={() => setExpandedThoughts((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                  style={{ border: "none", background: "transparent", color: "var(--brix-muted)", fontSize: 11.5, cursor: "pointer", padding: 0, textAlign: "left", fontFamily: "inherit" }}
                >
                  ● Thought for {(m.thoughtMs / 1000).toFixed(1)}s {expandedThoughts[m.id] ? "▴" : "▾"}
                </button>
              )}
              {m.role === "assistant" && expandedThoughts[m.id] && m.thoughtSteps && (
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, color: "var(--brix-muted)" }}>
                  {m.thoughtSteps.map((s, idx) => <li key={idx}>{s}</li>)}
                </ul>
              )}
              <div>{m.text}</div>
            </div>
          ))}
        </div>

        <form
          className="shift-chat-pill"
          onSubmit={(e) => {
            e.preventDefault();
            askShiftAi();
          }}
        >
          <img src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"} alt="" width={26} height={26} style={{ borderRadius: 8, flexShrink: 0 }} />
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask Shift AI about payroll net pay, missing time logs, BIR 2316, or leaves..."
            aria-label="Ask Shift AI"
          />
          <button type="button" className="shift-chat-icon-btn" title="Open Payroll Register" onClick={() => onNavigate("payroll")}>
            <HugeiconsIcon icon={File01Icon} size={16} />
          </button>
          <button type="button" className="shift-chat-icon-btn" title="Shift Live Voice" onClick={() => setLiveVoiceOpen((v) => !v)}>
            <HugeiconsIcon icon={Mic01Icon} size={16} />
          </button>
          <button type="submit" className="shift-chat-send-btn" aria-label="Send">
            <HugeiconsIcon icon={ArrowUp01Icon} size={16} />
          </button>
        </form>
      </section>
    </div>
  );
}
