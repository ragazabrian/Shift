/* Shift OS · Grounded Philippine Payroll & HRIS AI Copilot
 * Pure Sovereign Blue styling · Zero rectangular focus outline · Grounded in live workforce data
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { computeEmployeePayroll, computeThirteenthMonth, fmtPhp } from "../services/phPayrollEngine.js";

const QUICK_PROMPTS = [
  "Summarize Dec 1-15 net payroll & BIR tax",
  "Who has pending leave or OT approvals?",
  "Calculate total 13th-month pay liability",
  "Check SSS 2026 15% & PhilHealth totals"
];

export default function ShiftCopilot({ employees, requests, cutoffLabel }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Shift AI Copilot is grounded on ${employees.length} employees across your Philippine entities for ${cutoffLabel}. Ask about payroll totals, TRAIN Law withholding tax, 13th-month accruals, or pending approvals.`
    }
  ]);

  const answerQuery = (q) => {
    const lower = q.toLowerCase();
    const payrollRows = employees.map((e) => computeEmployeePayroll(e, {}, "semi-monthly"));
    const totalNet = payrollRows.reduce((s, r) => s + r.netPay, 0);
    const totalTax = payrollRows.reduce((s, r) => s + r.withholdingTax, 0);
    const totalSss = payrollRows.reduce((s, r) => s + r.sssEe + r.sssEr + r.sssEc, 0);
    const totalPh = payrollRows.reduce((s, r) => s + r.philHealthEe + r.philHealthEr, 0);
    const pending = requests.filter((r) => r.status === "Pending");

    if (lower.includes("13th") || lower.includes("thirteenth")) {
      const total13 = employees
        .filter((e) => e.employmentType !== "Consultant")
        .reduce((s, e) => s + computeThirteenthMonth(e, e.monthsWorkedYtd || 12).netThirteenth, 0);
      return `Estimated net 13th-Month Pay (PD 851) across eligible regular staff is ${fmtPhp(total13)}, with the ₱90,000 BIR tax-exemption threshold automatically applied per employee.`;
    }
    if (lower.includes("approval") || lower.includes("pending") || lower.includes("leave") || lower.includes("ot")) {
      if (pending.length === 0) return "All leave, overtime, official business, and time correction requests are currently cleared.";
      return `There are ${pending.length} pending filings awaiting manager sign-off: ${pending.map((p) => `${p.employeeName} (${p.type})`).join(", ")}.`;
    }
    if (lower.includes("sss") || lower.includes("philhealth") || lower.includes("statutory")) {
      return `For this semi-monthly cutoff, combined SSS (EE+ER+EC) is ${fmtPhp(totalSss)} and PhilHealth (EE+ER) is ${fmtPhp(totalPh)}. Ready for R-3 and RF-1 export in Statutory Compliance.`;
    }
    return `For ${cutoffLabel}, net payroll disbursement is ${fmtPhp(totalNet)} across ${employees.length} personnel, with ${fmtPhp(totalTax)} in BIR withholding tax (TRAIN Law + 2307 EWT) and ${pending.length} pending approvals.`;
  };

  const handleSend = (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed) return;
    const reply = answerQuery(trimmed);
    setMessages((prev) => [...prev.slice(-4), { role: "user", text: trimmed }, { role: "assistant", text: reply }]);
    setInput("");
  };

  return (
    <section className="shift-ai-dock">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="shift-pill shift-pill--blue">Shift AI Copilot</span>
          <span style={{ fontSize: 12, color: "var(--brix-muted)" }}>Grounded in live PH Payroll &amp; DOLE rules</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              className="brix-btn brix-btn--ghost brix-btn--sm"
              style={{ fontSize: 11.5, padding: "4px 10px" }}
              onClick={() => handleSend(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 170, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              background: m.role === "user" ? "#296ef1" : "var(--brix-surface-2)",
              color: m.role === "user" ? "#ffffff" : "var(--brix-ink)",
              padding: "9px 14px",
              borderRadius: 18,
              fontSize: 13,
              lineHeight: 1.48,
              maxWidth: "85%"
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form
        className="shift-ai-pill"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        <input
          type="text"
          className="shift-ai-input"
          placeholder="Ask Shift AI about payroll net pay, SSS/PhilHealth, BIR 2316, or pending leaves..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="brix-btn brix-btn--primary brix-btn--sm" style={{ borderRadius: 999 }}>
          Ask Shift
        </button>
      </form>
    </section>
  );
}
