/* Shift OS · Interactive Relational SQL Database & Audit Studio
 * Live Schema Browser · SQL Query Runner · Mutations · CSV & .SQL Dump Export
 * Mirrors Brix SqlDatabaseStudio for Philippine HRIS, Payroll, DTR, Filings & Loans
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Database01Icon,
  Download01Icon,
  PlayIcon,
  RefreshIcon
} from "@hugeicons/core-free-icons";
import {
  createSeedDatabase,
  executeSql,
  exportFullSqlDump,
  loadSqlDatabase,
  saveSqlDatabase
} from "../services/shiftSqlEngine.js";
import { buildCsv, triggerDownload } from "../services/phPayrollEngine.js";

const PRESET_QUERIES = [
  {
    label: "Payroll by Department",
    sql: "SELECT department, COUNT(*) AS staff_count, SUM(net_pay) AS total_net_php FROM payroll_register GROUP BY department ORDER BY total_net_php DESC;"
  },
  {
    label: "Payroll Register (Top Net)",
    sql: "SELECT employee_code, name, department, bank, gross_pay, bir_wtax, net_pay FROM payroll_register ORDER BY net_pay DESC;"
  },
  {
    label: "Pending Filings Queue",
    sql: "SELECT id, employee_name, type, date_range, hours_or_days, status FROM filings_requests WHERE status = 'Pending';"
  },
  {
    label: "Active Employee Loans",
    sql: "SELECT employee_name, loan_type, principal, monthly_amort, remaining, maturity FROM loans ORDER BY remaining DESC;"
  },
  {
    label: "Unverified DTR Logs",
    sql: "SELECT name, date, shift, time_in, time_out, late_mins, ot_hours, status FROM dtr_logs WHERE status != 'Verified';"
  },
  {
    label: "Audit Trail",
    sql: "SELECT timestamp, actor, module, action, entity FROM audit_trail ORDER BY timestamp DESC;"
  }
];

export default function ShiftSqlStudio({ liveState, onNotify }) {
  const [db, setDb] = useState(() => loadSqlDatabase(liveState));
  const [sql, setSql] = useState(PRESET_QUERIES[0].sql);
  const [result, setResult] = useState(() => executeSql(loadSqlDatabase(liveState), PRESET_QUERIES[0].sql));
  const [activeTable, setActiveTable] = useState("payroll_register");

  const tableNames = Object.keys(db);
  const totalRows = tableNames.reduce((s, t) => s + (db[t]?.rows?.length || 0), 0);

  const runQuery = (queryText = sql) => {
    const out = executeSql(db, queryText);
    setResult(out);
    if (out.ok && out.mutated) {
      setDb(out.db);
      saveSqlDatabase(out.db);
      onNotify?.(out.message);
    }
  };

  const inspectTable = (name) => {
    setActiveTable(name);
    const q = `SELECT * FROM ${name} LIMIT 25;`;
    setSql(q);
    runQuery(q);
  };

  const syncFromLiveState = () => {
    const fresh = createSeedDatabase(liveState);
    setDb(fresh);
    saveSqlDatabase(fresh);
    setResult(executeSql(fresh, sql));
    onNotify?.("Synced SQL tables from live Shift workspace state.");
  };

  const downloadSql = () => {
    triggerDownload("shift_database_dump.sql", exportFullSqlDump(db), "text/plain;charset=utf-8");
    onNotify?.("Exported full Shift SQL dump (.sql).");
  };

  const downloadResultCsv = () => {
    if (!result?.ok || !result.columns?.length) return;
    const csvRows = result.rows.map((r) => result.columns.map((c) => r[c]));
    triggerDownload(`shift_query_${activeTable}.csv`, buildCsv(result.columns, csvRows));
    onNotify?.(`Exported ${result.rows.length} SQL result row(s) as CSV.`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="shift-kpi-strip" style={{ marginBottom: 0 }}>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Relational Tables</span>
          <span className="shift-kpi-value">{tableNames.length}</span>
          <span className="shift-kpi-sub">Persisted in browser SQL store + Postgres DDL</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Total Indexed Records</span>
          <span className="shift-kpi-value">{totalRows}</span>
          <span className="shift-kpi-sub">Employees, Payroll, DTR, Filings, Loans, Audit</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Local Storage Key</span>
          <span className="shift-kpi-value" style={{ fontSize: 18 }}>shift_sql_db_v1</span>
          <span className="shift-kpi-sub">Zero-eval CSP-safe SQL engine</span>
        </div>
        <div className="shift-kpi-card">
          <span className="shift-kpi-label">Cloud Postgres Schema</span>
          <span className="shift-kpi-value" style={{ fontSize: 18 }}>database/schema.sql</span>
          <span className="shift-kpi-sub">Ready for Supabase / Cloud SQL deployment</span>
        </div>
      </div>

      <div className="shift-grid-2" style={{ gridTemplateColumns: "minmax(220px, 0.34fr) minmax(0, 1fr)" }}>
        {/* Left: Live Schema Browser */}
        <section className="brix-card" style={{ gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="shift-card-kicker"><HugeiconsIcon icon={Database01Icon} size={14} /> TABLES</span>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={syncFromLiveState} title="Sync from live app state">
              <HugeiconsIcon icon={RefreshIcon} size={13} /> Sync
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {tableNames.map((t) => {
              const active = activeTable === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => inspectTable(t)}
                  style={{
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "9px 12px",
                    borderRadius: 12,
                    fontFamily: "inherit",
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    background: active ? "#296ef1" : "var(--brix-surface-2)",
                    color: active ? "#ffffff" : "var(--brix-ink)"
                  }}
                >
                  <span>{t}</span>
                  <span style={{ fontSize: 11.5, opacity: 0.8 }}>{db[t].rows.length}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" style={{ marginTop: "auto" }} onClick={downloadSql}>
            <HugeiconsIcon icon={Download01Icon} size={14} /> Export Full .SQL Dump
          </button>
        </section>

        {/* Right: SQL Query Runner & Results */}
        <section className="brix-card" style={{ gap: 14 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {PRESET_QUERIES.map((pq) => (
              <button
                key={pq.label}
                type="button"
                className="brix-btn brix-btn--ghost brix-btn--sm"
                style={{ fontSize: 11.5, padding: "5px 11px" }}
                onClick={() => {
                  setSql(pq.sql);
                  runQuery(pq.sql);
                }}
              >
                {pq.label}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            aria-label="SQL Query Editor"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 16,
              border: "none",
              background: "var(--brix-surface-2)",
              color: "var(--brix-ink)",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 12.5,
              lineHeight: 1.55,
              resize: "vertical",
              boxSizing: "border-box"
            }}
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 12.5, color: result?.ok ? "var(--brix-muted)" : "#ef4444" }}>
              {result?.ok ? result.message : result?.error}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={downloadResultCsv}>
                <HugeiconsIcon icon={Download01Icon} size={14} /> Export CSV
              </button>
              <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => runQuery(sql)}>
                <HugeiconsIcon icon={PlayIcon} size={14} /> Run SQL
              </button>
            </div>
          </div>

          {result?.ok && result.columns?.length > 0 && (
            <div className="shift-table-wrap">
              <table className="shift-table">
                <thead>
                  <tr>
                    {result.columns.map((c) => <th key={c}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((r, idx) => (
                    <tr key={idx}>
                      {result.columns.map((c) => (
                        <td key={c} style={{ fontVariantNumeric: "tabular-nums" }}>{String(r[c] ?? "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
