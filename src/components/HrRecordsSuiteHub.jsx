/* Shift OS · Human Resource ESS Suite (Daily Schedule · Daily Time Record · Evaluation · Timesheet)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";

const DAILY_SCHEDULES = [
  { date: "December 07, 2026", day: "Monday", shift: "9:00 AM - 6:00 PM", restDay: "No" },
  { date: "December 08, 2026", day: "Tuesday", shift: "9:00 AM - 6:00 PM (Special Holiday)", restDay: "No" },
  { date: "December 09, 2026", day: "Wednesday", shift: "9:00 AM - 6:00 PM", restDay: "No" },
  { date: "December 10, 2026", day: "Thursday", shift: "9:00 AM - 6:00 PM", restDay: "No" },
  { date: "December 11, 2026", day: "Friday", shift: "9:00 AM - 6:00 PM", restDay: "No" },
  { date: "December 12, 2026", day: "Saturday", shift: "Off Duty", restDay: "Yes" },
  { date: "December 13, 2026", day: "Sunday", shift: "9:00 AM - 6:00 PM", restDay: "Yes" }
];

const EVALUATIONS = [
  { id: "ev-1", evaluator: "Board Compensation Committee", rating: "4.9 / 5.0", ratingName: "Exceptional", comments: "Delivered 100% statutory compliance and multi-entity payroll automation ahead of Q4 target.", date: "Nov 30, 2026" },
  { id: "ev-2", evaluator: "Clarisse Mendoza (VP People)", rating: "4.8 / 5.0", ratingName: "Exceeds Expectations", comments: "Zero payroll variance across BGC, Cebu, and Davao hubs.", date: "Jun 30, 2026" }
];

const TIMESHEET_ROWS = [
  { date: "Dec 07, 2026", day: "Mon", schedule: "9:00 AM - 6:00 PM", attendance: "Present", timeIn: "08:54", timeOut: "18:08", regWork: "8.00", actualReg: "8.00", grace: "15m", flag: "ok" },
  { date: "Dec 08, 2026", day: "Tue", schedule: "9:00 AM - 6:00 PM", attendance: "Special Holiday", timeIn: "09:00", timeOut: "18:00", regWork: "8.00", actualReg: "8.00", grace: "15m", flag: "ok" },
  { date: "Dec 09, 2026", day: "Wed", schedule: "9:00 AM - 6:00 PM", attendance: "Tardy (10m)", timeIn: "09:10", timeOut: "18:15", regWork: "8.00", actualReg: "7.83", grace: "15m", flag: "tardy" },
  { date: "Dec 10, 2026", day: "Thu", schedule: "9:00 AM - 6:00 PM", attendance: "Present", timeIn: "08:50", timeOut: "18:30", regWork: "8.00", actualReg: "8.00", grace: "15m", flag: "ok" },
  { date: "Dec 11, 2026", day: "Fri", schedule: "9:00 AM - 6:00 PM", attendance: "Present", timeIn: "08:52", timeOut: "18:14", regWork: "8.00", actualReg: "8.00", grace: "15m", flag: "ok" }
];

export default function HrRecordsSuiteHub({ dtrLogs }) {
  const [subTab, setSubTab] = useState("schedule");
  const [onlyInvalid, setOnlyInvalid] = useState(false);

  const dtrVisible = onlyInvalid ? dtrLogs.filter((l) => l.status !== "Verified") : dtrLogs;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-seg" role="tablist" aria-label="HR Records Views">
        {[
          { id: "schedule", label: "Daily Schedule" },
          { id: "dtr", label: "Daily Time Record" },
          { id: "evaluation", label: "Evaluation" },
          { id: "timesheet", label: "Timesheet" }
        ].map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={subTab === t.id} className={`shift-seg-btn ${subTab === t.id ? "is-active" : ""}`} onClick={() => setSubTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "schedule" && (
        <section className="brix-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Daily Schedule ({DAILY_SCHEDULES.length} days)</h3>
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr><th>Date</th><th>Day</th><th>Shift Schedule</th><th>Rest Day</th></tr>
              </thead>
              <tbody>
                {DAILY_SCHEDULES.map((s) => (
                  <tr key={s.date}>
                    <td style={{ fontWeight: 500 }}>{s.date}</td>
                    <td>{s.day}</td>
                    <td>{s.shift}</td>
                    <td><span className={`shift-pill ${s.restDay === "Yes" ? "shift-pill--blue" : "shift-pill--muted"}`}>{s.restDay}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === "dtr" && (
        <section className="brix-card" style={{ gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Daily Time Record ({dtrVisible.length} rows)</h3>
            <button type="button" className={`brix-btn brix-btn--sm ${onlyInvalid ? "brix-btn--primary" : "brix-btn--ghost"}`} onClick={() => setOnlyInvalid((v) => !v)}>
              {onlyInvalid ? "Showing Invalid Logs" : "Invalid time logs"}
            </button>
          </div>
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr><th>Date</th><th>Employee</th><th>Time In</th><th>Time Out</th><th className="num">OT (h)</th><th>Status</th></tr>
              </thead>
              <tbody>
                {dtrVisible.map((l) => (
                  <tr key={l.id}>
                    <td>{l.date}</td>
                    <td style={{ fontWeight: 500 }}>{l.name}</td>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>{l.timeIn}</td>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>{l.timeOut}</td>
                    <td className="num">{l.otHours}</td>
                    <td><span className={`shift-pill ${l.status === "Verified" ? "shift-pill--green" : "shift-pill--amber"}`}>{l.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === "evaluation" && (
        <section className="brix-card" style={{ gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Performance Evaluation ({EVALUATIONS.length} evaluations)</h3>
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr><th>Evaluator</th><th>Rating</th><th>Rating Name</th><th>Comments</th><th>Evaluation Date</th></tr>
              </thead>
              <tbody>
                {EVALUATIONS.map((ev) => (
                  <tr key={ev.id}>
                    <td style={{ fontWeight: 500 }}>{ev.evaluator}</td>
                    <td><span className="shift-pill shift-pill--blue">{ev.rating}</span></td>
                    <td><span className="shift-pill shift-pill--green">{ev.ratingName}</span></td>
                    <td style={{ fontSize: 12.5, color: "var(--brix-muted)", maxWidth: 340 }}>{ev.comments}</td>
                    <td>{ev.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === "timesheet" && (
        <section className="brix-card" style={{ gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Processed Timesheet ({TIMESHEET_ROWS.length} days)</h3>
            <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--brix-muted)" }}>
              <span><span style={{ color: "#ef4444" }}>●</span> Absent</span>
              <span><span style={{ color: "#f59e0b" }}>●</span> Tardy, break or undertime</span>
            </div>
          </div>
          <div className="shift-table-wrap">
            <table className="shift-table">
              <thead>
                <tr><th>Schedule</th><th>Day</th><th>Attendance</th><th>Date</th><th>Time In</th><th>Time Out</th><th className="num">Reg Hours</th><th className="num">Actual Reg</th><th>Grace</th></tr>
              </thead>
              <tbody>
                {TIMESHEET_ROWS.map((t) => (
                  <tr key={t.date}>
                    <td>{t.schedule}</td>
                    <td>{t.day}</td>
                    <td><span className={`shift-pill ${t.flag === "tardy" ? "shift-pill--amber" : "shift-pill--green"}`}>{t.attendance}</span></td>
                    <td>{t.date}</td>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>{t.timeIn}</td>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>{t.timeOut}</td>
                    <td className="num">{t.regWork}</td>
                    <td className="num">{t.actualReg}</td>
                    <td>{t.grace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
