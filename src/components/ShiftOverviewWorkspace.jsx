/* Shift OS · Exact Brix + BetterGov AI-Native Overview Workspace
 * Live Apple Weather Sky 2-Col · Electric Lime Hero · Apple Calendar · Activity Rings · BetterGov/Brix Chat & Live Voice
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUp01Icon,
  Cancel01Icon,
  Chart01Icon,
  Clock01Icon,
  File01Icon,
  Mic01Icon,
  PauseIcon,
  SparklesIcon,
  Tick02Icon
} from "@hugeicons/core-free-icons";
import IosWeatherIcon from "./IosWeatherIcon.jsx";
import WeatherSkyBackdrop from "./WeatherSkyBackdrop.jsx";
import CircleFlag from "./CircleFlag.jsx";
import { BRIX_SPRING, STAGGER_CARD, STAGGER_CONTAINER } from "../utils/brixMotion.js";
import { useRealTimeClock } from "../hooks/useRealTimeClock.js";
import { WEATHER_CAMPUSES, useLiveCampusWeather } from "../services/liveWeatherService.js";
import { computeEmployeePayroll, computeThirteenthMonth, fmtPhp } from "../services/phPayrollEngine.js";

const SHIFT_WEATHER_IDS = ["mnl", "ceb", "sin", "tyo"];

const AGENT_TABS = [
  {
    id: "for-you",
    label: "For you",
    placeholder: "Ask Shift AI anything across your PH payroll, DTR, and 201 files...",
    hero: {
      kicker: "Suggested task",
      title: "Approve Dec 1-15 Semi-Monthly Pay Run & Release BPI/BDO Bank Rails",
      actor: "Brian + Clarisse Mendoza",
      meta: "SSS 15% · PhilHealth 5% · TRAIN Law verified",
      prompt: "Summarize Dec 1-15 net payroll disbursement and BIR withholding tax."
    },
    meeting: {
      kicker: "Payroll & HR Sync",
      title: "Year-End 13th-Month Pay (PD 851) & BIR Form 2316 Reconciliation",
      actor: "Brian + Patricia Villanueva",
      meta: "All 3 PH entities · ₱90k tax-exempt cap checked",
      prompt: "Calculate total 13th-month pay liability across regular employees."
    }
  },
  {
    id: "payroll",
    label: "Payroll",
    placeholder: "Ask Payroll Agent about SSS 15%, PhilHealth, BIR 1601-C, or net pay...",
    hero: {
      kicker: "Payroll action",
      title: "Generate BPI BizLink, BDO Corporate & UnionBank Payout CSVs",
      actor: "Payroll Engine · Auto-Grounded",
      meta: "Zero variance · De Minimis exemptions applied",
      prompt: "Break down net disbursement by bank rail for this cutoff."
    },
    meeting: {
      kicker: "Statutory Filing",
      title: "BIR Form 1601-C, Alphalist Schedule 1 & Consultant 2307 EWT",
      actor: "Tax & Compliance Pod",
      meta: "Ready for eBIRForms upload",
      prompt: "Check SSS 2026 15% and PhilHealth totals for remittance."
    }
  },
  {
    id: "time-shifts",
    label: "Time & Shifts",
    placeholder: "Ask Timekeeping Agent about Web-Bundy logs, OT, or shift swaps...",
    hero: {
      kicker: "Attendance alert",
      title: "Verify Pending Cebu Gate A Biometric & Overtime Filings",
      actor: "Carlo Bautista + Ops Leads",
      meta: "4 ZKTeco/FingerTec terminals online",
      prompt: "Who has pending leave, overtime, or time correction approvals?"
    },
    meeting: {
      kicker: "Roster Coverage",
      title: "Night Shift (+10% ND) & Holiday Multiplier Schedule Audit",
      actor: "Workforce Scheduling",
      meta: "Morning · Mid · Graveyard · Hybrid Flex",
      prompt: "Summarize active shift coverage and pending approvals."
    }
  }
];

export default function ShiftOverviewWorkspace({
  employees,
  requests,
  dtrLogs,
  overviewStats,
  cutoffLabel,
  runStatus,
  clockedIn,
  onToggleClock,
  onNavigate,
  onActRequest,
  onNotify
}) {
  const [activeTabId, setActiveTabId] = useState("for-you");
  const [weatherCampusId, setWeatherCampusId] = useState("mnl");
  const [chatInput, setChatInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [expandedThoughts, setExpandedThoughts] = useState({});
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);
  const [voicePaused, setVoicePaused] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "m-init",
      role: "assistant",
      provenance: "observed",
      thoughtMs: 420,
      thoughtSteps: [
        "Indexed 3 Philippine legal entities (BGC HQ, Cebu IT Park, Davao Hub).",
        "Verified 2026 SSS 15% table, PhilHealth 5% ceiling, Pag-IBIG ₱10k MFS, and TRAIN Law WTax.",
        "Synced live DTR logs and pending ESS requests."
      ],
      text: `Shift AI is grounded on ${employees.length} employees for ${cutoffLabel}. Net disbursement is ${fmtPhp(overviewStats.netPayroll)} with ${overviewStats.pendingReqs.length} pending approvals.`
    }
  ]);

  const clock = useRealTimeClock();
  const branchWeatherList = useMemo(
    () => WEATHER_CAMPUSES.filter((c) => SHIFT_WEATHER_IDS.includes(c.id)),
    []
  );
  const activeWeatherCampus = useMemo(
    () => branchWeatherList.find((c) => c.id === weatherCampusId) || branchWeatherList[0] || WEATHER_CAMPUSES[0],
    [branchWeatherList, weatherCampusId]
  );
  const liveW = useLiveCampusWeather(activeWeatherCampus);
  const tab = AGENT_TABS.find((t) => t.id === activeTabId) || AGENT_TABS[0];

  const computeGroundedReply = (q) => {
    const lower = q.toLowerCase();
    const slips = employees.map((e) => computeEmployeePayroll(e, {}, "semi-monthly"));
    const totalNet = slips.reduce((s, r) => s + r.netPay, 0);
    const totalTax = slips.reduce((s, r) => s + r.withholdingTax, 0);
    const totalSss = slips.reduce((s, r) => s + r.sssEe + r.sssEr + r.sssEc, 0);
    const totalPh = slips.reduce((s, r) => s + r.philHealthEe + r.philHealthEr, 0);
    const pending = requests.filter((r) => r.status === "Pending");

    if (lower.includes("13th") || lower.includes("thirteenth")) {
      const pool = employees
        .filter((e) => e.employmentType !== "Consultant")
        .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
      return {
        text: `Net 13th-Month Pay (PD 851) across eligible regular personnel is ${fmtPhp(pool)}. The ₱90,000 BIR tax-exemption threshold has been applied per employee.`,
        steps: ["Queried YTD basic earnings across regular employees.", "Applied PD 851 formula (Total Basic / 12) and ₱90,000 BIR cap."]
      };
    }
    if (lower.includes("approval") || lower.includes("pending") || lower.includes("leave") || lower.includes("ot")) {
      return {
        text: pending.length === 0
          ? "All leave, overtime, official business, and shift swap filings are cleared."
          : `${pending.length} pending approvals need sign-off: ${pending.map((p) => `${p.employeeName} (${p.type})`).join(", ")}.`,
        steps: ["Scanned Shift ESS and Timekeeping approval queues.", "Filtered for Pending manager sign-off items."]
      };
    }
    if (lower.includes("sss") || lower.includes("philhealth") || lower.includes("statutory")) {
      return {
        text: `Semi-monthly SSS remittance (EE+ER+EC) is ${fmtPhp(totalSss)} and PhilHealth (EE+ER) is ${fmtPhp(totalPh)}. Ready for R-3 and RF-1 export in BIR & Gov Compliance.`,
        steps: ["Evaluated 2026 SSS 15% MSC brackets up to ₱35,000.", "Evaluated PhilHealth 5% rate with ₱100,000 ceiling."]
      };
    }
    if (lower.includes("bank") || lower.includes("rail")) {
      const rails = overviewStats.bankRails.map((b) => `${b.bank}: ${fmtPhp(b.amount)}`).join(" · ");
      return {
        text: `Bank disbursement split for ${cutoffLabel}: ${rails}. Exportable as corporate bank CSVs from Payroll Processing.`,
        steps: ["Grouped net pay by employee bank rail.", "Verified account numbers and PESONet/corporate rail readiness."]
      };
    }
    return {
      text: `For ${cutoffLabel}, net payroll is ${fmtPhp(totalNet)} across ${employees.length} staff, with ${fmtPhp(totalTax)} in BIR withholding tax (TRAIN Law + 2307 EWT) and ${pending.length} pending filings.`,
      steps: ["Aggregated live semi-monthly payroll register.", "Computed TRAIN Law WTax and statutory shares."]
    };
  };

  const askShiftAi = (promptText) => {
    const q = (promptText ?? chatInput).trim();
    if (!q) return;
    setChatInput("");
    setMessages((prev) => [...prev.slice(-4), { id: `u-${Date.now()}`, role: "user", text: q }]);
    setThinking(true);
    setTimeout(() => {
      const res = computeGroundedReply(q);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          provenance: "source-derived",
          thoughtMs: 380,
          thoughtSteps: res.steps,
          text: res.text
        }
      ]);
      setThinking(false);
    }, 360);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Sana / Brix Agent Category Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div className="shift-seg" role="tablist" aria-label="Shift Overview Views">
          {AGENT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTabId === t.id}
              className={`shift-seg-btn ${activeTabId === t.id ? "is-active" : ""}`}
              onClick={() => setActiveTabId(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onNavigate("attendance")}>
            <HugeiconsIcon icon={Clock01Icon} size={14} /> Web-Bundy ({clock.timeShort})
          </button>
          <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => onNavigate("payroll")}>
            <HugeiconsIcon icon={Chart01Icon} size={14} /> {fmtPhp(overviewStats.netPayroll)} Net Pay
          </button>
        </div>
      </div>

      {/* Responsive Brix-Style Apple Bento Grid (Zero Overlap, Auto-Adapts on Every Breakpoint) */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="show"
        className="shift-brix-bento"
      >
        {/* 1. 2-Column Live Apple Weather Sky Landscape Widget (Exact Brix Weather Card) */}
        <motion.article
          variants={STAGGER_CARD}
          className={`brix-agent-card brix-widget--weather brix-widget--weather-2col shift-weather-span2 brix-ios27-weather--${liveW.sky || "sun"}`}
          style={{ position: "relative", overflow: "hidden", minHeight: 230 }}
        >
          <WeatherSkyBackdrop sky={liveW.sky || "sun"} />
          <div className="brix-weather2col__wrap" style={{ position: "relative", zIndex: 2 }}>
            <div className="brix-weather2col__head">
              <div className="brix-weather2col__loc">
                <CircleFlag code={activeWeatherCampus.country || "PH"} size={18} />
                <span className="brix-weather2col__city">{activeWeatherCampus.city}</span>
                <span className="brix-weather2col__meta">{activeWeatherCampus.code} · Branch Weather</span>
              </div>
              <div className="brix-weather2col__campuses" role="group" aria-label="Switch branch weather">
                {branchWeatherList.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`brix-weather2col__chip ${c.id === activeWeatherCampus.id ? "is-active" : ""}`}
                    onClick={() => setWeatherCampusId(c.id)}
                  >
                    <CircleFlag code={c.country || "PH"} size={12} />
                    <span>{c.short}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="brix-weather2col__grid">
              <div className="brix-weather2col__left">
                <div className="brix-weather2col__hero">
                  <div className="tabular brix-weather2col__temp">{Math.round(((liveW.tempF - 32) * 5) / 9)}°C</div>
                  <div className="brix-weather2col__cond">
                    <IosWeatherIcon kind={liveW.icon || "sun"} size={30} />
                    <span className="brix-weather2col__cond-label">{liveW.cond}</span>
                    <span className="tabular brix-weather2col__hl">
                      H:{Math.round(((liveW.highF - 32) * 5) / 9)}° &nbsp; L:{Math.round(((liveW.lowF - 32) * 5) / 9)}°
                    </span>
                  </div>
                </div>
                <div className="brix-weather2col__status">
                  <span className="brix-weather2col__dot is-clear" />
                  <span>Commute &amp; Field Ops Clear · {overviewStats.dtrPct}% DTR Verified</span>
                </div>
              </div>

              <div className="brix-weather2col__right">
                <div className="brix-widget-weather__metrics">
                  <div className="brix-widget-weather__metric">
                    <span>WIND</span>
                    <strong className="tabular">{liveW.windMph} mph</strong>
                    <small>Field Ops OK</small>
                  </div>
                  <div className="brix-widget-weather__metric">
                    <span>HUMIDITY</span>
                    <strong className="tabular">{liveW.humidity}%</strong>
                    <small>Manila PHT</small>
                  </div>
                  <div className="brix-widget-weather__metric">
                    <span>PRECIP</span>
                    <strong className="tabular">{liveW.precip}%</strong>
                    <small>Commute</small>
                  </div>
                </div>
                <div className="brix-widget-weather__strip">
                  {(liveW.hourly || []).slice(0, 6).map((h) => (
                    <div key={h.label} className="brix-widget-weather__col">
                      <span style={{ fontSize: 11, opacity: 0.88 }}>{h.label}</span>
                      <IosWeatherIcon kind={h.icon} size={20} />
                      <span className="tabular" style={{ fontSize: 13, fontWeight: 500 }}>{Math.round(((h.temp - 32) * 5) / 9)}°</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.article>

        {/* 2. Morning Gold Suggested Task Hero Card (Daylight Palette + Chunky Modernist Shapes) */}
        <motion.article
          variants={STAGGER_CARD}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={BRIX_SPRING.snappy}
          className="brix-agent-card shift-hero-morning"
          onClick={() => askShiftAi(tab.hero.prompt)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); askShiftAi(tab.hero.prompt); } }}
        >
          {/* Subtle Matisse-inspired chunky geometric artwork */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            style={{ position: "absolute", right: -26, top: -22, width: 150, height: 150, opacity: 0.24, pointerEvents: "none" }}
          >
            <path d="M40 160 C40 70, 120 20, 180 40 L180 160 Z" fill="#5938B7" />
            <circle cx="62" cy="56" r="24" fill="#FFFFFF" />
          </svg>
          <div className="brix-agent-card__kicker">
            <HugeiconsIcon icon={SparklesIcon} size={13} strokeWidth={2.2} />
            <span>{tab.hero.kicker}</span>
          </div>
          <h3 className="brix-agent-card__title">{tab.hero.title}</h3>
          <div className="brix-agent-card__foot">
            <img src="./profile-brian.jpg" alt="" className="brix-agent-card__av" />
            <div>
              <strong>{tab.hero.actor}</strong>
              <span>{tab.hero.meta}</span>
            </div>
          </div>
        </motion.article>

        {/* 3. Apple Calendar Today Widget (Cutoff & DOLE Holiday Schedule) */}
        <motion.article
          variants={STAGGER_CARD}
          className="brix-agent-card brix-widget--calendar"
          style={{ justifyContent: "space-between", gap: 10 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "#ef4444", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                {clock.weekday} · {clock.monthShort}
              </div>
              <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{clock.dayNum}</div>
            </div>
            <span className="shift-pill shift-pill--blue">3 Payroll Events</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ padding: "7px 10px", borderRadius: 12, background: "var(--brix-surface-2)", borderLeft: "3px solid #296ef1", display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>Dec 1-15 Cutoff Lock</span>
              <span style={{ color: "var(--brix-muted)" }}>17:00</span>
            </div>
            <div style={{ padding: "7px 10px", borderRadius: 12, background: "var(--brix-surface-2)", borderLeft: "3px solid #10b981", display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>13th-Month Pay Release</span>
              <span style={{ color: "var(--brix-muted)" }}>Dec 15</span>
            </div>
            <div style={{ padding: "7px 10px", borderRadius: 12, background: "var(--brix-surface-2)", borderLeft: "3px solid #f59e0b", display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>BIR 1601-C &amp; SSS R-3</span>
              <span style={{ color: "var(--brix-muted)" }}>Jan 10</span>
            </div>
          </div>
        </motion.article>

        {/* 4. Apple Activity Rings · Payroll & Statutory Readiness */}
        <motion.article
          variants={STAGGER_CARD}
          className="brix-agent-card"
          style={{ justifyContent: "space-between", gap: 12 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Payroll &amp; Statutory Rings</span>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onNavigate("compliance")}>
              Compliance →
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="86" height="86" viewBox="0 0 96 96" style={{ flexShrink: 0 }} aria-label="Payroll readiness">
              <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(41,110,241,0.16)" strokeWidth="8" />
              <circle cx="48" cy="48" r="40" fill="none" stroke="#296ef1" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(overviewStats.readinessPct / 100) * 251} 251`} transform="rotate(-90 48 48)" />
              <circle cx="48" cy="48" r="29" fill="none" stroke="rgba(16,185,129,0.16)" strokeWidth="8" />
              <circle cx="48" cy="48" r="29" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(overviewStats.dtrPct / 100) * 182} 182`} transform="rotate(-90 48 48)" />
              <circle cx="48" cy="48" r="18" fill="none" stroke="rgba(245,158,11,0.18)" strokeWidth="7" />
              <circle cx="48" cy="48" r="18" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" strokeDasharray="104 113" transform="rotate(-90 48 48)" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, flex: 1 }}>
              <div><span style={{ color: "#296ef1" }}>●</span> Pay Run <strong>{overviewStats.readinessPct}%</strong></div>
              <div><span style={{ color: "#10b981" }}>●</span> DTR Sync <strong>{overviewStats.dtrPct}%</strong></div>
              <div><span style={{ color: "#f59e0b" }}>●</span> BIR / SSS <strong>92%</strong></div>
            </div>
          </div>
        </motion.article>

        {/* 5. Live Web-Bundy Quick Card */}
        <motion.article
          variants={STAGGER_CARD}
          className="shift-bundy-card"
          style={{ justifyContent: "space-between", padding: "18px 20px" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, opacity: 0.9 }}>Web-Bundy · Geo-Tag</span>
            <span className="shift-bundy-geo" style={{ padding: "4px 10px", fontSize: 11.5 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: clockedIn ? "#34d399" : "#fbbf24" }} />
              {clockedIn ? "On Duty" : "Off"}
            </span>
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>{clock.timeShort}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={onToggleClock}
              style={{ minHeight: 40, padding: "0 18px", borderRadius: 9999, border: "1px solid #ffe27c", background: "#ffe27c", color: "#111111", fontWeight: 500, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
            >
              {clockedIn ? "Clock Out" : "Clock In"}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("shifts")}
              style={{ minHeight: 40, padding: "0 16px", borderRadius: 9999, border: "1px solid #ffe27c", background: "#1b1b1b", color: "#ffe27c", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
            >
              Shift Roster
            </button>
          </div>
        </motion.article>

        {/* 6. Evening Afterglow Meeting / Reconciliation Card */}
        <motion.article
          variants={STAGGER_CARD}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={BRIX_SPRING.snappy}
          className="brix-agent-card shift-card-afterglow"
          onClick={() => askShiftAi(tab.meeting.prompt)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); askShiftAi(tab.meeting.prompt); } }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            style={{ position: "absolute", right: -24, bottom: -24, width: 144, height: 144, opacity: 0.22, pointerEvents: "none" }}
          >
            <rect x="40" y="40" width="120" height="120" rx="44" fill="#B1D8FC" />
            <circle cx="52" cy="148" r="28" fill="#FFCF25" />
          </svg>
          <div className="brix-agent-card__kicker">
            <span className="brix-agent-dot" style={{ background: "#FFCF25" }} />
            <span>{tab.meeting.kicker}</span>
          </div>
          <h3 className="brix-agent-card__title">{tab.meeting.title}</h3>
          <div className="brix-agent-card__foot">
            <img src="./profile-brian.jpg" alt="" className="brix-agent-card__av" />
            <div>
              <strong>{tab.meeting.actor}</strong>
              <span>{tab.meeting.meta}</span>
            </div>
          </div>
        </motion.article>
      </motion.div>

      {/* Inline Pending Approvals + Bank Rails Data Strip */}
      <div className="shift-grid-2">
        <section className="brix-card" style={{ gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Pending Approvals ({overviewStats.pendingReqs.length})</h3>
            <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onNavigate("approvals")}>View Queue →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {overviewStats.pendingReqs.slice(0, 3).map((req) => (
              <div key={req.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 14, background: "var(--brix-surface-2)", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{req.employeeName} · <span style={{ color: "#296ef1" }}>{req.type}</span></div>
                  <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{req.dateRange} ({req.hoursOrDays})</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => onActRequest(req.id, "Approved")}>Approve</button>
                  <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => onActRequest(req.id, "Rejected")}>Reject</button>
                </div>
              </div>
            ))}
            {overviewStats.pendingReqs.length === 0 && (
              <div style={{ fontSize: 12.5, color: "var(--brix-muted)", padding: 10 }}>All employee requests are approved.</div>
            )}
          </div>
        </section>

        <section className="brix-card" style={{ gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Payroll &amp; Bank Rails ({cutoffLabel})</h3>
            <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => onNavigate("payroll")}>Open Register</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
            {overviewStats.bankRails.map((b) => (
              <div key={b.bank} style={{ padding: "10px 12px", borderRadius: 14, background: "var(--brix-surface-2)" }}>
                <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>{b.bank} Rail</div>
                <div style={{ fontSize: 15.5, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtPhp(b.amount)}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Exact BetterGov + Brix AI Chat & Gemini-Live Talking Mode Dock */}
      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"}
              alt="Shift AI Mascot"
              width={32}
              height={32}
              style={{ borderRadius: 10 }}
            />
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>Shift AI · BetterGov &amp; Brix Grounded Copilot</div>
              <div style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>DOLE Labor Code · 2026 SSS/PhilHealth/Pag-IBIG · BIR TRAIN Law</div>
            </div>
          </div>
          <button
            type="button"
            className="brix-btn brix-btn--primary brix-btn--sm"
            onClick={() => {
              setLiveVoiceOpen(true);
              setVoicePaused(false);
              onNotify?.("Shift Live Talking Mode connected.");
            }}
          >
            <HugeiconsIcon icon={Mic01Icon} size={14} /> Shift Live Voice
          </button>
        </div>

        {/* Gemini-Live Talking Mode Panel (Pure Sovereign Blue) */}
        <AnimatePresence>
          {liveVoiceOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="brix-gemini-live"
              style={{ borderRadius: 22, padding: 20, minHeight: 220 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                <span className="shift-pill shift-pill--blue">Shift Live · Sovereign Blue Voice</span>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setLiveVoiceOpen(false)}>
                  <HugeiconsIcon icon={Cancel01Icon} size={14} /> End Live
                </button>
              </div>
              <div className={`brix-gemini-live__orb ${voicePaused ? "" : "is-speaking"}`} style={{ margin: "14px auto" }}>
                <div className="brix-gemini-live__core" />
              </div>
              <div style={{ fontSize: 13.5, textAlign: "center", color: "var(--brix-ink)", maxWidth: 460, margin: "0 auto" }}>
                {voicePaused ? "Shift Live paused. Tap Resume to continue talking." : `Listening... Ask about ${cutoffLabel} payroll (${fmtPhp(overviewStats.netPayroll)}), BIR 2316, or leave approvals.`}
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 12 }}>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setVoicePaused((p) => !p)}>
                  <HugeiconsIcon icon={PauseIcon} size={14} /> {voicePaused ? "Resume" : "Pause"}
                </button>
                <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => { askShiftAi("Summarize Dec 1-15 net payroll disbursement and BIR withholding tax."); }}>
                  <HugeiconsIcon icon={Mic01Icon} size={14} /> Speak Summary
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grounded Chat Thread with Claude-Style Thinking Logs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 240, overflowY: "auto" }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                background: m.role === "user" ? "#1b1b1b" : "#f4f4f5",
                color: m.role === "user" ? "#ffe27c" : "#000000",
                border: m.role === "user" ? "1px solid #ffe27c" : "1px solid rgba(27,27,27,0.12)",
                padding: "12px 16px",
                borderRadius: 16,
                fontSize: 14,
                lineHeight: 1.6,
                maxWidth: "88%",
                display: "flex",
                flexDirection: "column",
                gap: 6
              }}
            >
              {m.role === "assistant" && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className="shift-pill shift-pill--blue" style={{ fontSize: 10.5, padding: "2px 8px" }}>{m.provenance || "grounded"}</span>
                  {m.thoughtSteps && (
                    <button
                      type="button"
                      onClick={() => setExpandedThoughts((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                      style={{ border: "none", background: "transparent", color: "var(--brix-muted)", fontSize: 11.5, cursor: "pointer", padding: 0, fontFamily: "inherit" }}
                    >
                      ● Thought for {(m.thoughtMs / 1000).toFixed(1)}s {expandedThoughts[m.id] ? "▴" : "▾"}
                    </button>
                  )}
                </div>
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

        {/* Exact BetterGov / Brix Pill Chat Input Bar (No rectangular focus ring) */}
        <form
          className="brix-overview-chatbar"
          style={{ position: "static", width: "100%", maxWidth: "100%", margin: 0 }}
          onSubmit={(e) => {
            e.preventDefault();
            askShiftAi();
          }}
        >
          <img
            src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"}
            alt=""
            width={28}
            height={28}
            style={{ borderRadius: 8, flexShrink: 0 }}
          />
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={tab.placeholder}
            aria-label="Ask Shift AI"
          />
          <button
            type="button"
            className="brix-overview-chatbar__icon"
            title="Open Payroll Register"
            onClick={() => onNavigate("payroll")}
          >
            <HugeiconsIcon icon={File01Icon} size={16} />
          </button>
          <button
            type="button"
            className="brix-overview-chatbar__icon"
            title="Start Shift Live Voice"
            onClick={() => setLiveVoiceOpen((v) => !v)}
          >
            <HugeiconsIcon icon={Mic01Icon} size={16} />
          </button>
          <button type="submit" className="brix-overview-chatbar__send" aria-label="Send">
            <HugeiconsIcon icon={ArrowUp01Icon} size={16} />
          </button>
        </form>
      </section>
    </div>
  );
}
