/* Shift OS · Floating Bottom-Right Shift AI Bot Widget (Portaled to document.body)
 * Animated Mascot FAB · Grounded Payroll/HR/Filing Chat · Claude Thinking Logs · Sovereign Blue Live Voice
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUp01Icon,
  Cancel01Icon,
  Mic01Icon,
  PauseIcon
} from "@hugeicons/core-free-icons";
import { computeEmployeePayroll, computeThirteenthMonth, fmtPhp } from "../services/phPayrollEngine.js";

const QUICK_PROMPTS = [
  "Net payroll & BIR tax summary",
  "Pending filings & approvals",
  "13th-month pay total"
];

export default function ShiftFloatingAiBot({
  open,
  onToggle,
  employees,
  requests,
  dtrLogs,
  cutoffLabel
}) {
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [liveVoice, setLiveVoice] = useState(false);
  const [voicePaused, setVoicePaused] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [messages, setMessages] = useState([
    {
      id: "bot-0",
      role: "assistant",
      thoughtMs: 320,
      steps: ["Connected to live Shift payroll, DTR, filings, and 201 tables."],
      text: `Hi Brian, I'm Shift AI. Ask about ${cutoffLabel} payroll, SSS/PhilHealth/BIR tax, pending filings, or missing time logs.`
    }
  ]);

  const computeReply = (q) => {
    const lower = q.toLowerCase();
    const slips = employees.map((e) => computeEmployeePayroll(e, {}, "semi-monthly"));
    const totalNet = slips.reduce((s, r) => s + r.netPay, 0);
    const totalTax = slips.reduce((s, r) => s + r.withholdingTax, 0);
    const pending = requests.filter((r) => r.status === "Pending");
    const missing = dtrLogs.filter((l) => !l.timeOut || l.timeOut === "--:--" || l.status !== "Verified");

    if (lower.includes("13th")) {
      const pool = employees
        .filter((e) => e.employmentType !== "Consultant")
        .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
      return {
        text: `Estimated net 13th-Month Pay (PD 851) is ${fmtPhp(pool)} with the ₱90,000 BIR tax-exemption cap applied per employee.`,
        steps: ["Summed YTD basic pay across regular staff.", "Applied PD 851 formula & ₱90k BIR exemption cap."]
      };
    }
    if (lower.includes("filing") || lower.includes("pending") || lower.includes("leave")) {
      return {
        text: pending.length === 0
          ? "Zero pending filings right now. All employee requests are cleared."
          : `${pending.length} pending filing(s): ${pending.map((p) => `${p.employeeName} (${p.type})`).join(", ")}.`,
        steps: ["Queried live Filing queue for Pending items."]
      };
    }
    return {
      text: `${cutoffLabel}: ${fmtPhp(totalNet)} net disbursement across ${employees.length} staff, ${fmtPhp(totalTax)} BIR WTax, ${pending.length} pending filings, and ${missing.length} pending time logs.`,
      steps: ["Aggregated live semi-monthly payroll register.", "Cross-checked DTR and filing queues."]
    };
  };

  const send = (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setInput("");
    setMessages((prev) => [...prev.slice(-6), { id: `u-${Date.now()}`, role: "user", text: q }]);
    setThinking(true);
    setTimeout(() => {
      const res = computeReply(q);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", thoughtMs: 340, steps: res.steps, text: res.text }
      ]);
      setThinking(false);
    }, 300);
  };

  const ui = (
    <div className="shift-ai-fab-root">
      <AnimatePresence>
        {open && (
          <motion.section
            key="shift-ai-popover"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="shift-ai-popover"
            role="dialog"
            aria-label="Shift AI Assistant"
          >
            <div className="shift-ai-popover__head">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"} alt="" width={30} height={30} style={{ borderRadius: 9 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Shift AI</div>
                  <div style={{ fontSize: 11, color: "var(--brix-muted)" }}>PH Payroll · HRIS · DOLE Copilot</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className={`brix-btn brix-btn--sm ${liveVoice ? "brix-btn--primary" : "brix-btn--ghost"}`}
                  style={{ padding: "5px 10px", fontSize: 11.5 }}
                  onClick={() => { setLiveVoice((v) => !v); setVoicePaused(false); }}
                >
                  <HugeiconsIcon icon={Mic01Icon} size={13} /> Live
                </button>
                <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" style={{ padding: "5px 8px" }} onClick={onToggle} aria-label="Close Shift AI">
                  <HugeiconsIcon icon={Cancel01Icon} size={14} />
                </button>
              </div>
            </div>

            {liveVoice ? (
              <div style={{ padding: "18px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div className={`brix-gemini-live__orb ${voicePaused ? "" : "is-speaking"}`} style={{ width: 92, height: 92 }}>
                  <div className="brix-gemini-live__core" style={{ width: 66, height: 66 }} />
                </div>
                <div style={{ fontSize: 12.5, textAlign: "center", color: "var(--brix-muted)" }}>
                  {voicePaused ? "Shift Live paused" : "Listening in Sovereign Blue Live mode..."}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="brix-btn brix-btn--ghost brix-btn--sm" onClick={() => setVoicePaused((p) => !p)}>
                    <HugeiconsIcon icon={PauseIcon} size={13} /> {voicePaused ? "Resume" : "Pause"}
                  </button>
                  <button type="button" className="brix-btn brix-btn--primary brix-btn--sm" onClick={() => { setLiveVoice(false); send("Net payroll & BIR tax summary"); }}>
                    Speak Summary
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "0 14px" }}>
                  {QUICK_PROMPTS.map((p) => (
                    <button key={p} type="button" className="shift-filter-chip" onClick={() => send(p)}>
                      {p}
                    </button>
                  ))}
                </div>

                <div className="shift-ai-popover__body">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                        background: m.role === "user" ? "#296ef1" : "var(--brix-surface-2)",
                        color: m.role === "user" ? "#ffffff" : "var(--brix-ink)",
                        padding: "9px 13px",
                        borderRadius: 16,
                        fontSize: 12.5,
                        lineHeight: 1.48,
                        maxWidth: "90%",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4
                      }}
                    >
                      {m.role === "assistant" && m.steps && (
                        <button
                          type="button"
                          onClick={() => setExpanded((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                          style={{ border: "none", background: "transparent", color: "var(--brix-muted)", fontSize: 11, cursor: "pointer", padding: 0, textAlign: "left", fontFamily: "inherit" }}
                        >
                          ● Thought for {(m.thoughtMs / 1000).toFixed(1)}s {expanded[m.id] ? "▴" : "▾"}
                        </button>
                      )}
                      {m.role === "assistant" && expanded[m.id] && m.steps && (
                        <ul style={{ margin: 0, paddingLeft: 14, fontSize: 11, color: "var(--brix-muted)" }}>
                          {m.steps.map((s, idx) => <li key={idx}>{s}</li>)}
                        </ul>
                      )}
                      <div>{m.text}</div>
                    </div>
                  ))}
                </div>

                <form className="shift-chat-pill" style={{ margin: "0 12px 12px", minHeight: 46 }} onSubmit={(e) => { e.preventDefault(); send(); }}>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask Shift AI..."
                    aria-label="Ask Shift AI"
                    style={{ fontSize: 13 }}
                  />
                  <button type="submit" className="shift-chat-send-btn" style={{ width: 34, height: 34 }} aria-label="Send">
                    <HugeiconsIcon icon={ArrowUp01Icon} size={15} />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Mascot Trigger Button */}
      <button
        type="button"
        className={`shift-ai-fab ${open ? "is-open" : ""}`}
        onClick={onToggle}
        aria-label={open ? "Close Shift AI" : "Open Shift AI Bot"}
        title="Ask Shift AI"
      >
        <img src={thinking ? "./ai/bot-thinking.svg" : "./ai/bot-idle.svg"} alt="Shift AI Bot" width={36} height={36} />
      </button>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(ui, document.body);
}
