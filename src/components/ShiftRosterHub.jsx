/* Shift OS · Flexible Shift Scheduling, Roster Matrix & Schedule Templates
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { SHIFT_TEMPLATES, WEEK_DAYS } from "../data/shiftData.js";
import { buildCsv, triggerDownload } from "../services/phPayrollEngine.js";

const ORDER = ["am", "mid", "gy", "flex", "rd"];

export default function ShiftRosterHub({ employees, roster, onUpdateShift, onBulkAssign, onNotify }) {
  const [bulkDept, setBulkDept] = useState("Operations");
  const [bulkTemplate, setBulkTemplate] = useState("am");

  const getTpl = (id) => SHIFT_TEMPLATES.find((t) => t.id === id) || SHIFT_TEMPLATES[0];

  const cycleShift = (empId, dayIdx, currentId) => {
    const nextIdx = (ORDER.indexOf(currentId) + 1) % ORDER.length;
    onUpdateShift(empId, dayIdx, ORDER[nextIdx]);
  };

  const exportRosterCsv = () => {
    const headers = ["Employee", "Department", ...WEEK_DAYS];
    const rows = employees.map((e) => {
      const days = roster[e.id] || ["am", "am", "am", "am", "am", "rd", "rd"];
      return [e.name, e.department, ...days.map((d) => `${getTpl(d).code} (${getTpl(d).time})`)];
    });
    triggerDownload("Shift_Weekly_Roster_Dec2026.csv", buildCsv(headers, rows));
    onNotify?.("Exported Weekly Shift Roster CSV.");
  };

  const departments = Array.from(new Set(employees.map((e) => e.department)));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Shift Template Legend Cards */}
      <div className="shift-kpi-strip">
        {SHIFT_TEMPLATES.slice(0, 4).map((tpl) => (
          <div key={tpl.id} className="shift-kpi-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className={`shift-pill ${tpl.id === "am" ? "shift-pill--blue" : tpl.id === "mid" ? "shift-pill--green" : tpl.id === "gy" ? "shift-pill--amber" : "shift-pill--muted"}`}>
                {tpl.code}
              </span>
              {tpl.nightDiff && <span className="shift-pill shift-pill--blue">+10% ND</span>}
            </div>
            <span style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{tpl.label}</span>
            <span className="shift-kpi-sub">{tpl.time} · {tpl.graceMins}m grace · {tpl.breakMins}m break</span>
          </div>
        ))}
      </div>

      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Weekly Shift Roster Matrix (Click Any Cell to Reassign)</h3>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--brix-muted)" }}>
              Supports Morning, Mid, Graveyard (+10% Night Diff), Hybrid Flex, and Rest Day rules across all branches.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select className="shift-select" value={bulkDept} onChange={(e) => setBulkDept(e.target.value)} aria-label="Department">
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="shift-select" value={bulkTemplate} onChange={(e) => setBulkTemplate(e.target.value)} aria-label="Shift Template">
              {SHIFT_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.code} · {t.label}</option>)}
            </select>
            <button
              type="button"
              className="brix-btn brix-btn--primary brix-btn--sm"
              onClick={() => {
                onBulkAssign(bulkDept, bulkTemplate);
                onNotify?.(`Assigned ${getTpl(bulkTemplate).label} weekdays to ${bulkDept}.`);
              }}
            >
              Bulk Assign Weekdays
            </button>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportRosterCsv}>
              <HugeiconsIcon icon={Download01Icon} size={14} /> Export Roster
            </button>
          </div>
        </div>

        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr>
                <th>Employee</th>
                {WEEK_DAYS.map((d) => <th key={d}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const days = roster[emp.id] || ["am", "am", "am", "am", "am", "rd", "rd"];
                return (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{emp.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{emp.department} · {emp.branch}</div>
                    </td>
                    {days.map((shiftId, idx) => {
                      const tpl = getTpl(shiftId);
                      return (
                        <td key={idx} style={{ padding: "8px 6px" }}>
                          <button
                            type="button"
                            className={`shift-roster-cell shift-roster-cell--${tpl.id}`}
                            onClick={() => cycleShift(emp.id, idx, shiftId)}
                            title="Click to cycle shift assignment"
                          >
                            <div style={{ fontWeight: 600 }}>{tpl.code}</div>
                            <div style={{ fontSize: 10.5, opacity: 0.85 }}>{tpl.time}</div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
