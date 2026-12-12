/* Shift OS · Setup -> Preferences (My Filings & My Team's Filings Toggles) & Onboarding Documents
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon, File01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { triggerDownload } from "../services/phPayrollEngine.js";

const PREF_ITEMS = [
  "Official Business",
  "Overtime",
  "Leave",
  "Change Shift",
  "Undertime",
  "201 Update",
  "Time Log",
  "Reimbursement",
  "Loan"
];

const INITIAL_DOCS = [
  { id: "doc-1", name: "Employee Handbook 2026", description: "Company policies, DOLE leave entitlements, and hybrid work rules", fileName: "Shift_Employee_Handbook_2026.pdf" },
  { id: "doc-2", name: "BIR Form 2316 Guide", description: "Annual withholding tax certificate & substituted filing checklist", fileName: "BIR_2316_Employee_Guide.pdf" },
  { id: "doc-3", name: "HMO & Dependents Enrollment Form", description: "Medical coverage tiers and payroll deduction authorization", fileName: "Shift_HMO_Enrollment_2026.pdf" }
];

export default function PreferencesAndDocsHub({ mode = "preferences", onNotify }) {
  const [myPrefs, setMyPrefs] = useState(() => Object.fromEntries(PREF_ITEMS.map((k) => [k, true])));
  const [teamPrefs, setTeamPrefs] = useState(() => Object.fromEntries(PREF_ITEMS.map((k) => [k, true])));
  const [docs, setDocs] = useState(INITIAL_DOCS);

  const toggleAll = (setter, currentObj) => {
    const allOn = Object.values(currentObj).every(Boolean);
    setter(Object.fromEntries(PREF_ITEMS.map((k) => [k, !allOn])));
  };

  if (mode === "documents") {
    return (
      <section className="brix-card" style={{ gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Documents ({docs.length} documents)</h3>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--brix-muted)" }}>Files and links for your onboarding and HR compliance.</p>
          </div>
          <label className="brix-btn brix-btn--primary brix-btn--sm" style={{ cursor: "pointer" }}>
            <input
              type="file"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setDocs((prev) => [{ id: `doc-${Date.now()}`, name: file.name.replace(/\.[^.]+$/, ""), description: "Uploaded by Brian Jess Ragaza", fileName: file.name }, ...prev]);
                onNotify?.(`Uploaded ${file.name} to Shift Documents.`);
              }}
            />
            Upload Document
          </label>
        </div>

        <div className="shift-table-wrap">
          <table className="shift-table">
            <thead>
              <tr><th>Name</th><th>Description</th><th>File Name</th><th>Action</th></tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}>
                  <td style={{ fontWeight: 500 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <HugeiconsIcon icon={File01Icon} size={15} /> {d.name}
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5, color: "var(--brix-muted)" }}>{d.description}</td>
                  <td style={{ fontSize: 12.5 }}>{d.fileName}</td>
                  <td>
                    <button
                      type="button"
                      className="brix-btn brix-btn--ghost brix-btn--sm"
                      onClick={() => {
                        triggerDownload(d.fileName, `SHIFT OS DOCUMENT\n${d.name}\n${d.description}`, "text/plain");
                        onNotify?.(`Downloaded ${d.fileName}.`);
                      }}
                    >
                      <HugeiconsIcon icon={Download01Icon} size={14} /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 13, color: "var(--brix-muted)" }}>Choose which filing status notifications you receive across web and mobile.</div>
        <button
          type="button"
          className="brix-btn brix-btn--primary brix-btn--sm"
          onClick={() => onNotify?.("Saved notification preferences.")}
        >
          <HugeiconsIcon icon={Tick02Icon} size={14} /> Save Preferences
        </button>
      </div>

      <div className="shift-grid-2">
        {[
          { title: "My filings", sub: "Tell me when the status of a filing of mine changes.", state: myPrefs, set: setMyPrefs },
          { title: "My team's filings", sub: "Tell me when the status of a filing of the people I approve changes.", state: teamPrefs, set: setTeamPrefs }
        ].map((panel) => {
          const allOn = Object.values(panel.state).every(Boolean);
          return (
            <section key={panel.title} className="brix-card" style={{ gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, paddingBottom: 10, borderBottom: "1px solid rgba(128,128,128,0.12)" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{panel.title}</div>
                  <div style={{ fontSize: 12, color: "var(--brix-muted)" }}>{panel.sub}</div>
                </div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--brix-muted)" }}>
                  <span>All</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={allOn}
                    aria-label={`Toggle all ${panel.title}`}
                    className={`shift-ios-switch ${allOn ? "is-on" : ""}`}
                    onClick={() => toggleAll(panel.set, panel.state)}
                  >
                    <span className="shift-ios-switch__thumb" />
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {PREF_ITEMS.map((item) => {
                  const isOn = !!panel.state[item];
                  return (
                    <div key={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", borderRadius: 14, background: "var(--brix-surface-2)", fontSize: 13 }}>
                      <span>{item}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        aria-label={`${panel.title}: ${item}`}
                        className={`shift-ios-switch ${isOn ? "is-on" : ""}`}
                        onClick={() => panel.set((prev) => ({ ...prev, [item]: !prev[item] }))}
                      >
                        <span className="shift-ios-switch__thumb" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
