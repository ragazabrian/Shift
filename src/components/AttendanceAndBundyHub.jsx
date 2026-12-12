/* Shift OS · Time & Attendance, Web-Bundy Geo-Tag Clock, Biometric Sync & DTR Hub
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon, Download01Icon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { BIOMETRIC_DEVICES } from "../data/shiftData.js";
import { buildCsv, triggerDownload } from "../services/phPayrollEngine.js";
import ShiftSmartTable from "./ShiftSmartTable.jsx";

const GEO_ZONES = [
  "BGC Taguig HQ (14.5515, 121.0509)",
  "Makati WFH Geofence (14.5547, 121.0244)",
  "Cebu IT Park Gate A (10.3302, 123.9064)",
  "Davao Business Park Hub (7.0933, 125.6119)"
];

export default function AttendanceAndBundyHub({
  dtrLogs,
  onClockAction,
  onVerifyDtr,
  onSyncBiometrics,
  onNotify
}) {
  const [nowStr, setNowStr] = useState("14:25:00");
  const [clockedIn, setClockedIn] = useState(true);
  const [geoZone, setGeoZone] = useState(GEO_ZONES[0]);
  const [devices, setDevices] = useState(BIOMETRIC_DEVICES);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      setNowStr(d.toLocaleTimeString("en-PH", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateClock();
    const t = setInterval(updateClock, 1000);
    return () => clearInterval(t);
  }, []);

  const handlePunch = () => {
    const action = clockedIn ? "Time Out" : "Time In";
    setClockedIn(!clockedIn);
    onClockAction({
      action,
      time: nowStr.slice(0, 5),
      geo: geoZone
    });
    onNotify?.(`${action} recorded at ${nowStr.slice(0, 5)} (${geoZone}).`);
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setDevices((prev) => prev.map((d) => ({ ...d, lastSync: "Just now", logsToday: d.logsToday + 2 })));
      setSyncing(false);
      onSyncBiometrics?.();
      onNotify?.("Synced attendance logs from 4 biometric terminals.");
    }, 450);
  };

  const exportDtrCsv = () => {
    const headers = ["Employee", "Date", "Shift", "Time In", "Time Out", "Source", "Geo / Terminal", "Late (m)", "OT (h)", "Status"];
    const rows = dtrLogs.map((l) => [l.name, l.date, l.shift, l.timeIn, l.timeOut, l.source, l.geo, l.lateMins, l.otHours, l.status]);
    triggerDownload("Shift_DTR_Attendance_Log.csv", buildCsv(headers, rows));
    onNotify?.("Exported Daily Time Record (DTR) CSV.");
  };

  const verifiedCount = dtrLogs.filter((l) => l.status === "Verified").length;
  const totalOt = dtrLogs.reduce((s, l) => s + (Number(l.otHours) || 0), 0);
  const totalLate = dtrLogs.reduce((s, l) => s + (Number(l.lateMins) || 0), 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-grid-2">
        {/* Live Web-Bundy Clock */}
        <section className="shift-bundy-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12.5, opacity: 0.85, fontWeight: 500 }}>Shift Web-Bundy &amp; Mobile Geo-Tag Clock</span>
            <span className="shift-bundy-geo">
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: clockedIn ? "#34d399" : "#fbbf24" }} />
              {clockedIn ? "On Duty" : "Clocked Out"}
            </span>
          </div>
          <div className="shift-bundy-time">{nowStr} <span style={{ fontSize: 15, fontWeight: 400, opacity: 0.78 }}>PHT</span></div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <select
              value={geoZone}
              onChange={(e) => setGeoZone(e.target.value)}
              style={{ flex: 1, minWidth: 200, minHeight: 38, borderRadius: 12, border: "1px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.14)", color: "#ffffff", padding: "0 12px", fontFamily: "inherit", fontSize: 12.5 }}
            >
              {GEO_ZONES.map((z) => (
                <option key={z} value={z} style={{ color: "#111827" }}>{z}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handlePunch}
              style={{ minHeight: 38, padding: "0 18px", borderRadius: 999, border: "none", background: "#ffffff", color: "#1d4ed8", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
            >
              {clockedIn ? "Clock Out Now" : "Clock In Now"}
            </button>
          </div>
        </section>

        {/* Biometric Terminals Panel */}
        <section className="brix-card" style={{ gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Biometric Hardware Terminals</h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--brix-muted)" }}>Real-time push sync from ZKTeco &amp; FingerTec devices</p>
            </div>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={handleSync} disabled={syncing}>
              <HugeiconsIcon icon={RefreshIcon} size={14} /> {syncing ? "Syncing..." : "Sync Biometrics"}
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {devices.map((dev) => (
              <div key={dev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", borderRadius: 14, background: "var(--brix-surface-2)", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{dev.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{dev.model} · IP {dev.ip}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="shift-pill shift-pill--green">{dev.status} · {dev.logsToday} logs</span>
                  <div style={{ fontSize: 11, color: "var(--brix-muted)", marginTop: 2 }}>{dev.lastSync}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* DTR Table */}
      <section className="brix-card" style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Daily Time Record (DTR) · Automated Computation</h3>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--brix-muted)" }}>
              {verifiedCount}/{dtrLogs.length} verified · {totalOt.toFixed(1)}h total OT · {totalLate} mins tardiness logged
            </p>
          </div>
          <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={exportDtrCsv}>
            <HugeiconsIcon icon={Download01Icon} size={14} /> Export DTR CSV
          </button>
        </div>

        <ShiftSmartTable
          tableId="dtr-attendance"
          rowKey="id"
          rows={dtrLogs}
          exportFilename="Shift_DTR_Attendance_Log.csv"
          onNotify={onNotify}
          columns={[
            {
              key: "name",
              label: "Employee",
              render: (log) => (
                <div>
                  <div style={{ fontWeight: 500 }}>{log.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{log.date}</div>
                </div>
              )
            },
            { key: "shift", label: "Shift", render: (log) => <span className="shift-pill shift-pill--muted">{log.shift}</span> },
            { key: "timeIn", label: "Time In", render: (log) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{log.timeIn}</span> },
            { key: "timeOut", label: "Time Out", render: (log) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{log.timeOut}</span> },
            {
              key: "source",
              label: "Source & Geo-Tag",
              exportValue: (l) => `${l.source} (${l.geo})`,
              render: (log) => (
                <div>
                  <div style={{ fontSize: 12.5 }}>{log.source}</div>
                  <div style={{ fontSize: 11, color: "var(--brix-muted)" }}>{log.geo}</div>
                </div>
              )
            },
            { key: "lateMins", label: "Late (m)", align: "right", render: (log) => <span style={{ color: log.lateMins > 0 ? "#ef4444" : "var(--brix-muted)" }}>{log.lateMins}</span> },
            { key: "otHours", label: "OT (h)", align: "right", render: (log) => <span style={{ color: log.otHours > 0 ? "#296ef1" : "var(--brix-muted)" }}>{log.otHours}</span> },
            { key: "status", label: "Status", render: (log) => <span className={`shift-pill ${log.status === "Verified" ? "shift-pill--green" : "shift-pill--amber"}`}>{log.status}</span> },
            {
              key: "actions",
              label: "Action",
              sortable: false,
              noExport: true,
              render: (log) =>
                log.status !== "Verified" ? (
                  <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => onVerifyDtr(log.id)}>
                    <HugeiconsIcon icon={Tick02Icon} size={13} /> Verify
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: "var(--brix-muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <HugeiconsIcon icon={Clock01Icon} size={13} /> Synced
                  </span>
                )
            }
          ]}
        />
      </section>
    </div>
  );
}
