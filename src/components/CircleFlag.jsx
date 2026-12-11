/* Brix Platform · Crisp Circular Country Flag SVG Kit (Zero OS Emoji Drift)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useId } from "react";

const COUNTRY_NAMES = {
  PH: "Philippines",
  US: "United States",
  SG: "Singapore",
  JP: "Japan",
  AE: "United Arab Emirates",
  GB: "United Kingdom",
  DE: "Germany",
  AU: "Australia",
  SA: "Saudi Arabia",
  IN: "India",
  KR: "South Korea",
  GLOBAL: "Global"
};

export function inferCountryCode(locationOrCode = "") {
  const s = String(locationOrCode).toUpperCase();
  if (/\b(PH|MNL|CEB|MANILA|LAGUNA|CEBU|PHILIPPINES)\b/.test(s)) return "PH";
  if (/\b(SG|SIN|SINGAPORE|JURONG)\b/.test(s)) return "SG";
  if (/\b(JP|TYO|NRT|TOKYO|INZAI|JAPAN)\b/.test(s)) return "JP";
  if (/\b(AE|UAE|DXB|DUBAI|ABU DHABI)\b/.test(s)) return "AE";
  if (/\b(SA|RUH|RIYADH|NEOM|SAUDI)\b/.test(s)) return "SA";
  if (/\b(GB|UK|LHR|LONDON|SLOUGH)\b/.test(s)) return "GB";
  if (/\b(DE|FRA|FRANKFURT|GERMANY)\b/.test(s)) return "DE";
  if (/\b(AU|SYD|SYDNEY|MELBOURNE|AUSTRALIA)\b/.test(s)) return "AU";
  if (/\b(IN|BOM|MUMBAI|HYDERABAD|INDIA)\b/.test(s)) return "IN";
  if (/\b(KR|ICN|SEOUL|KOREA)\b/.test(s)) return "KR";
  if (/\b(GLOBAL|ALL)\b/.test(s)) return "GLOBAL";
  return "US";
}

export default function CircleFlag({ country = "US", size = 18, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const clipId = `brix-flag-${uid}`;
  const code = String(country || "US").toUpperCase();
  const label = COUNTRY_NAMES[code] || code;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`brix-circle-flag ${className}`.trim()}
      role="img"
      aria-label={label}
      style={{ display: "inline-block", flexShrink: 0, borderRadius: "50%" }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="12" cy="12" r="11.5" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {code === "PH" && (
          <>
            <rect x="0" y="0" width="24" height="12" fill="#0038A8" />
            <rect x="0" y="12" width="24" height="12" fill="#CE1126" />
            <polygon points="0,0 13.5,12 0,24" fill="#FFFFFF" />
            <circle cx="5.2" cy="12" r="2.3" fill="#FCD116" />
            <circle cx="2.3" cy="5.2" r="0.85" fill="#FCD116" />
            <circle cx="2.3" cy="18.8" r="0.85" fill="#FCD116" />
            <circle cx="9.8" cy="12" r="0.85" fill="#FCD116" />
          </>
        )}

        {code === "US" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#FFFFFF" />
            <rect x="0" y="0" width="24" height="2.2" fill="#B22234" />
            <rect x="0" y="4.2" width="24" height="2.2" fill="#B22234" />
            <rect x="0" y="8.4" width="24" height="2.2" fill="#B22234" />
            <rect x="0" y="12.6" width="24" height="2.2" fill="#B22234" />
            <rect x="0" y="16.8" width="24" height="2.2" fill="#B22234" />
            <rect x="0" y="21" width="24" height="3" fill="#B22234" />
            <rect x="0" y="0" width="12.2" height="12.6" fill="#3C3B6E" />
            <circle cx="3.2" cy="3.2" r="0.8" fill="#FFFFFF" />
            <circle cx="6.2" cy="3.2" r="0.8" fill="#FFFFFF" />
            <circle cx="9.2" cy="3.2" r="0.8" fill="#FFFFFF" />
            <circle cx="4.7" cy="6.2" r="0.8" fill="#FFFFFF" />
            <circle cx="7.7" cy="6.2" r="0.8" fill="#FFFFFF" />
            <circle cx="3.2" cy="9.2" r="0.8" fill="#FFFFFF" />
            <circle cx="6.2" cy="9.2" r="0.8" fill="#FFFFFF" />
            <circle cx="9.2" cy="9.2" r="0.8" fill="#FFFFFF" />
          </>
        )}

        {code === "SG" && (
          <>
            <rect x="0" y="0" width="24" height="12" fill="#EF3340" />
            <rect x="0" y="12" width="24" height="12" fill="#FFFFFF" />
            <circle cx="7.2" cy="6.5" r="3.4" fill="#FFFFFF" />
            <circle cx="8.5" cy="6.5" r="2.8" fill="#EF3340" />
            <circle cx="9.6" cy="5.0" r="0.6" fill="#FFFFFF" />
            <circle cx="11.2" cy="6.1" r="0.6" fill="#FFFFFF" />
            <circle cx="10.6" cy="8.0" r="0.6" fill="#FFFFFF" />
            <circle cx="8.6" cy="8.0" r="0.6" fill="#FFFFFF" />
            <circle cx="8.1" cy="6.1" r="0.6" fill="#FFFFFF" />
          </>
        )}

        {code === "JP" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="5.5" fill="#BC002D" />
          </>
        )}

        {code === "AE" && (
          <>
            <rect x="0" y="0" width="24" height="8" fill="#00732F" />
            <rect x="0" y="8" width="24" height="8" fill="#FFFFFF" />
            <rect x="0" y="16" width="24" height="8" fill="#000000" />
            <rect x="0" y="0" width="7.2" height="24" fill="#FF0000" />
          </>
        )}

        {code === "SA" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#006C35" />
            <rect x="5" y="14.5" width="14" height="1.6" rx="0.8" fill="#FFFFFF" />
            <rect x="6.5" y="9" width="11" height="2.2" rx="1" fill="#FFFFFF" opacity="0.92" />
          </>
        )}

        {code === "GB" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#012169" />
            <path d="M0,0 L24,24 M24,0 L0,24" stroke="#FFFFFF" strokeWidth="4.2" />
            <path d="M0,0 L24,24 M24,0 L0,24" stroke="#C8102E" strokeWidth="2.1" />
            <path d="M12,0 V24 M0,12 H24" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M12,0 V24 M0,12 H24" stroke="#C8102E" strokeWidth="3.4" />
          </>
        )}

        {code === "DE" && (
          <>
            <rect x="0" y="0" width="24" height="8" fill="#000000" />
            <rect x="0" y="8" width="24" height="8" fill="#DD0000" />
            <rect x="0" y="16" width="24" height="8" fill="#FFCE00" />
          </>
        )}

        {code === "AU" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#00008B" />
            <rect x="0" y="0" width="12" height="11" fill="#012169" />
            <path d="M0,0 L12,11 M12,0 L0,11" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M6,0 V11 M0,5.5 H12" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M6,0 V11 M0,5.5 H12" stroke="#C8102E" strokeWidth="1.6" />
            <circle cx="6" cy="17.2" r="1.5" fill="#FFFFFF" />
            <circle cx="17.5" cy="7" r="1.0" fill="#FFFFFF" />
            <circle cx="19.5" cy="11.5" r="1.0" fill="#FFFFFF" />
            <circle cx="15.5" cy="13" r="1.0" fill="#FFFFFF" />
            <circle cx="17.5" cy="17.5" r="1.1" fill="#FFFFFF" />
          </>
        )}

        {code === "IN" && (
          <>
            <rect x="0" y="0" width="24" height="8" fill="#FF9933" />
            <rect x="0" y="8" width="24" height="8" fill="#FFFFFF" />
            <rect x="0" y="16" width="24" height="8" fill="#138808" />
            <circle cx="12" cy="12" r="2.6" fill="none" stroke="#000080" strokeWidth="1.1" />
            <circle cx="12" cy="12" r="0.7" fill="#000080" />
          </>
        )}

        {code === "KR" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="5" fill="#C60C30" />
            <path d="M7,12 A5,5 0 0,0 17,12 A2.5,2.5 0 0,0 12,12 A2.5,2.5 0 0,1 7,12 Z" fill="#003478" />
          </>
        )}

        {code === "GLOBAL" && (
          <>
            <rect x="0" y="0" width="24" height="24" fill="#296ef1" />
            <circle cx="12" cy="12" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.9" />
            <ellipse cx="12" cy="12" rx="3.8" ry="7.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.9" />
            <line x1="4.5" y1="12" x2="19.5" y2="12" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.9" />
          </>
        )}
      </g>

      <circle cx="12" cy="12" r="11.35" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.9" />
    </svg>
  );
}
