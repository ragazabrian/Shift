import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import React from "react";
import { renderToString } from "react-dom/server";

import App from "../App.jsx";
import PayrollHub from "../components/PayrollHub.jsx";
import ThirteenthAndLoansHub from "../components/ThirteenthAndLoansHub.jsx";
import StatutoryComplianceHub from "../components/StatutoryComplianceHub.jsx";
import AttendanceAndBundyHub from "../components/AttendanceAndBundyHub.jsx";
import ShiftRosterHub from "../components/ShiftRosterHub.jsx";
import ApprovalsAndLeavesHub from "../components/ApprovalsAndLeavesHub.jsx";
import EmployeeDirectoryHub from "../components/EmployeeDirectoryHub.jsx";
import EmployeeSelfServiceHub from "../components/EmployeeSelfServiceHub.jsx";
import OrganizationPolicyHub from "../components/OrganizationPolicyHub.jsx";
import ShiftCopilot from "../components/ShiftCopilot.jsx";
import ShiftSqlStudio from "../components/ShiftSqlStudio.jsx";
import PayslipGeneratorHub from "../components/PayslipGeneratorHub.jsx";
import FilingsSuiteHub from "../components/FilingsSuiteHub.jsx";
import HrRecordsSuiteHub from "../components/HrRecordsSuiteHub.jsx";
import PreferencesAndDocsHub from "../components/PreferencesAndDocsHub.jsx";
import { createSeedDatabase, executeSql } from "../services/shiftSqlEngine.js";

import {
  computeBirWithholdingTax,
  computeEmployeePayroll,
  computePagIbig,
  computePhilHealth,
  computeSSS,
  computeThirteenthMonth
} from "../services/phPayrollEngine.js";
import {
  COMPANIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DTR_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_LOANS,
  INITIAL_REQUESTS,
  INITIAL_ROSTER
} from "../data/shiftData.js";

describe("Shift Philippine Payroll & Statutory Engine", () => {
  it("computes 2025/2026 SSS 15% table accurately with MSC ceiling at ₱35,000", () => {
    const low = computeSSS(10000);
    expect(low.msc).toBe(10000);
    expect(low.ee).toBe(500);
    expect(low.er).toBe(1000);
    expect(low.ec).toBe(10);

    const high = computeSSS(95000);
    expect(high.msc).toBe(35000);
    expect(high.ee).toBe(1750);
    expect(high.er).toBe(3500);
    expect(high.ec).toBe(30);
  });

  it("computes PhilHealth 5% with ₱10,000 floor and ₱100,000 ceiling", () => {
    const mid = computePhilHealth(50000);
    expect(mid.total).toBe(2500);
    expect(mid.ee).toBe(1250);
    expect(mid.er).toBe(1250);

    const capped = computePhilHealth(185000);
    expect(capped.basis).toBe(100000);
    expect(capped.total).toBe(5000);
  });

  it("computes Pag-IBIG 2% EE + 2% ER capped at ₱10,000 MFS plus MP2", () => {
    const hdmf = computePagIbig(45000, 1000);
    expect(hdmf.mandatoryEe).toBe(200);
    expect(hdmf.er).toBe(200);
    expect(hdmf.mp2).toBe(1000);
    expect(hdmf.ee).toBe(1200);
  });

  it("computes BIR TRAIN Law withholding tax brackets accurately", () => {
    expect(computeBirWithholdingTax(10000, "semi-monthly")).toBe(0);
    expect(computeBirWithholdingTax(20000, "semi-monthly")).toBeGreaterThan(1000);
    expect(computeBirWithholdingTax(20833, "monthly")).toBe(0);
  });

  it("computes full employee payslip and 13th-month pay with ₱90k tax-exempt cap", () => {
    const slip = computeEmployeePayroll(INITIAL_EMPLOYEES[0], { otHours: 4 }, "semi-monthly");
    expect(slip.netPay).toBeGreaterThan(0);
    expect(slip.netPay).toBeLessThan(slip.grossPay);

    const thirteenth = computeThirteenthMonth(INITIAL_EMPLOYEES[0], 12);
    expect(thirteenth.thirteenthMonth).toBe(185000);
    expect(thirteenth.taxExemptPortion).toBe(90000);
    expect(thirteenth.taxableExcess).toBe(95000);
  });

  it("handles UAT edge cases: never returns negative net pay and computes 10% consultant EWT", () => {
    const extremeLate = computeEmployeePayroll(INITIAL_EMPLOYEES[6], { lateMins: 99999 }, "semi-monthly");
    expect(extremeLate.netPay).toBeGreaterThanOrEqual(0);

    const consultant = INITIAL_EMPLOYEES.find((e) => e.employmentType === "Consultant");
    const cSlip = computeEmployeePayroll(consultant, {}, "semi-monthly");
    expect(cSlip.withholdingTax).toBe(3600); // 10% of 36,000 semi-monthly
  });
});

describe("Shift OS React SSR Render Smoke Suite", () => {
  it("renders <App /> and all 10 Shift modules without runtime errors", () => {
    const htmlApp = renderToString(React.createElement(App));
    expect(htmlApp).toContain("Shift OS");
    expect(htmlApp).toContain("BUNDY CLOCK");
    expect(htmlApp).toContain("CALENDAR");
    expect(htmlApp).toContain("ANNOUNCEMENTS");
    expect(htmlApp).toContain("PENDING TIMELOG");
    expect(htmlApp).toContain("Payroll by Period");
    expect(htmlApp).toContain("Waiting for You");
    expect(htmlApp).not.toContain("Branch Weather");

    const payrollHtml = renderToString(React.createElement(PayrollHub, {
      employees: INITIAL_EMPLOYEES,
      activeCompany: COMPANIES[0],
      payFrequency: "semi-monthly",
      onChangeFrequency: () => { },
      cutoffLabel: "Dec 01 - Dec 15, 2026",
      onChangeCutoff: () => { },
      adjustments: {},
      onUpdateAdjustment: () => { },
      onResetAdjustments: () => { },
      runStatus: "Draft",
      onToggleLockRun: () => { }
    }));
    expect(payrollHtml).toContain("Net Bank Disbursement");
    expect(payrollHtml).toContain("Total Cost to Company");
    expect(payrollHtml).toContain("1. DTR &amp; Biometrics");
    expect(payrollHtml).toContain("shift-table-totals");
    expect(payrollHtml).toContain("ER Statutory:");
    expect(payrollHtml).toContain('aria-label="Search employees in payroll register"');

    const lockedHtml = renderToString(React.createElement(PayrollHub, {
      employees: INITIAL_EMPLOYEES,
      activeCompany: COMPANIES[0],
      payFrequency: "semi-monthly",
      onChangeFrequency: () => { },
      cutoffLabel: "Dec 01 - Dec 15, 2026",
      onChangeCutoff: () => { },
      adjustments: {},
      onUpdateAdjustment: () => { },
      onResetAdjustments: () => { },
      runStatus: "Approved",
      onToggleLockRun: () => { }
    }));
    expect(lockedHtml).toContain("Pay Run Locked");
    expect(lockedHtml).toContain("Release Payslips to ESS");

    expect(renderToString(React.createElement(ThirteenthAndLoansHub, {
      employees: INITIAL_EMPLOYEES,
      loans: INITIAL_LOANS,
      onAddLoan: () => { },
      onRecordLoanPayment: () => { }
    }))).toContain("13th-Month");

    expect(renderToString(React.createElement(StatutoryComplianceHub, {
      employees: INITIAL_EMPLOYEES,
      activeCompany: COMPANIES[0]
    }))).toContain("BIR Form 1601-C");

    expect(renderToString(React.createElement(AttendanceAndBundyHub, {
      dtrLogs: INITIAL_DTR_LOGS,
      onClockAction: () => { },
      onVerifyDtr: () => { }
    }))).toContain("Daily Time Record");

    expect(renderToString(React.createElement(ShiftRosterHub, {
      employees: INITIAL_EMPLOYEES,
      roster: INITIAL_ROSTER,
      onUpdateShift: () => { },
      onBulkAssign: () => { }
    }))).toContain("Weekly Shift Roster");

    expect(renderToString(React.createElement(ApprovalsAndLeavesHub, {
      employees: INITIAL_EMPLOYEES,
      requests: INITIAL_REQUESTS,
      onActRequest: () => { },
      onFileRequest: () => { }
    }))).toContain("Centralized Approval Queue");

    expect(renderToString(React.createElement(EmployeeDirectoryHub, {
      employees: INITIAL_EMPLOYEES,
      companies: COMPANIES,
      onAddEmployee: () => { },
      onUpdateEmployee: () => { }
    }))).toContain("Brian Jess Ragaza");

    expect(renderToString(React.createElement(EmployeeSelfServiceHub, {
      employees: INITIAL_EMPLOYEES,
      loans: INITIAL_LOANS,
      requests: INITIAL_REQUESTS,
      announcements: INITIAL_ANNOUNCEMENTS,
      onAcknowledgeAnnouncement: () => { },
      onFileRequest: () => { },
      onClockAction: () => { }
    }))).toContain("Shift ESS");

    expect(renderToString(React.createElement(OrganizationPolicyHub, {
      companies: COMPANIES,
      employees: INITIAL_EMPLOYEES,
      activeCompanyId: "ALL",
      onSelectCompany: () => { },
      policy: { graceMins: 15, workDaysFactor: 261, riceSubsidy: 2000 },
      onUpdatePolicy: () => { }
    }))).toContain("Shift Technologies PH Corp.");

    expect(renderToString(React.createElement(ShiftCopilot, {
      employees: INITIAL_EMPLOYEES,
      requests: INITIAL_REQUESTS,
      cutoffLabel: "Dec 01 - Dec 15, 2026"
    }))).toContain("Shift AI Copilot");

    const sqlHtml = renderToString(React.createElement(ShiftSqlStudio, {
      liveState: { employees: INITIAL_EMPLOYEES, dtrLogs: INITIAL_DTR_LOGS, requests: INITIAL_REQUESTS, loans: INITIAL_LOANS, announcements: INITIAL_ANNOUNCEMENTS }
    }));
    expect(sqlHtml).toContain("payroll_register");
    expect(sqlHtml).toContain("audit_trail");

    const seed = createSeedDatabase();
    const res = executeSql(seed, "SELECT department, COUNT(*) AS staff_count FROM employees GROUP BY department;");
    expect(res.ok).toBe(true);
    expect(res.rows.length).toBeGreaterThan(0);

    expect(renderToString(React.createElement(PayslipGeneratorHub, { employees: INITIAL_EMPLOYEES, activeCompany: COMPANIES[0] }))).toContain("PAY PERIOD");
    expect(renderToString(React.createElement(FilingsSuiteHub, { employees: INITIAL_EMPLOYEES, requests: INITIAL_REQUESTS, onFileRequest: () => {}, onActRequest: () => {} }))).toContain("All Filings");
    expect(renderToString(React.createElement(HrRecordsSuiteHub, { dtrLogs: INITIAL_DTR_LOGS }))).toContain("Daily Schedule");
    expect(renderToString(React.createElement(PreferencesAndDocsHub, { mode: "preferences" }))).toContain("My filings");
    expect(renderToString(React.createElement(PreferencesAndDocsHub, { mode: "documents" }))).toContain("Employee Handbook 2026");
  });
});

describe("Shift OS Brand & Design System Integrity Gates", () => {
  it("contains zero third-party competitor names, zero em-dashes, and zero localhost URLs", () => {
    const srcDir = path.resolve(process.cwd(), "src");
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") walk(full);
        } else if (/\.(js|jsx)$/.test(entry.name)) {
          files.push(full);
        }
      }
    };
    walk(srcDir);

    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      expect(text, `Competitor brand leak in ${file}`).not.toMatch(/Hier\s*Payroll|Empleyado|\bDeel\b/i);
      expect(text, `Em-dash found in ${file}`).not.toContain("\u2014");
      expect(text, `Localhost URL found in ${file}`).not.toMatch(/localhost:\d+/);
    }

    const shiftCss = fs.readFileSync(path.resolve(process.cwd(), "src/styles/shift.css"), "utf8");
    expect(shiftCss, "Undefined --shift-* token leak in shift.css").not.toMatch(/var\(--shift-/);
    expect(shiftCss, "Leftover yellow/purple/serif token in shift.css").not.toMatch(/ffe27c|ffcf25|faaf00|Bagoss|Barlow|Fraunces/i);
    expect(shiftCss, "Heavy bold weight in shift.css").not.toMatch(/font-weight:\s*(700|800|900|bold)/i);
    const opens = (shiftCss.match(/\{/g) || []).length;
    const closes = (shiftCss.match(/\}/g) || []).length;
    expect(opens).toBe(closes);
  });
});
