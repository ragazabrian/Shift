/* Shift OS · Unified Philippine Payroll, HRIS, Timekeeping, Shift Scheduling & ESS Platform
 * Built on the Brix Apple-Native Design System (Borderless 26px Cards · Sovereign Blue #296ef1 · Inter)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Briefcase01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Chart01Icon,
  CheckListIcon,
  Clock01Icon,
  File01Icon,
  Home01Icon,
  Layers01Icon,
  Moon02Icon,
  SidebarLeft01Icon,
  SlidersHorizontalIcon,
  SparklesIcon,
  Sun01Icon,
  Tick02Icon,
  UserCircleIcon
} from "@hugeicons/core-free-icons";

import CircleFlag from "./components/CircleFlag.jsx";
import PayrollHub from "./components/PayrollHub.jsx";
import ThirteenthAndLoansHub from "./components/ThirteenthAndLoansHub.jsx";
import StatutoryComplianceHub from "./components/StatutoryComplianceHub.jsx";
import AttendanceAndBundyHub from "./components/AttendanceAndBundyHub.jsx";
import ShiftRosterHub from "./components/ShiftRosterHub.jsx";
import ApprovalsAndLeavesHub from "./components/ApprovalsAndLeavesHub.jsx";
import EmployeeDirectoryHub from "./components/EmployeeDirectoryHub.jsx";
import EmployeeSelfServiceHub from "./components/EmployeeSelfServiceHub.jsx";
import OrganizationPolicyHub from "./components/OrganizationPolicyHub.jsx";
import ShiftCopilot from "./components/ShiftCopilot.jsx";

import {
  COMPANIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DTR_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_LOANS,
  INITIAL_REQUESTS,
  INITIAL_ROSTER
} from "./data/shiftData.js";
import { computeEmployeePayroll, computeThirteenthMonth, fmtPhp } from "./services/phPayrollEngine.js";

const NAV_GROUPS = [
  {
    id: "workspace",
    label: "Workspace",
    icon: Home01Icon,
    items: [
      { id: "overview", label: "Overview" },
      { id: "ess", label: "Employee Self-Service" }
    ]
  },
  {
    id: "payroll-suite",
    label: "Payroll & Compliance",
    icon: Chart01Icon,
    items: [
      { id: "payroll", label: "Payroll Processing" },
      { id: "thirteenth-loans", label: "13th-Month & Loans" },
      { id: "compliance", label: "BIR & Gov Compliance" }
    ]
  },
  {
    id: "time-shifts",
    label: "Time & Shifts",
    icon: Clock01Icon,
    items: [
      { id: "attendance", label: "Web-Bundy & DTR" },
      { id: "shifts", label: "Shift Scheduling" },
      { id: "approvals", label: "Leaves & OT Approvals" }
    ]
  },
  {
    id: "people-hris",
    label: "People & HRIS",
    icon: Briefcase01Icon,
    items: [
      { id: "employees", label: "Employee 201 Files" },
      { id: "organization", label: "Companies & Policies" }
    ]
  }
];

const PAGE_META = {
  overview: { title: "Good day, Brian", sub: "Live Philippine payroll readiness, biometric attendance, shift coverage, and statutory compliance across your entities." },
  ess: { title: "Employee Self-Service (ESS)", sub: "Mobile & web self-service portal for geo-tagged time-in, leave/OT filing, digital payslips, loan tracking, and announcements." },
  payroll: { title: "Payroll Processing & Disbursement", sub: "Automated Philippine payroll computation (SSS 15%, PhilHealth 5%, Pag-IBIG, TRAIN Law WTax, DOLE OT/ND) and bank payout rails." },
  "thirteenth-loans": { title: "13th-Month Pay & Loan Monitoring", sub: "PD 851 13th-month pay calculator with ₱90,000 BIR tax-exemption checks and automated SSS, Pag-IBIG, and company loan amortization." },
  compliance: { title: "BIR & Government Compliance", sub: "One-click BIR 1601-C, Form 2316, Alphalist, Form 2307 (EWT), SSS R-3, PhilHealth RF-1, and Pag-IBIG MCRF remittance files." },
  attendance: { title: "Web-Bundy, Biometrics & DTR", sub: "Live geo-tagged Web-Bundy clock, ZKTeco/FingerTec biometric sync, and automated Daily Time Record tardiness & OT computation." },
  shifts: { title: "Shift Scheduling & Roster", sub: "Flexible multi-shift scheduling across Morning, Mid, Graveyard (+10% Night Diff), Hybrid Flex, and Rest Day rules." },
  approvals: { title: "Leaves, Overtime & OB Approvals", sub: "Centralized approval workflows for VL, SL, Maternity/Paternity/Solo Parent leaves, OT, Official Business, and Shift Swaps." },
  employees: { title: "Employee 201 Masterfile", sub: "Digital HRIS database for employee profiles, compensation, government IDs, bank accounts, 201 documents, and movement history." },
  organization: { title: "Multi-Company Entities & Policies", sub: "Manage multiple Philippine legal entities, RDO registrations, department cost centers, and configurable payroll rules." }
};

function safeLoad(key, fallback) {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") || "dark";
    }
    return "dark";
  });
  const [activeNav, setActiveNav] = useState("overview");
  const [subnavOpen, setSubnavOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 1024 : true));
  const [activeCompanyId, setActiveCompanyId] = useState("ALL");
  const [payFrequency, setPayFrequency] = useState("semi-monthly");
  const [cutoffLabel, setCutoffLabel] = useState("Dec 01 - Dec 15, 2026");
  const [runStatus, setRunStatus] = useState("Draft");
  const [toast, setToast] = useState("");
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  const [employees, setEmployees] = useState(() => safeLoad("shift_employees_v1", INITIAL_EMPLOYEES));
  const [dtrLogs, setDtrLogs] = useState(() => safeLoad("shift_dtr_v1", INITIAL_DTR_LOGS));
  const [requests, setRequests] = useState(() => safeLoad("shift_requests_v1", INITIAL_REQUESTS));
  const [loans, setLoans] = useState(() => safeLoad("shift_loans_v1", INITIAL_LOANS));
  const [roster, setRoster] = useState(() => safeLoad("shift_roster_v1", INITIAL_ROSTER));
  const [announcements, setAnnouncements] = useState(() => safeLoad("shift_ann_v1", INITIAL_ANNOUNCEMENTS));
  const [adjustments, setAdjustments] = useState(() => safeLoad("shift_adj_v1", {}));
  const [policy, setPolicy] = useState(() => safeLoad("shift_policy_v1", { graceMins: 15, workDaysFactor: 261, riceSubsidy: 2000 }));

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
    try {
      localStorage.setItem("shift_theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem("shift_employees_v1", JSON.stringify(employees));
      localStorage.setItem("shift_dtr_v1", JSON.stringify(dtrLogs));
      localStorage.setItem("shift_requests_v1", JSON.stringify(requests));
      localStorage.setItem("shift_loans_v1", JSON.stringify(loans));
      localStorage.setItem("shift_roster_v1", JSON.stringify(roster));
      localStorage.setItem("shift_ann_v1", JSON.stringify(announcements));
      localStorage.setItem("shift_adj_v1", JSON.stringify(adjustments));
      localStorage.setItem("shift_policy_v1", JSON.stringify(policy));
    } catch {}
  }, [employees, dtrLogs, requests, loans, roster, announcements, adjustments, policy]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  };

  const visibleEmployees = useMemo(
    () => (activeCompanyId === "ALL" ? employees : employees.filter((e) => e.companyId === activeCompanyId)),
    [employees, activeCompanyId]
  );

  const activeCompany = useMemo(
    () => COMPANIES.find((c) => c.id === activeCompanyId) || null,
    [activeCompanyId]
  );

  const activeGroup = useMemo(
    () => NAV_GROUPS.find((g) => g.items.some((i) => i.id === activeNav)) || NAV_GROUPS[0],
    [activeNav]
  );

  const overviewStats = useMemo(() => {
    const slips = visibleEmployees.map((e) => computeEmployeePayroll(e, adjustments[e.id] || {}, payFrequency));
    const netPayroll = slips.reduce((s, r) => s + r.netPay, 0);
    const thirteenthPool = visibleEmployees
      .filter((e) => e.employmentType !== "Consultant")
      .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
    const pendingReqs = requests.filter((r) => r.status === "Pending").length;
    return { netPayroll, thirteenthPool, pendingReqs, headcount: visibleEmployees.length };
  }, [visibleEmployees, adjustments, payFrequency, requests]);

  const handleClockAction = ({ action, time, geo }) => {
    setDtrLogs((prev) => [
      {
        id: `dtr-${Date.now()}`,
        employeeId: "emp-001",
        name: "Brian Jess Ragaza",
        date: "2026-12-11",
        shift: "FLX-09",
        timeIn: action === "Time In" ? time : "08:52",
        timeOut: action === "Time Out" ? time : "--:--",
        source: "Web-Bundy",
        geo,
        lateMins: 0,
        otHours: 0,
        status: "Verified"
      },
      ...prev
    ]);
  };

  const pageInfo = PAGE_META[activeNav] || PAGE_META.overview;

  return (
    <div className="brix-app shift-shell">
      {/* Left Icon Rail (Brix Design System) */}
      <aside className="shift-rail">
        <button
          type="button"
          className="shift-brand-badge"
          onClick={() => setActiveNav("overview")}
          title="Shift OS"
          aria-label="Shift OS Home"
          style={{ border: "none", cursor: "pointer" }}
        >
          <svg width="26" height="26" viewBox="0 0 135.87 135.87" fill="none" aria-hidden="true">
            <path d="M67.9352 28.3063V4.2329e-07L77.6189 0V18.995L67.9352 28.3063Z" fill="currentColor" />
            <path d="M58.2514 47.3013V37.9901L67.9352 28.3063L67.9352 56.6126L58.2514 47.3013Z" fill="currentColor" />
            <path d="M95.957 39.9133L115.973 19.8978L122.82 26.7452L109.389 40.1767L95.957 39.9133Z" fill="currentColor" />
            <path d="M75.678 46.4974L82.2621 39.9133H95.957L75.9414 59.9289L75.678 46.4974Z" fill="currentColor" />
            <path d="M107.564 67.9352H135.87V77.6189H116.875L107.564 67.9352Z" fill="currentColor" />
            <path d="M88.569 58.2514H97.8803L107.564 67.9352H79.2577L88.569 58.2514Z" fill="currentColor" />
            <path d="M95.957 95.957L115.973 115.973L109.125 122.82L95.6936 109.389L95.957 95.957Z" fill="currentColor" />
            <path d="M89.3729 75.678L95.957 82.2621V95.957L75.9414 75.9414L89.3729 75.678Z" fill="currentColor" />
            <path d="M67.9352 107.564V135.87H58.2514V116.875L67.9352 107.564Z" fill="currentColor" />
            <path d="M77.6189 88.569V97.8803L67.9352 107.564V79.2577L77.6189 88.569Z" fill="currentColor" />
            <path d="M39.9133 95.957L19.8977 115.973L13.0503 109.125L26.4818 95.6936L39.9133 95.957Z" fill="currentColor" />
            <path d="M60.1923 89.3729L53.6082 95.957H39.9133L59.9289 75.9414L60.1923 89.3729Z" fill="currentColor" />
            <path d="M28.3063 67.9352L3.07813e-07 67.9352L0 58.2514H18.995L28.3063 67.9352Z" fill="currentColor" />
            <path d="M47.3013 77.6189H37.9901L28.3063 67.9352H56.6126L47.3013 77.6189Z" fill="currentColor" />
            <path d="M39.9133 39.9133L19.8978 19.8977L26.7452 13.0503L40.1767 26.4818L39.9133 39.9133Z" fill="currentColor" />
            <path d="M46.4974 60.1923L39.9133 53.6082L39.9133 39.9133L59.9289 59.9289L46.4974 60.1923Z" fill="currentColor" />
          </svg>
        </button>

        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8, flex: 1 }}>
          {NAV_GROUPS.map((g) => {
            const isActive = g.id === activeGroup.id;
            return (
              <button
                key={g.id}
                type="button"
                title={g.label}
                aria-label={g.label}
                onClick={() => {
                  setActiveNav(g.items[0].id);
                  setSubnavOpen(true);
                }}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  border: "none",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: isActive ? "#296ef1" : "transparent",
                  color: isActive ? "#ffffff" : "var(--brix-muted)",
                  transition: "background-color 0.16s ease, color 0.16s ease"
                }}
              >
                <HugeiconsIcon icon={g.icon} size={20} />
              </button>
            );
          })}
        </div>

        {/* Bottom Rail Actions: What's New + Theme Toggle + Avatar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            title="What's New in Shift OS"
            aria-label="What's New"
            onClick={() => setWhatsNewOpen(true)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: "transparent",
              color: "var(--brix-muted)",
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <HugeiconsIcon icon={SparklesIcon} size={18} />
            <span style={{ position: "absolute", top: 7, right: 7, width: 7, height: 7, borderRadius: "50%", background: "#296ef1" }} />
          </button>

          <button
            type="button"
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label="Toggle Theme"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: "transparent",
              color: "var(--brix-muted)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <HugeiconsIcon icon={theme === "dark" ? Sun01Icon : Moon02Icon} size={18} />
          </button>

          <img
            src="./profile-brian.jpg"
            alt="Brian Jess Ragaza"
            style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", cursor: "pointer" }}
            onClick={() => setActiveNav("ess")}
            title="Brian Jess Ragaza · Open Shift ESS"
          />
        </div>
      </aside>

      {/* Sub-Navigation Panel */}
      {subnavOpen && (
        <nav
          className="shift-subnav"
          aria-label="Shift Modules"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px" }}>
            <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>Shift OS</span>
            <button
              type="button"
              onClick={() => setSubnavOpen(false)}
              aria-label="Collapse sidebar"
              style={{ border: "none", background: "transparent", color: "var(--brix-muted)", cursor: "pointer", padding: 4 }}
            >
              <HugeiconsIcon icon={SidebarLeft01Icon} size={16} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, overflowY: "auto" }}>
            {NAV_GROUPS.map((group) => (
              <div key={group.id} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <div style={{ fontSize: 11, fontWeight: 500, color: "var(--brix-muted)", padding: "0 10px 4px", letterSpacing: "0.02em" }}>
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        if (typeof window !== "undefined" && window.innerWidth <= 1024) setSubnavOpen(false);
                      }}
                      style={{
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                        padding: "9px 12px",
                        borderRadius: 12,
                        fontFamily: "inherit",
                        fontSize: 13.5,
                        fontWeight: active ? 500 : 400,
                        background: active ? "#296ef1" : "transparent",
                        color: active ? "#ffffff" : "var(--brix-ink)",
                        transition: "background-color 0.14s ease, color 0.14s ease"
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{ padding: "12px 12px", borderRadius: 18, background: "var(--brix-panel)", fontSize: 11.5, color: "var(--brix-muted)" }}>
            <div style={{ fontWeight: 500, color: "var(--brix-ink)", marginBottom: 2 }}>PH Statutory 2026</div>
            <div>SSS 15% · PhilHealth 5% · TRAIN Law</div>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <div className="shift-main-wrap">
        {/* Top Header Bar */}
        <header className="shift-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {!subnavOpen && (
              <button
                type="button"
                className="brix-btn brix-btn--ghost brix-btn--sm"
                onClick={() => setSubnavOpen(true)}
                aria-label="Open sidebar"
              >
                <HugeiconsIcon icon={SidebarLeft01Icon} size={16} />
              </button>
            )}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <CircleFlag code="PH" size={18} />
              <select
                className="shift-select"
                value={activeCompanyId}
                onChange={(e) => setActiveCompanyId(e.target.value)}
                aria-label="Select Company Entity"
              >
                <option value="ALL">All Shift Entities ({COMPANIES.length} PH Corps)</option>
                {COMPANIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setActiveNav("attendance")}>
              <HugeiconsIcon icon={Clock01Icon} size={14} /> Web-Bundy
            </button>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => setActiveNav("payroll")}>
              <HugeiconsIcon icon={Chart01Icon} size={14} /> Run Payroll
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="shift-main">
          <div style={{ marginBottom: 18 }}>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em" }}>{pageInfo.title}</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "var(--brix-muted)" }}>{pageInfo.sub}</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {activeNav === "overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div className="shift-kpi-strip">
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => setActiveNav("payroll")}>
                      <span className="shift-kpi-label">Next Cutoff Net Payroll</span>
                      <span className="shift-kpi-value">{fmtPhp(overviewStats.netPayroll)}</span>
                      <span className="shift-kpi-sub">{cutoffLabel} · {runStatus}</span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => setActiveNav("employees")}>
                      <span className="shift-kpi-label">Active Workforce (201)</span>
                      <span className="shift-kpi-value">{overviewStats.headcount}</span>
                      <span className="shift-kpi-sub">BGC HQ · Cebu IT Park · Davao Hub</span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => setActiveNav("approvals")}>
                      <span className="shift-kpi-label">Pending Approvals</span>
                      <span className="shift-kpi-value">{overviewStats.pendingReqs}</span>
                      <span className="shift-kpi-sub">Leaves, OT, Time Corrections &amp; Swaps</span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => setActiveNav("thirteenth-loans")}>
                      <span className="shift-kpi-label">13th-Month Pay Pool</span>
                      <span className="shift-kpi-value">{fmtPhp(overviewStats.thirteenthPool)}</span>
                      <span className="shift-kpi-sub">PD 851 · Release Dec 15, 2026</span>
                    </div>
                  </div>

                  {/* Quick Feature Navigation Grid */}
                  <div className="shift-grid-3">
                    {[
                      { id: "payroll", tag: "Payroll Engine", title: "Automated PH Payroll & Bank Rails", desc: "Real-time SSS 15%, PhilHealth 5%, Pag-IBIG, TRAIN Law WTax, DOLE OT/ND, and BPI/BDO/UnionBank CSV payouts." },
                      { id: "attendance", tag: "Timekeeping", title: "Web-Bundy Geo-Clock & Biometrics", desc: "Live browser & mobile geo-tagged clock-in, ZKTeco/FingerTec terminal sync, and automated DTR computation." },
                      { id: "shifts", tag: "Scheduling", title: "Multi-Shift Roster Matrix", desc: "Assign Morning, Mid, Graveyard (+10% ND), Hybrid Flex, and Rest Day schedules across all branches." },
                      { id: "compliance", tag: "Statutory", title: "BIR 1601-C, 2316, Alphalist & 2307", desc: "Generate audit-ready BIR tax returns, SSS R-3, PhilHealth RF-1, and Pag-IBIG MCRF remittance files." },
                      { id: "employees", tag: "Core HRIS", title: "Digital Employee 201 Masterfile", desc: "Centralized personnel profiles, government IDs, bank details, 201 document vault, and movement history." },
                      { id: "ess", tag: "Self-Service", title: "Shift ESS Mobile & Web Portal", desc: "Empower staff to punch in, file leaves/OT/OB, view digital payslips, track loans, and read announcements." }
                    ].map((card) => (
                      <article
                        key={card.id}
                        className="brix-card"
                        style={{ gap: 8, cursor: "pointer" }}
                        onClick={() => setActiveNav(card.id)}
                      >
                        <span className="shift-pill shift-pill--blue" style={{ width: "fit-content" }}>{card.tag}</span>
                        <h3 style={{ margin: "2px 0 0", fontSize: 15.5, fontWeight: 600 }}>{card.title}</h3>
                        <p style={{ margin: 0, fontSize: 12.5, color: "var(--brix-muted)", lineHeight: 1.5 }}>{card.desc}</p>
                      </article>
                    ))}
                  </div>

                  <ShiftCopilot employees={visibleEmployees} requests={requests} cutoffLabel={cutoffLabel} />
                </div>
              )}

              {activeNav === "payroll" && (
                <PayrollHub
                  employees={visibleEmployees}
                  activeCompany={activeCompany}
                  payFrequency={payFrequency}
                  onChangeFrequency={setPayFrequency}
                  cutoffLabel={cutoffLabel}
                  onChangeCutoff={setCutoffLabel}
                  adjustments={adjustments}
                  onUpdateAdjustment={(empId, patch) =>
                    setAdjustments((prev) => ({ ...prev, [empId]: { ...(prev[empId] || {}), ...patch } }))
                  }
                  runStatus={runStatus}
                  onToggleLockRun={() => {
                    const next = runStatus === "Approved" ? "Draft" : "Approved";
                    setRunStatus(next);
                    notify(next === "Approved" ? "Pay run approved and locked for disbursement." : "Pay run reopened for adjustments.");
                  }}
                  onNotify={notify}
                />
              )}

              {activeNav === "thirteenth-loans" && (
                <ThirteenthAndLoansHub
                  employees={visibleEmployees}
                  loans={loans}
                  onAddLoan={(ln) => setLoans((prev) => [ln, ...prev])}
                  onRecordLoanPayment={(id) => {
                    setLoans((prev) =>
                      prev.map((l) =>
                        l.id === id ? { ...l, remaining: Math.max(0, l.remaining - Math.round(l.monthlyAmort / 2)) } : l
                      )
                    );
                    notify("Posted semi-monthly loan amortization deduction.");
                  }}
                  onNotify={notify}
                />
              )}

              {activeNav === "compliance" && (
                <StatutoryComplianceHub
                  employees={visibleEmployees}
                  activeCompany={activeCompany}
                  onNotify={notify}
                />
              )}

              {activeNav === "attendance" && (
                <AttendanceAndBundyHub
                  dtrLogs={dtrLogs}
                  onClockAction={handleClockAction}
                  onVerifyDtr={(id) => {
                    setDtrLogs((prev) => prev.map((l) => (l.id === id ? { ...l, status: "Verified" } : l)));
                    notify("DTR entry verified and synced to payroll.");
                  }}
                  onSyncBiometrics={() => {}}
                  onNotify={notify}
                />
              )}

              {activeNav === "shifts" && (
                <ShiftRosterHub
                  employees={visibleEmployees}
                  roster={roster}
                  onUpdateShift={(empId, dayIdx, shiftId) => {
                    setRoster((prev) => {
                      const cur = [...(prev[empId] || ["am", "am", "am", "am", "am", "rd", "rd"])];
                      cur[dayIdx] = shiftId;
                      return { ...prev, [empId]: cur };
                    });
                  }}
                  onBulkAssign={(dept, tplId) => {
                    setRoster((prev) => {
                      const next = { ...prev };
                      visibleEmployees
                        .filter((e) => e.department === dept)
                        .forEach((e) => {
                          next[e.id] = [tplId, tplId, tplId, tplId, tplId, "rd", "rd"];
                        });
                      return next;
                    });
                  }}
                  onNotify={notify}
                />
              )}

              {activeNav === "approvals" && (
                <ApprovalsAndLeavesHub
                  employees={visibleEmployees}
                  requests={requests}
                  onActRequest={(id, status) => {
                    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
                    notify(`Marked request as ${status}.`);
                  }}
                  onFileRequest={(req) => setRequests((prev) => [req, ...prev])}
                  onNotify={notify}
                />
              )}

              {activeNav === "employees" && (
                <EmployeeDirectoryHub
                  employees={visibleEmployees}
                  companies={COMPANIES}
                  onAddEmployee={(emp) => setEmployees((prev) => [emp, ...prev])}
                  onUpdateEmployee={(id, patch) =>
                    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
                  }
                  onNotify={notify}
                />
              )}

              {activeNav === "ess" && (
                <EmployeeSelfServiceHub
                  employees={visibleEmployees}
                  loans={loans}
                  requests={requests}
                  announcements={announcements}
                  onAcknowledgeAnnouncement={(id) =>
                    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)))
                  }
                  onFileRequest={(req) => setRequests((prev) => [req, ...prev])}
                  onClockAction={handleClockAction}
                  onNotify={notify}
                />
              )}

              {activeNav === "organization" && (
                <OrganizationPolicyHub
                  companies={COMPANIES}
                  employees={employees}
                  activeCompanyId={activeCompanyId}
                  onSelectCompany={setActiveCompanyId}
                  policy={policy}
                  onUpdatePolicy={(patch) => setPolicy((prev) => ({ ...prev, ...patch }))}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <footer style={{ marginTop: 32, paddingTop: 14, fontSize: 12, color: "var(--brix-muted)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span>Shift OS · Philippine Payroll, HRIS &amp; Workforce Platform</span>
            <span>Copyright &copy; 2026 Brian Jess Ragaza. All Rights Reserved.</span>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="shift-mobile-bar" aria-label="Mobile Navigation">
        {[
          { id: "overview", label: "Overview", icon: Home01Icon },
          { id: "payroll", label: "Payroll", icon: Chart01Icon },
          { id: "attendance", label: "Bundy", icon: Clock01Icon },
          { id: "employees", label: "201", icon: Briefcase01Icon },
          { id: "ess", label: "ESS", icon: UserCircleIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`shift-mobile-tab ${activeNav === tab.id ? "is-active" : ""}`}
            onClick={() => setActiveNav(tab.id)}
          >
            <HugeiconsIcon icon={tab.icon} size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* What's New Drawer (Portaled to document.body) */}
      {whatsNewOpen && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setWhatsNewOpen(false); }}
        >
          <div className="brix-drawer">
            <div className="brix-drawer__head">
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>What&apos;s New in Shift OS</h3>
                <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--brix-muted)" }}>Release Notes · v1.0 Sovereign Launch</p>
              </div>
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setWhatsNewOpen(false)}>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
            <div className="brix-drawer__body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { v: "v1.0", tag: "Payroll", title: "2026 Philippine Statutory Engine Live", desc: "Full SSS 15% (MSC ₱35k), PhilHealth 5%, Pag-IBIG ₱10k MFS, TRAIN Law withholding tax, and bank payout CSV rails." },
                { v: "v1.0", tag: "Time & Shifts", title: "Web-Bundy Geo-Clock & Biometric Push Sync", desc: "Real-time browser/mobile geo-tagged clock-ins, ZKTeco/FingerTec terminal monitoring, and weekly shift roster matrix." },
                { v: "v1.0", tag: "HRIS & ESS", title: "Employee 201 Masterfile & Self-Service Portal", desc: "Centralized 201 files, multi-company entity switching, online leave/OT/OB filings, digital payslips, and announcements." }
              ].map((n, i) => (
                <div key={i} style={{ padding: "12px 14px", borderRadius: 18, background: "var(--brix-surface-2)" }}>
                  <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                    <span className="shift-pill shift-pill--blue">{n.v}</span>
                    <span className="shift-pill shift-pill--muted">{n.tag}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{n.title}</div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "var(--brix-muted)", lineHeight: 1.5 }}>{n.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 22,
            right: 22,
            zIndex: 9999,
            background: "#296ef1",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 500,
            display: "inline-flex",
            alignItems: "center",
            gap: 8
          }}
        >
          <HugeiconsIcon icon={Tick02Icon} size={14} /> {toast}
        </div>
      )}
    </div>
  );
}
