/* Shift OS · Clean Glanceable Overview Dashboard
 * Focused 3-Column Overview (Bundy Clock · Monthly Calendar · Announcements & Pending Timelog)
 * + Compact 3-Metric Quick Jump Strip + Collapsible Shift AI Quick Bar (All full features live in their designated modules)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  Clock01Icon,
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
  onClockPunch,
  onVerifyDtr,
  onAcknowledgeAnnouncement,
  onNavigate
}) {
  const clock = useRealTimeClock();
  const [bundyTab, setBundyTab] = useState("logs");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11);
  const [selectedIso, setSelectedIso] = useState("2026-12-13");
  const [calFilters, setCalFilters] = useState({ Holiday: true, Leave: true, OB: true, OT: true });
  const [chatInput, setChatInput] = useState("");
  const [aiReply, setAiReply] = useState(null);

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

  const askQuickAi = (e) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    setChatInput("");
    const lower = q.toLowerCase();
    const slips = employees.map((emp) => computeEmployeePayroll(emp, {}, "semi-monthly"));
    const totalNet = slips.reduce((s, r) => s + r.netPay, 0);
    const pending = requests.filter((r) => r.status === "Pending");

    if (lower.includes("13th")) {
      const pool = employees
        .filter((emp) => emp.employmentType !== "Consultant")
        .reduce((s, emp) => s + computeThirteenthMonth(emp, emp.monthsWorkedYtd || 12).netThirteenth, 0);
      setAiReply(`Net 13th-Month Pay (PD 851) is ${fmtPhp(pool)} across eligible staff. Open Payroll -> 13th-Month & Loans for details.`);
      return;
    }
    if (lower.includes("filing") || lower.includes("leave") || lower.includes("pending")) {
      setAiReply(`${pending.length} pending filing(s) awaiting review. Open Filing -> All Filings to approve or reject.`);
      return;
    }
    setAiReply(`${cutoffLabel} net payroll is ${fmtPhp(totalNet)} for ${employees.length} employees, with ${pending.length} pending filings and ${missingLogs.length} pending time logs.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* 1. Compact Overview Summary Strip (Quick Jump to Designated Modules) */}
      <div className="shift-grid-3">
        <div className="shift-kpi-card" style={{ cursor: "pointer", padding: "16px 20px" }} onClick={() => onNavigate("employees")}>
          <span className="shift-kpi-label">Employees</span>
          <span className="shift-kpi-value">{overviewStats.headcount}</span>
          <span className="shift-kpi-sub">Open Employee 201 Files →</span>
        </div>
        <div className="shift-kpi-card" style={{ cursor: "pointer", padding: "16px 20px" }} onClick={() => onNavigate("payroll")}>
          <span className="shift-kpi-label">Next Payout · Dec 15</span>
          <span className="shift-kpi-value" style={{ color: "#296ef1" }}>{fmtPhp(overviewStats.netPayroll)}</span>
          <span className="shift-kpi-sub">Open Payroll Processing →</span>
        </div>
        <div className="shift-kpi-card" style={{ cursor: "pointer", padding: "16px 20px" }} onClick={() => onNavigate("filings-suite")}>
          <span className="shift-kpi-label">Pending Filings</span>
          <span className="shift-kpi-value">{overviewStats.pendingReqs.length}</span>
          <span className="shift-kpi-sub">Open Filing Center →</span>
        </div>
      </div>

      {/* 2. Core 3-Column Overview Grid: Bundy Clock · Monthly Calendar · Announcements & Pending Timelog */}
      <div className="shift-ess-dashboard-grid">
        {/* Left: BUNDY CLOCK */}
        <section className="brix-card" style={{ gap: 16 }}>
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
              <button type="button" className="shift-punch-btn shift-punch-btn--in" onClick={() => onClockPunch("Time In")}>
                Time In
              </button>
              <button type="button" className="shift-punch-btn shift-punch-btn--out" onClick={() => onClockPunch("Time Out")}>
                Time Out
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
            <div className="shift-seg" role="tablist" aria-label="Bundy Clock Logs">
              <button type="button" role="tab" aria-selected={bundyTab === "logs"} className={`shift-seg-btn ${bundyTab === "logs" ? "is-active" : ""}`} onClick={() => setBundyTab("logs")}>
                Logs ({myLogs.length})
              </button>
              <button type="button" role="tab" aria-selected={bundyTab === "missing"} className={`shift-seg-btn ${bundyTab === "missing" ? "is-active" : ""}`} onClick={() => setBundyTab("missing")}>
                Missing Logs ({missingLogs.length})
              </button>
            </div>

            <div className="shift-table-wrap">
              <table className="shift-table">
                <thead>
                  <tr><th>TIME IN</th><th>LOCATION</th><th>TIME OUT</th></tr>
                </thead>
                <tbody>
                  {(bundyTab === "logs" ? myLogs : missingLogs).slice(0, 3).map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{l.timeIn}</td>
                      <td style={{ fontSize: 12, color: "var(--brix-muted)" }}>{l.geo}</td>
                      <td style={{ fontVariantNumeric: "tabular-nums" }}>{l.timeOut || "--:--"}</td>
                    </tr>
                  ))}
                  {(bundyTab === "logs" ? myLogs : missingLogs).length === 0 && (
                    <tr>
                      <td colSpan={3} style={{ textAlign: "center", padding: "24px 12px", color: "var(--brix-muted)" }}>No logs yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Center: CALENDAR */}
        <section className="brix-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span className="shift-card-kicker">CALENDAR</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {[
                { key: "Holiday", color: "#296ef1" },
                { key: "Leave", color: "#10b981" },
                { key: "OB", color: "#f59e0b" },
                { key: "OT", color: "#ef4444" }
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={calFilters[f.key]}
                  className={`shift-filter-chip ${calFilters[f.key] ? "is-active" : ""}`}
                  onClick={() => setCalFilters((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
                >
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: f.color }} />
                  <span>{f.key}</span>
                </button>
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
              <button type="button" className="shift-seg-btn" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => { setCalYear(2026); setCalMonth(11); setSelectedIso("2026-12-13"); }}>
                Today
              </button>
              <button type="button" className="shift-seg-btn" style={{ padding: "4px 9px" }} onClick={() => shiftMonth(1)} aria-label="Next month">
                <HugeiconsIcon icon={ArrowRight01Icon} size={13} />
              </button>
            </div>
          </div>

          <div className="shift-cal-split">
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

        {/* Right: ANNOUNCEMENTS + PENDING TIMELOG */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="brix-card" style={{ gap: 10, flex: 1 }}>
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
                      <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" style={{ width: "fit-content", marginTop: 4, padding: "4px 10px", fontSize: 11 }} onClick={() => onAcknowledgeAnnouncement(a.id)}>
                        <HugeiconsIcon icon={Tick02Icon} size={12} /> Acknowledge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="brix-card" style={{ gap: 10, flex: 1 }}>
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
                    <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" style={{ padding: "4px 10px", fontSize: 11 }} onClick={() => onVerifyDtr(l.id)}>
                      Verify
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* 3. Single Compact Shift AI Ask Pill (Expands only when answered) */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {aiReply && (
          <div className="shift-banner shift-banner--blue" role="status">
            <span>{aiReply}</span>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setAiReply(null)} aria-label="Dismiss reply">
              <HugeiconsIcon icon={Cancel01Icon} size={13} />
            </button>
          </div>
        )}
        <form className="shift-chat-pill" onSubmit={askQuickAi}>
          <img src="./ai/bot-idle.svg" alt="" width={26} height={26} style={{ borderRadius: 8, flexShrink: 0 }} />
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask Shift AI about payroll, pending filings, or 13th-month pay..."
            aria-label="Ask Shift AI"
          />
          <button type="submit" className="shift-chat-send-btn" aria-label="Send">
            <HugeiconsIcon icon={ArrowUp01Icon} size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
