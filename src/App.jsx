/* Shift OS · Unified Philippine Payroll, HRIS, Timekeeping, Shift Scheduling & ESS Platform
 * Built 1:1 on the Brix Apple-Native Design System (.brix-shell · .brix-rail · .brix-subnav · .brix-topbar)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Alert02Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  Chart01Icon,
  Clock01Icon,
  Home01Icon,
  Moon02Icon,
  Search01Icon,
  SidebarLeft01Icon,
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

const SHIFT_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 };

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

const ALL_PAGES = NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, groupLabel: g.label, groupId: g.id })));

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

function BrixStarburstLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 135.87 135.87" fill="none" aria-hidden="true">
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
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") || "dark";
    }
    return "dark";
  });
  const [activeNav, setActiveNav] = useState("overview");
  const [navHistory, setNavHistory] = useState(["overview"]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [subnavOpen, setSubnavOpen] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 1024 : true));
  const [activeCompanyId, setActiveCompanyId] = useState("ALL");
  const [payFrequency, setPayFrequency] = useState("semi-monthly");
  const [cutoffLabel, setCutoffLabel] = useState("Dec 01 - Dec 15, 2026");
  const [runStatus, setRunStatus] = useState("Draft");
  const [toast, setToast] = useState("");
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [whatsNewSeen, setWhatsNewSeen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [contentScrolled, setContentScrolled] = useState(false);
  const [liveTime, setLiveTime] = useState("14:35:00");
  const [clockedIn, setClockedIn] = useState(true);
  const contentRef = useRef(null);

  const [employees, setEmployees] = useState(() => safeLoad("shift_employees_v1", INITIAL_EMPLOYEES));
  const [dtrLogs, setDtrLogs] = useState(() => safeLoad("shift_dtr_v1", INITIAL_DTR_LOGS));
  const [requests, setRequests] = useState(() => safeLoad("shift_requests_v1", INITIAL_REQUESTS));
  const [loans, setLoans] = useState(() => safeLoad("shift_loans_v1", INITIAL_LOANS));
  const [roster, setRoster] = useState(() => safeLoad("shift_roster_v1", INITIAL_ROSTER));
  const [announcements, setAnnouncements] = useState(() => safeLoad("shift_ann_v1", INITIAL_ANNOUNCEMENTS));
  const [adjustments, setAdjustments] = useState(() => safeLoad("shift_adj_v1", {}));
  const [policy, setPolicy] = useState(() => safeLoad("shift_policy_v1", { graceMins: 15, workDaysFactor: 261, riceSubsidy: 2000 }));

  const navigateTo = (id) => {
    if (id === activeNav) return;
    const nextHist = navHistory.slice(0, historyIdx + 1).concat(id);
    setNavHistory(nextHist);
    setHistoryIdx(nextHist.length - 1);
    setActiveNav(id);
    if (contentRef.current) contentRef.current.scrollTop = 0;
    setContentScrolled(false);
    if (typeof window !== "undefined" && window.innerWidth <= 1024) setSubnavOpen(false);
  };

  const goBack = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    setActiveNav(navHistory[nextIdx]);
  };

  const goForward = () => {
    if (historyIdx >= navHistory.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    setActiveNav(navHistory[nextIdx]);
  };

  useEffect(() => {
    const tick = () => {
      setLiveTime(new Date().toLocaleTimeString("en-PH", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setWhatsNewOpen(false);
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, []);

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

  const activeItem = useMemo(
    () => ALL_PAGES.find((p) => p.id === activeNav) || ALL_PAGES[0],
    [activeNav]
  );

  const overviewStats = useMemo(() => {
    const slips = visibleEmployees.map((e) => computeEmployeePayroll(e, adjustments[e.id] || {}, payFrequency));
    const netPayroll = slips.reduce((s, r) => s + r.netPay, 0);
    const grossPayroll = slips.reduce((s, r) => s + r.grossPay, 0);
    const taxTotal = slips.reduce((s, r) => s + r.withholdingTax, 0);
    const thirteenthPool = visibleEmployees
      .filter((e) => e.employmentType !== "Consultant")
      .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
    const pendingReqs = requests.filter((r) => r.status === "Pending");
    const verifiedDtr = dtrLogs.filter((l) => l.status === "Verified").length;
    const dtrPct = dtrLogs.length ? Math.round((verifiedDtr / dtrLogs.length) * 100) : 100;

    // Department breakdown
    const deptMap = {};
    slips.forEach((r) => {
      deptMap[r.department] = (deptMap[r.department] || 0) + r.netPay;
    });
    const deptBars = Object.entries(deptMap)
      .map(([name, amount]) => ({ name, amount, pct: netPayroll ? Math.round((amount / netPayroll) * 100) : 0 }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Bank rails breakdown
    const bankMap = {};
    slips.forEach((r) => {
      bankMap[r.bank] = (bankMap[r.bank] || 0) + r.netPay;
    });
    const bankRails = Object.entries(bankMap).map(([bank, amount]) => ({ bank, amount }));

    return {
      netPayroll,
      grossPayroll,
      taxTotal,
      thirteenthPool,
      pendingReqs,
      headcount: visibleEmployees.length,
      dtrPct,
      readinessPct: runStatus === "Approved" ? 100 : Math.min(96, Math.round((dtrPct + 82) / 2)),
      deptBars,
      bankRails
    };
  }, [visibleEmployees, adjustments, payFrequency, requests, dtrLogs, runStatus]);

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

  const cmdMatches = useMemo(() => {
    const q = (cmdQuery || searchQuery).trim().toLowerCase();
    const pages = ALL_PAGES.filter((p) => !q || p.label.toLowerCase().includes(q) || p.groupLabel.toLowerCase().includes(q));
    const people = employees.filter((e) => !q || e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) || e.department.toLowerCase().includes(q)).slice(0, 5);
    return { pages, people };
  }, [cmdQuery, searchQuery, employees]);

  const pageInfo = PAGE_META[activeNav] || PAGE_META.overview;

  return (
    <div className={`brix-shell ${subnavOpen ? "" : "is-subnav-collapsed"}`}>
      {/* 1. Primary Apple Icon Rail (Exact Brix Structure) */}
      <aside className="brix-rail" aria-label="Shift primary navigation">
        <button
          type="button"
          className="brix-rail__brand"
          onClick={() => navigateTo("overview")}
          title="Shift OS"
          aria-label="Shift OS Home"
        >
          <BrixStarburstLogo size={24} />
        </button>

        <nav className="brix-rail__nav">
          {NAV_GROUPS.map((g) => {
            const isActive = g.id === activeGroup.id;
            return (
              <button
                key={g.id}
                type="button"
                className={`brix-rail__btn ${isActive ? "is-active" : ""}`}
                title={g.label}
                aria-label={g.label}
                onClick={() => {
                  navigateTo(g.items[0].id);
                  setSubnavOpen(true);
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="shift-rail-active"
                    className="brix-rail__active-pill"
                    transition={SHIFT_SPRING}
                  />
                )}
                <span className="brix-rail__icon-wrap">
                  <HugeiconsIcon icon={g.icon} size={19} strokeWidth={1.8} />
                </span>
              </button>
            );
          })}
        </nav>

        <div className="brix-rail__foot">
          <button
            type="button"
            className={`brix-rail__btn ${whatsNewOpen ? "is-active" : ""}`}
            title="What's New in Shift OS"
            aria-label="What's New"
            onClick={() => {
              setWhatsNewOpen(true);
              setWhatsNewSeen(true);
            }}
          >
            <span className="brix-rail__icon-wrap">
              <HugeiconsIcon icon={SparklesIcon} size={18} strokeWidth={1.8} />
            </span>
            {!whatsNewSeen && <span className="brix-rail__dot" aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="brix-rail__btn"
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label="Toggle Theme"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            <span className="brix-rail__icon-wrap">
              <HugeiconsIcon icon={theme === "dark" ? Sun01Icon : Moon02Icon} size={18} strokeWidth={1.8} />
            </span>
          </button>

          <button
            type="button"
            className="brix-rail__btn brix-rail__avatar-btn"
            title="Brian Jess Ragaza · Open Shift ESS"
            aria-label="Open Employee Self-Service"
            onClick={() => navigateTo("ess")}
          >
            <img src="./profile-brian.jpg" alt="Brian Jess Ragaza" className="brix-rail__avatar" />
          </button>
        </div>
      </aside>

      {/* 2. Collapsible Contextual Sub-Navigation (Exact Brix Structure) */}
      {subnavOpen && (
        <aside className="brix-subnav" aria-label="Shift modules">
          <div className="brix-subnav__head">
            <h2 className="brix-subnav__title">{activeGroup.label}</h2>
            <button
              type="button"
              className="brix-subnav__collapse"
              aria-label="Collapse sidebar"
              onClick={() => setSubnavOpen(false)}
            >
              <HugeiconsIcon icon={SidebarLeft01Icon} size={16} strokeWidth={1.8} />
            </button>
          </div>

          <div className="brix-subnav__list">
            {NAV_GROUPS.map((group) => (
              <div key={group.id} style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 500, color: "var(--brix-muted)", padding: "4px 12px 2px", letterSpacing: "0.01em" }}>
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const isItemActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`brix-subnav__item ${isItemActive ? "is-active" : ""}`}
                      onClick={() => navigateTo(item.id)}
                    >
                      {isItemActive && (
                        <motion.span
                          layoutId="shift-subnav-active"
                          className="brix-subnav__active-pill"
                          transition={SHIFT_SPRING}
                        />
                      )}
                      <span style={{ position: "relative", zIndex: 1 }}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="brix-subnav-onboard" style={{ cursor: "pointer" }} onClick={() => navigateTo("payroll")}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, fontWeight: 500 }}>
              <span>Dec 15 Pay Run</span>
              <span style={{ color: "#296ef1", fontVariantNumeric: "tabular-nums" }}>{overviewStats.readinessPct}%</span>
            </div>
            <div style={{ height: 5, borderRadius: 999, background: "var(--brix-surface-2)", overflow: "hidden", margin: "8px 0 6px" }}>
              <div style={{ width: `${overviewStats.readinessPct}%`, height: "100%", borderRadius: 999, background: "#296ef1", transition: "width 0.3s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--brix-muted)" }}>
              <span>SSS · PH · BIR Ready</span>
              <span style={{ color: "#296ef1" }}>Open →</span>
            </div>
          </div>
        </aside>
      )}

      {/* 3. Main Rounded Apple Workspace (Exact Brix Structure) */}
      <div className="brix-main">
        <header className={`brix-topbar ${contentScrolled ? "is-scrolled" : ""}`}>
          <div className="brix-topbar__left">
            {!subnavOpen && (
              <button
                type="button"
                className="brix-btn brix-btn--ghost brix-btn--sm"
                onClick={() => setSubnavOpen(true)}
                aria-label="Open navigation"
              >
                <HugeiconsIcon icon={SidebarLeft01Icon} size={16} />
              </button>
            )}
            <div className="brix-select-wrap">
              <select
                className="brix-project-select"
                aria-label="Active Philippine Entity"
                value={activeCompanyId}
                onChange={(e) => setActiveCompanyId(e.target.value)}
              >
                <option value="ALL">All Shift Entities ({COMPANIES.length} PH Corps)</option>
                {COMPANIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <span className="brix-select-wrap__icon" aria-hidden="true">
                <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2} />
              </span>
            </div>
          </div>

          <div className="brix-topbar__right">
            <label className="brix-search">
              <HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={1.8} />
              <input
                type="search"
                placeholder="Search employees, payslips, modules..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim()) setCmdOpen(true);
                }}
                onFocus={() => {}}
              />
              <button
                type="button"
                className="brix-kbd-pill"
                aria-label="Open Command Palette"
                onClick={() => setCmdOpen(true)}
              >
                ⌘K
              </button>
            </label>

            <button
              type="button"
              className="brix-btn brix-btn--ghost brix-btn--sm"
              onClick={() => navigateTo("approvals")}
            >
              <HugeiconsIcon icon={Alert02Icon} size={14} />
              <span>Approvals</span>
              <span className="shift-badge-count">{overviewStats.pendingReqs.length}</span>
            </button>

            <button
              type="button"
              className="brix-btn brix-btn--primary brix-btn--sm"
              onClick={() => navigateTo("payroll")}
            >
              <HugeiconsIcon icon={Add01Icon} size={14} /> Run Payroll
            </button>
          </div>
        </header>

        {/* Scrollable Content Canvas */}
        <div
          ref={contentRef}
          className="brix-content shift-content-canvas"
          onScroll={(e) => setContentScrolled(e.currentTarget.scrollTop > 8)}
        >
          {/* Effective Breadcrumb Trail */}
          <nav className="brix-breadcrumb brix-breadcrumb--bar" aria-label="Breadcrumb" style={{ marginBottom: 14 }}>
            <div className="brix-breadcrumb__trail">
              <div style={{ display: "inline-flex", gap: 4, marginRight: 6 }}>
                <button type="button" className="shift-hist-btn" onClick={goBack} disabled={historyIdx <= 0} aria-label="Back">
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={13} />
                </button>
                <button type="button" className="shift-hist-btn" onClick={goForward} disabled={historyIdx >= navHistory.length - 1} aria-label="Forward">
                  <HugeiconsIcon icon={ArrowRight01Icon} size={13} />
                </button>
              </div>
              <button type="button" className="brix-breadcrumb__link" onClick={() => navigateTo("overview")}>Shift OS</button>
              <span className="brix-breadcrumb__sep">›</span>
              <span className="brix-breadcrumb__muted">{activeGroup.label}</span>
              <span className="brix-breadcrumb__sep">›</span>
              <span className="brix-breadcrumb__current">{activeItem.label}</span>
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--brix-muted)" }}>
              <CircleFlag code="PH" size={15} />
              <span>{activeCompany ? activeCompany.city : "BGC · Cebu · Davao"}</span>
            </div>
          </nav>

          {/* Page Header */}
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: "clamp(24px, 2.8vw, 30px)", fontWeight: 600, letterSpacing: "-0.03em" }}>{pageInfo.title}</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "var(--brix-muted)", maxWidth: 780 }}>{pageInfo.sub}</p>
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
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  {/* 1. Executive KPI Strip */}
                  <div className="shift-kpi-strip" style={{ marginBottom: 0 }}>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => navigateTo("payroll")}>
                      <span className="shift-kpi-label">Next Cutoff Net Payroll</span>
                      <span className="shift-kpi-value">{fmtPhp(overviewStats.netPayroll)}</span>
                      <span className="shift-kpi-sub">
                        <span className={`shift-pill ${runStatus === "Approved" ? "shift-pill--green" : "shift-pill--blue"}`}>{runStatus}</span>
                        <span>{cutoffLabel}</span>
                      </span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => navigateTo("employees")}>
                      <span className="shift-kpi-label">Active Workforce (201)</span>
                      <span className="shift-kpi-value">{overviewStats.headcount}</span>
                      <span className="shift-kpi-sub">
                        <CircleFlag code="PH" size={14} /> BGC · Cebu · Davao
                      </span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => navigateTo("approvals")}>
                      <span className="shift-kpi-label">Pending Manager Approvals</span>
                      <span className="shift-kpi-value">{overviewStats.pendingReqs.length}</span>
                      <span className="shift-kpi-sub">Leaves, OT, OB &amp; Shift Swaps</span>
                    </div>
                    <div className="shift-kpi-card" style={{ cursor: "pointer" }} onClick={() => navigateTo("thirteenth-loans")}>
                      <span className="shift-kpi-label">13th-Month Pay Pool (PD 851)</span>
                      <span className="shift-kpi-value">{fmtPhp(overviewStats.thirteenthPool)}</span>
                      <span className="shift-kpi-sub">Release Dec 15 · ₱90k Exempt Cap</span>
                    </div>
                  </div>

                  {/* 2. Rich Apple Widget Bento Row (Web-Bundy Hero + Payroll Readiness Rings + Cost Center Bars) */}
                  <div className="shift-bento-row">
                    {/* Live Web-Bundy Quick Punch Card */}
                    <section className="shift-bundy-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12.5, opacity: 0.88, fontWeight: 500 }}>Live Web-Bundy · Manila PHT</span>
                        <span className="shift-bundy-geo">
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: clockedIn ? "#34d399" : "#fbbf24" }} />
                          {clockedIn ? "On Duty" : "Off Duty"}
                        </span>
                      </div>
                      <div className="shift-bundy-time">{liveTime}</div>
                      <div style={{ fontSize: 12.5, opacity: 0.85 }}>
                        BGC Taguig HQ Geofence · {overviewStats.dtrPct}% DTR Verified Today
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
                        <button
                          type="button"
                          onClick={() => {
                            const action = clockedIn ? "Time Out" : "Time In";
                            setClockedIn(!clockedIn);
                            handleClockAction({ action, time: liveTime.slice(0, 5), geo: "BGC Taguig HQ Geofence" });
                            notify(`${action} recorded at ${liveTime.slice(0, 5)}.`);
                          }}
                          style={{ minHeight: 36, padding: "0 16px", borderRadius: 999, border: "none", background: "#ffffff", color: "#1d4ed8", fontWeight: 600, fontSize: 12.5, cursor: "pointer", fontFamily: "inherit" }}
                        >
                          {clockedIn ? "Clock Out" : "Clock In"}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo("attendance")}
                          style={{ minHeight: 36, padding: "0 14px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.12)", color: "#ffffff", fontWeight: 500, fontSize: 12.5, cursor: "pointer", fontFamily: "inherit" }}
                        >
                          Open DTR →
                        </button>
                      </div>
                    </section>

                    {/* Apple Activity Rings · Payroll & Compliance Readiness */}
                    <section className="brix-card" style={{ gap: 14, justifyContent: "space-between" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Payroll &amp; Statutory Readiness</h3>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("compliance")}>
                          BIR / SSS →
                        </button>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                        <svg width="96" height="96" viewBox="0 0 96 96" aria-label="Payroll readiness rings" style={{ flexShrink: 0 }}>
                          <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(41,110,241,0.16)" strokeWidth="8" />
                          <circle cx="48" cy="48" r="40" fill="none" stroke="#296ef1" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(overviewStats.readinessPct / 100) * 251} 251`} transform="rotate(-90 48 48)" />
                          <circle cx="48" cy="48" r="29" fill="none" stroke="rgba(16,185,129,0.16)" strokeWidth="8" />
                          <circle cx="48" cy="48" r="29" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(overviewStats.dtrPct / 100) * 182} 182`} transform="rotate(-90 48 48)" />
                          <circle cx="48" cy="48" r="18" fill="none" stroke="rgba(245,158,11,0.18)" strokeWidth="7" />
                          <circle cx="48" cy="48" r="18" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" strokeDasharray="104 113" transform="rotate(-90 48 48)" />
                        </svg>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5, flex: 1, minWidth: 150 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#296ef1" }} /> Pay Run Ready</span>
                            <strong className="num">{overviewStats.readinessPct}%</strong>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} /> DTR Verified</span>
                            <strong className="num">{overviewStats.dtrPct}%</strong>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b" }} /> BIR / SSS / PH</span>
                            <strong className="num">92%</strong>
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>
                        Monthly BIR WTax: <strong style={{ color: "var(--brix-ink)" }}>{fmtPhp(overviewStats.taxTotal)}</strong> · SSS 15% &amp; PhilHealth 5% synced
                      </div>
                    </section>

                    {/* Department Payroll Cost Distribution */}
                    <section className="brix-card" style={{ gap: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Net Payroll by Department</h3>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("organization")}>
                          Cost Centers →
                        </button>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {overviewStats.deptBars.map((d) => (
                          <div key={d.name} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                              <span>{d.name}</span>
                              <span style={{ fontVariantNumeric: "tabular-nums", color: "var(--brix-muted)" }}>{fmtPhp(d.amount)} ({d.pct}%)</span>
                            </div>
                            <div style={{ height: 6, borderRadius: 999, background: "var(--brix-surface-2)", overflow: "hidden" }}>
                              <div style={{ width: `${Math.max(8, d.pct)}%`, height: "100%", borderRadius: 999, background: "#296ef1" }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  {/* 3. Live Pending Approvals + Bank Payout Rails Row */}
                  <div className="shift-grid-2">
                    <section className="brix-card" style={{ gap: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Pending Approvals Queue</h3>
                          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--brix-muted)" }}>Approve or reject directly from Overview</p>
                        </div>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("approvals")}>
                          View All →
                        </button>
                      </div>
                      {overviewStats.pendingReqs.length === 0 ? (
                        <div style={{ padding: 14, borderRadius: 16, background: "var(--brix-surface-2)", fontSize: 13, color: "var(--brix-muted)" }}>
                          All employee filings are cleared for this cutoff.
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {overviewStats.pendingReqs.slice(0, 4).map((req) => (
                            <div key={req.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 16, background: "var(--brix-surface-2)", flexWrap: "wrap" }}>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 13, fontWeight: 500 }}>{req.employeeName} · <span style={{ color: "#296ef1" }}>{req.type}</span></div>
                                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{req.dateRange} ({req.hoursOrDays})</div>
                              </div>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  type="button"
                                  className="brix-btn brix-btn--primary brix-btn--sm"
                                  onClick={() => {
                                    setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status: "Approved" } : r)));
                                    notify(`Approved ${req.employeeName}'s ${req.type}.`);
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="brix-btn brix-btn--ghost brix-btn--sm"
                                  onClick={() => {
                                    setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status: "Rejected" } : r)));
                                    notify(`Rejected ${req.employeeName}'s ${req.type}.`);
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Bank Disbursement Rails + Quick Module Shortcuts */}
                    <section className="brix-card" style={{ gap: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Disbursement Bank Rails</h3>
                          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--brix-muted)" }}>Automated PESONet &amp; Corporate Bank CSV breakdown</p>
                        </div>
                        <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => navigateTo("payroll")}>
                          Disburse →
                        </button>
                      </div>
                      <div className="shift-grid-2" style={{ gap: 10 }}>
                        {overviewStats.bankRails.map((b) => (
                          <div key={b.bank} style={{ padding: "12px 14px", borderRadius: 16, background: "var(--brix-surface-2)", display: "flex", flexDirection: "column", gap: 4 }}>
                            <span style={{ fontSize: 12, color: "var(--brix-muted)" }}>{b.bank} Payroll Rail</span>
                            <span style={{ fontSize: 17, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtPhp(b.amount)}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("shifts")}>Shift Roster</button>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("employees")}>201 Files</button>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("compliance")}>BIR 2316 / 1601-C</button>
                        <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => navigateTo("ess")}>Shift ESS</button>
                      </div>
                    </section>
                  </div>

                  {/* 4. Grounded Shift AI Copilot */}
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

          <footer style={{ marginTop: 36, paddingTop: 14, fontSize: 12, color: "var(--brix-muted)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span>Shift OS · Philippine Payroll, HRIS &amp; Workforce Platform</span>
            <span>Copyright &copy; 2026 Brian Jess Ragaza. All Rights Reserved.</span>
          </footer>
        </div>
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
            onClick={() => navigateTo(tab.id)}
          >
            <HugeiconsIcon icon={tab.icon} size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Global ⌘K Command Palette (Portaled to document.body) */}
      {cmdOpen && typeof document !== "undefined" && createPortal(
        <div
          className="brix-drawer-backdrop"
          style={{ justifyContent: "center", alignItems: "flex-start", paddingTop: "10vh", paddingLeft: 16, paddingRight: 16 }}
          role="dialog"
          aria-modal="true"
          aria-label="Shift Command Palette"
          onClick={(e) => { if (e.target === e.currentTarget) setCmdOpen(false); }}
        >
          <div className="shift-payslip-sheet" style={{ maxWidth: 560, gap: 12, padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <HugeiconsIcon icon={Search01Icon} size={16} />
              <input
                type="text"
                autoFocus
                className="shift-ai-input"
                placeholder="Jump to module, employee 201 file, or payroll action..."
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
              />
              <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setCmdOpen(false)}>
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 320, overflowY: "auto" }}>
              <div style={{ fontSize: 11, color: "var(--brix-muted)", padding: "4px 6px" }}>Modules</div>
              {cmdMatches.pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="brix-btn brix-btn--ghost"
                  style={{ justifyContent: "space-between", width: "100%", borderRadius: 12 }}
                  onClick={() => {
                    navigateTo(p.id);
                    setCmdOpen(false);
                    setCmdQuery("");
                    setSearchQuery("");
                  }}
                >
                  <span>{p.label}</span>
                  <span style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{p.groupLabel}</span>
                </button>
              ))}
              {cmdMatches.people.length > 0 && (
                <>
                  <div style={{ fontSize: 11, color: "var(--brix-muted)", padding: "8px 6px 4px" }}>Employees</div>
                  {cmdMatches.people.map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      className="brix-btn brix-btn--ghost"
                      style={{ justifyContent: "space-between", width: "100%", borderRadius: 12 }}
                      onClick={() => {
                        navigateTo("employees");
                        setCmdOpen(false);
                        setCmdQuery("");
                        setSearchQuery("");
                      }}
                    >
                      <span>{emp.name}</span>
                      <span style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{emp.code} · {emp.department}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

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
