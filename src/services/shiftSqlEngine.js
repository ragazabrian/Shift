/* Shift OS · Zero-Eval Relational SQL Database Engine (CSP-Safe, Persisted in localStorage)
 * Mirrors Brix SQL Engine for Philippine HRIS, Payroll, DTR, Filings, Loans & Audit Trail tables
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import {
  COMPANIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DTR_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_LOANS,
  INITIAL_REQUESTS
} from "../data/shiftData.js";
import { computeEmployeePayroll } from "./phPayrollEngine.js";

const SQL_DB_KEY = "shift_sql_db_v1";

export function createSeedDatabase(liveState = {}) {
  const emps = liveState.employees || INITIAL_EMPLOYEES;
  const dtr = liveState.dtrLogs || INITIAL_DTR_LOGS;
  const reqs = liveState.requests || INITIAL_REQUESTS;
  const lns = liveState.loans || INITIAL_LOANS;
  const anns = liveState.announcements || INITIAL_ANNOUNCEMENTS;

  const payrollRows = emps.map((e) => {
    const p = computeEmployeePayroll(e, {}, "semi-monthly");
    return {
      employee_code: p.employeeCode,
      name: p.name,
      department: p.department,
      bank: p.bank,
      basic_period: p.periodBasic,
      gross_pay: p.grossPay,
      sss_ee: p.sssEe,
      philhealth_ee: p.philHealthEe,
      pagibig_ee: p.pagIbigEe,
      bir_wtax: p.withholdingTax,
      net_pay: p.netPay
    };
  });

  return {
    companies: {
      columns: ["id", "name", "tin", "rdo", "city", "bank_partner"],
      rows: COMPANIES.map((c) => ({
        id: c.id,
        name: c.name,
        tin: c.tin,
        rdo: c.rdo,
        city: c.city,
        bank_partner: c.bankPartner
      }))
    },
    employees: {
      columns: ["code", "name", "role", "department", "branch", "employment_type", "monthly_basic", "bank", "vl_balance", "sl_balance"],
      rows: emps.map((e) => ({
        code: e.code,
        name: e.name,
        role: e.role,
        department: e.department,
        branch: e.branch,
        employment_type: e.employmentType,
        monthly_basic: e.monthlyBasic,
        bank: e.bank,
        vl_balance: e.vlBalance,
        sl_balance: e.slBalance
      }))
    },
    payroll_register: {
      columns: ["employee_code", "name", "department", "bank", "basic_period", "gross_pay", "sss_ee", "philhealth_ee", "pagibig_ee", "bir_wtax", "net_pay"],
      rows: payrollRows
    },
    dtr_logs: {
      columns: ["id", "name", "date", "shift", "time_in", "time_out", "source", "late_mins", "ot_hours", "status"],
      rows: dtr.map((d) => ({
        id: d.id,
        name: d.name,
        date: d.date,
        shift: d.shift,
        time_in: d.timeIn,
        time_out: d.timeOut,
        source: d.source,
        late_mins: d.lateMins,
        ot_hours: d.otHours,
        status: d.status
      }))
    },
    filings_requests: {
      columns: ["id", "employee_name", "type", "date_range", "hours_or_days", "status", "filed_at"],
      rows: reqs.map((r) => ({
        id: r.id,
        employee_name: r.employeeName,
        type: r.type,
        date_range: r.dateRange,
        hours_or_days: r.hoursOrDays,
        status: r.status,
        filed_at: r.filedAt
      }))
    },
    loans: {
      columns: ["id", "employee_name", "loan_type", "principal", "monthly_amort", "remaining", "maturity", "status"],
      rows: lns.map((l) => ({
        id: l.id,
        employee_name: l.employeeName,
        loan_type: l.loanType,
        principal: l.principal,
        monthly_amort: l.monthlyAmort,
        remaining: l.remaining,
        maturity: l.maturity,
        status: l.status
      }))
    },
    announcements: {
      columns: ["id", "category", "date", "title", "acknowledged"],
      rows: anns.map((a) => ({
        id: a.id,
        category: a.category,
        date: a.date,
        title: a.title,
        acknowledged: a.acknowledged ? "true" : "false"
      }))
    },
    audit_trail: {
      columns: ["id", "timestamp", "actor", "module", "action", "entity"],
      rows: [
        { id: "aud-1", timestamp: "2026-12-13 00:02", actor: "Brian Jess Ragaza", module: "Payroll", action: "COMPUTE_REGISTER", entity: "Dec 01 - Dec 15, 2026" },
        { id: "aud-2", timestamp: "2026-12-12 18:14", actor: "Clarisse Mendoza", module: "Compliance", action: "VERIFY_SSS_2026_15PCT", entity: "Shift Technologies PH Corp." },
        { id: "aud-3", timestamp: "2026-12-12 14:30", actor: "ZKTeco Push Sync", module: "Timekeeping", action: "SYNC_BIOMETRICS", entity: "4 Terminals · 213 Logs" }
      ]
    }
  };
}

export function loadSqlDatabase(liveState) {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SQL_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.employees && parsed.payroll_register) return parsed;
      }
    }
  } catch {}
  return createSeedDatabase(liveState);
}

export function saveSqlDatabase(db) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SQL_DB_KEY, JSON.stringify(db));
    }
  } catch {}
}

function parseLiteral(tok) {
  const s = tok.trim();
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1);
  }
  const num = Number(s);
  return Number.isFinite(num) && s !== "" ? num : s;
}

function evalWhere(row, clause) {
  if (!clause) return true;
  const m = clause.match(/^\s*([a-zA-Z0-9_]+)\s*(=|!=|<>|>=|<=|>|<|LIKE)\s*(.+)\s*$/i);
  if (!m) return true;
  const [, col, opRaw, valRaw] = m;
  const op = opRaw.toUpperCase();
  const left = row[col];
  const right = parseLiteral(valRaw);
  if (op === "=") return String(left).toLowerCase() === String(right).toLowerCase();
  if (op === "!=" || op === "<>") return String(left).toLowerCase() !== String(right).toLowerCase();
  if (op === ">") return Number(left) > Number(right);
  if (op === ">=") return Number(left) >= Number(right);
  if (op === "<") return Number(left) < Number(right);
  if (op === "<=") return Number(left) <= Number(right);
  if (op === "LIKE") {
    const pattern = String(right).replace(/%/g, "").toLowerCase();
    return String(left ?? "").toLowerCase().includes(pattern);
  }
  return true;
}

export function executeSql(db, rawSql) {
  const sql = String(rawSql || "").trim().replace(/;+\s*$/, "");
  if (!sql) return { ok: false, error: "Enter a SQL statement." };

  // CREATE TABLE
  const createMatch = sql.match(/^CREATE\s+TABLE\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)$/i);
  if (createMatch) {
    const tableName = createMatch[1].toLowerCase();
    const cols = createMatch[2].split(",").map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);
    const nextDb = { ...db, [tableName]: { columns: cols, rows: [] } };
    return { ok: true, mutated: true, db: nextDb, columns: ["status"], rows: [{ status: `Created table ${tableName} (${cols.length} columns)` }], message: `Created table ${tableName}.` };
  }

  // INSERT INTO
  const insertMatch = sql.match(/^INSERT\s+INTO\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)$/i);
  if (insertMatch) {
    const tableName = insertMatch[1].toLowerCase();
    const tbl = db[tableName];
    if (!tbl) return { ok: false, error: `Table "${tableName}" not found.` };
    const cols = insertMatch[2].split(",").map((c) => c.trim());
    const vals = insertMatch[3].match(/(?:'[^']*'|"[^"]*"|[^,]+)/g)?.map(parseLiteral) || [];
    const newRow = {};
    tbl.columns.forEach((c) => { newRow[c] = ""; });
    cols.forEach((c, idx) => { newRow[c] = vals[idx] ?? ""; });
    const nextDb = { ...db, [tableName]: { ...tbl, rows: [newRow, ...tbl.rows] } };
    return { ok: true, mutated: true, db: nextDb, columns: tbl.columns, rows: [newRow], message: `Inserted 1 row into ${tableName}.` };
  }

  // DELETE FROM
  const delMatch = sql.match(/^DELETE\s+FROM\s+([a-zA-Z0-9_]+)(?:\s+WHERE\s+(.+))?$/i);
  if (delMatch) {
    const tableName = delMatch[1].toLowerCase();
    const tbl = db[tableName];
    if (!tbl) return { ok: false, error: `Table "${tableName}" not found.` };
    const kept = delMatch[2] ? tbl.rows.filter((r) => !evalWhere(r, delMatch[2])) : [];
    const removed = tbl.rows.length - kept.length;
    const nextDb = { ...db, [tableName]: { ...tbl, rows: kept } };
    return { ok: true, mutated: true, db: nextDb, columns: ["deleted"], rows: [{ deleted: removed }], message: `Deleted ${removed} row(s) from ${tableName}.` };
  }

  // SELECT
  const selMatch = sql.match(/^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z0-9_]+)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([a-zA-Z0-9_]+))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i);
  if (!selMatch) {
    return { ok: false, error: "Unsupported SQL syntax. Use SELECT, INSERT INTO, DELETE FROM, or CREATE TABLE." };
  }
  const [, selectPart, tableRaw, wherePart, groupByCol, orderCol, orderDir, limitRaw] = selMatch;
  const tableName = tableRaw.toLowerCase();
  const tbl = db[tableName];
  if (!tbl) return { ok: false, error: `Table "${tableName}" does not exist.` };

  let rows = tbl.rows.filter((r) => evalWhere(r, wherePart));
  let columns = [];

  if (groupByCol) {
    const groups = new Map();
    rows.forEach((r) => {
      const k = r[groupByCol] ?? "Unknown";
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    });
    const specs = selectPart.split(",").map((s) => s.trim());
    rows = Array.from(groups.entries()).map(([k, list]) => {
      const out = {};
      specs.forEach((sp) => {
        const aliasMatch = sp.match(/^(.+?)\s+AS\s+([a-zA-Z0-9_]+)$/i);
        const expr = aliasMatch ? aliasMatch[1].trim() : sp;
        const alias = aliasMatch ? aliasMatch[2].trim() : expr;
        if (/^COUNT\(\*\)$/i.test(expr)) out[alias] = list.length;
        else if (/^SUM\(([a-zA-Z0-9_]+)\)$/i.test(expr)) {
          const col = expr.match(/^SUM\(([a-zA-Z0-9_]+)\)$/i)[1];
          out[alias] = Math.round(list.reduce((s, x) => s + (Number(x[col]) || 0), 0) * 100) / 100;
        } else if (/^AVG\(([a-zA-Z0-9_]+)\)$/i.test(expr)) {
          const col = expr.match(/^AVG\(([a-zA-Z0-9_]+)\)$/i)[1];
          out[alias] = Math.round((list.reduce((s, x) => s + (Number(x[col]) || 0), 0) / list.length) * 100) / 100;
        } else {
          out[alias] = k;
        }
      });
      return out;
    });
    columns = rows[0] ? Object.keys(rows[0]) : specs;
  } else {
    columns = selectPart.trim() === "*" ? tbl.columns : selectPart.split(",").map((c) => c.trim());
    rows = rows.map((r) => {
      const out = {};
      columns.forEach((c) => { out[c] = r[c]; });
      return out;
    });
  }

  if (orderCol) {
    const dir = (orderDir || "ASC").toUpperCase() === "DESC" ? -1 : 1;
    rows = [...rows].sort((a, b) => {
      const av = a[orderCol];
      const bv = b[orderCol];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    });
  }
  if (limitRaw) rows = rows.slice(0, Number(limitRaw));

  return { ok: true, mutated: false, db, columns, rows, message: `Returned ${rows.length} row(s).` };
}

export function exportFullSqlDump(db) {
  const lines = [
    "-- Shift OS · Full Relational SQL Database Export",
    `-- Exported: ${new Date().toISOString()}`,
    "-- Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.",
    ""
  ];
  Object.entries(db).forEach(([table, spec]) => {
    lines.push(`CREATE TABLE IF NOT EXISTS ${table} (${spec.columns.join(", ")});`);
    spec.rows.forEach((r) => {
      const vals = spec.columns.map((c) => {
        const v = r[c];
        return typeof v === "number" ? v : `'${String(v ?? "").replace(/'/g, "''")}'`;
      });
      lines.push(`INSERT INTO ${table} (${spec.columns.join(", ")}) VALUES (${vals.join(", ")});`);
    });
    lines.push("");
  });
  return lines.join("\n");
}
