/* Brix Platform · Authentic Apple Weather SF Symbols Multicolor Vector Icons
 * Unique SVG gradient IDs via useId() · True Apple sun.max.fill, cloud.sun.fill, cloud.rain.fill, cloud.bolt.rain.fill, cloud.snow.fill, cloud.fog.fill & moon.stars.fill
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useId } from "react";

export default function IosWeatherIcon({ kind = "sun", size = 24 }) {
  const uid = useId().replace(/:/g, "");
  const s = size;

  // moon.stars.fill
  if (kind === "night") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`moon-${uid}`} x1="7" y1="5" x2="27" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF6CC" />
            <stop offset="55%" stopColor="#FFD60A" />
            <stop offset="100%" stopColor="#FF9F0A" />
          </linearGradient>
        </defs>
        <path
          d="M25.4 22.8A10.8 10.8 0 0 1 13.2 10.6c0-1.6.35-3.1.98-4.46A11.4 11.4 0 1 0 29.86 21.82c-1.36.63-2.86.98-4.46.98Z"
          fill={`url(#moon-${uid})`}
        />
        <path
          d="M25.5 6.2c.3 2.1 1.1 2.9 3.2 3.2-2.1.3-2.9 1.1-3.2 3.2-.3-2.1-1.1-2.9-3.2-3.2 2.1-.3 2.9-1.1 3.2-3.2Z"
          fill="#FFF7D6"
        />
        <path
          d="M30.2 13c.16 1.1.6 1.55 1.7 1.7-1.1.16-1.54.6-1.7 1.7-.16-1.1-.6-1.54-1.7-1.7 1.1-.15 1.54-.6 1.7-1.7Z"
          fill="#FFE885"
        />
      </svg>
    );
  }

  // cloud.sun.fill (Sun peeking top-right with Apple pill rays behind plump shaded cloud)
  if (kind === "partly-cloudy") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`csun-${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFF176" />
            <stop offset="55%" stopColor="#FFD60A" />
            <stop offset="100%" stopColor="#FF9F0A" />
          </radialGradient>
          <linearGradient id={`ccloud-${uid}`} x1="16" y1="14" x2="18" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.92" />
          </linearGradient>
        </defs>
        {/* Top-right Apple sun rays */}
        <g stroke="#FFD60A" strokeWidth="2.4" strokeLinecap="round">
          <path d="M22.5 4.2v2.2" />
          <path d="M31.8 13.5h-2.2" />
          <path d="M29.1 6.9l-1.6 1.6" />
          <path d="M15.9 6.9l1.6 1.6" />
          <path d="M29.1 20.1l-1.6-1.6" />
        </g>
        <circle cx="22.5" cy="13.5" r="5.6" fill={`url(#csun-${uid})`} />
        {/* Plump Apple SF Cloud */}
        <path
          d="M11.6 29.2h14.4a5.4 5.4 0 0 0 .92-10.72A7.6 7.6 0 0 0 12.1 16.6a6.2 6.2 0 0 0-.5 12.6Z"
          fill={`url(#ccloud-${uid})`}
        />
      </svg>
    );
  }

  // cloud.rain.fill
  if (kind === "rain") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`rcloud-${uid}`} x1="18" y1="6" x2="18" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#B8C7D9" />
          </linearGradient>
          <linearGradient id={`rdrop-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64D2FF" />
            <stop offset="100%" stopColor="#0A84FF" />
          </linearGradient>
        </defs>
        <path
          d="M10.8 22.8h14.4a5.2 5.2 0 0 0 .9-10.32A7.4 7.4 0 0 0 11.4 10.6a6 6 0 0 0-.6 12.2Z"
          fill={`url(#rcloud-${uid})`}
        />
        <g stroke={`url(#rdrop-${uid})`} strokeWidth="2.6" strokeLinecap="round">
          <path d="M12.6 25.8 11 30.2" />
          <path d="M18.4 25.8 16.8 31.4" />
          <path d="M24.2 25.8 22.6 30.2" />
        </g>
      </svg>
    );
  }

  // cloud.snow.fill
  if (kind === "snow") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`scloud-${uid}`} x1="18" y1="5" x2="18" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M10.8 21.8h14.4a5.2 5.2 0 0 0 .9-10.32A7.4 7.4 0 0 0 11.4 9.6a6 6 0 0 0-.6 12.2Z"
          fill={`url(#scloud-${uid})`}
        />
        <circle cx="12.5" cy="26.2" r="1.8" fill="#E0F2FE" />
        <circle cx="18" cy="28.6" r="1.9" fill="#FFFFFF" />
        <circle cx="23.5" cy="26.2" r="1.8" fill="#E0F2FE" />
        <circle cx="15.2" cy="31.4" r="1.4" fill="#BAE6FD" />
        <circle cx="20.8" cy="31.4" r="1.4" fill="#BAE6FD" />
      </svg>
    );
  }

  // cloud.bolt.rain.fill
  if (kind === "storm") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`stcloud-${uid}`} x1="18" y1="5" x2="18" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id={`bolt-${uid}`} x1="18" y1="20" x2="18" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE66D" />
            <stop offset="100%" stopColor="#FF9F0A" />
          </linearGradient>
        </defs>
        <path
          d="M10.8 21.6h14.4a5.2 5.2 0 0 0 .9-10.32A7.4 7.4 0 0 0 11.4 9.4a6 6 0 0 0-.6 12.2Z"
          fill={`url(#stcloud-${uid})`}
        />
        <path d="M19.4 20.6 14.8 27h3.6l-1.5 5.4 6.2-7.6h-3.8l1.6-4.2Z" fill={`url(#bolt-${uid})`} />
        <path d="M11.6 25.4 10.4 28.8M25.6 25.4 24.4 28.8" stroke="#64D2FF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  // cloud.fog.fill
  if (kind === "fog") {
    return (
      <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`fcloud-${uid}`} x1="18" y1="5" x2="18" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M10.8 21.6h14.4a5.2 5.2 0 0 0 .9-10.32A7.4 7.4 0 0 0 11.4 9.4a6 6 0 0 0-.6 12.2Z"
          fill={`url(#fcloud-${uid})`}
        />
        <path d="M8.5 25.8h19M11 29.8h14" stroke="#E2E8F0" strokeWidth="2.6" strokeLinecap="round" opacity="0.88" />
      </svg>
    );
  }

  // Default: Apple Weather sun.max.fill (Glowing yellow-amber orb + 8 bold rounded pill rays)
  return (
    <svg width={s} height={s} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`sun-${uid}`} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#FFF59D" />
          <stop offset="52%" stopColor="#FFD60A" />
          <stop offset="100%" stopColor="#FF9F0A" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="7.4" fill={`url(#sun-${uid})`} />
      <g stroke="#FFD60A" strokeWidth="2.9" strokeLinecap="round">
        <path d="M18 3.6v3.2" />
        <path d="M18 29.2v3.2" />
        <path d="M3.6 18h3.2" />
        <path d="M29.2 18h3.2" />
        <path d="M7.8 7.8l2.3 2.3" />
        <path d="M25.9 25.9l2.3 2.3" />
        <path d="M28.2 7.8l-2.3 2.3" />
        <path d="M10.1 25.9l-2.3 2.3" />
      </g>
    </svg>
  );
}
