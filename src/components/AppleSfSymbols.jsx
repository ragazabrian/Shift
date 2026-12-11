/* Brix Platform · Authentic Apple SF Symbols-Style Vector Icon Kit
 * Hand-crafted 24x24 optical SF Symbols geometry (1.75px rounded strokes, crisp Apple proportions)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React from "react";

const SF_GLYPHS = {
  // plus
  Add01Icon: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  // exclamationmark.triangle
  Alert02Icon: (
    <>
      <path d="M10.35 4.2a1.9 1.9 0 0 1 3.3 0l7.45 12.9a1.9 1.9 0 0 1-1.65 2.85H4.55a1.9 1.9 0 0 1-1.65-2.85z" />
      <path d="M12 9.2v4.3" />
      <circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  // chevron.down
  ArrowDown01Icon: <path d="M6.5 9.5 12 15l5.5-5.5" />,
  // chevron.left
  ArrowLeft01Icon: <path d="M14.5 6.5 9 12l5.5 5.5" />,
  // chevron.right
  ArrowRight01Icon: <path d="M9.5 6.5 15 12l-5.5 5.5" />,
  // arrow.up
  ArrowUp01Icon: (
    <>
      <path d="M12 18.5V5.5" />
      <path d="M6.5 11 12 5.5 17.5 11" />
    </>
  ),
  // paperclip
  Attachment01Icon: (
    <path d="M15.8 7.6 9.6 13.8a2.3 2.3 0 1 0 3.25 3.25l6.8-6.8a4.2 4.2 0 0 0-5.94-5.94l-7.1 7.1a6 6 0 0 0 8.48 8.48l6-6" />
  ),
  // briefcase
  Briefcase01Icon: (
    <>
      <rect x="3.2" y="7.2" width="17.6" height="12.6" rx="3.2" />
      <path d="M8.8 7.2V5.6A1.8 1.8 0 0 1 10.6 3.8h2.8a1.8 1.8 0 0 1 1.8 1.8v1.6" />
      <path d="M3.2 12.2h17.6" />
    </>
  ),
  // calendar
  Calendar03Icon: (
    <>
      <rect x="3.5" y="4.8" width="17" height="15.7" rx="3.2" />
      <path d="M8 2.8v3.2M16 2.8v3.2M3.5 9.6h17" />
    </>
  ),
  // xmark
  Cancel01Icon: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  // chart.bar.xaxis
  Chart01Icon: (
    <>
      <rect x="4.2" y="12.5" width="3.4" height="7" rx="1.2" />
      <rect x="10.3" y="8.2" width="3.4" height="11.3" rx="1.2" />
      <rect x="16.4" y="4.5" width="3.4" height="15" rx="1.2" />
    </>
  ),
  // checklist
  CheckListIcon: (
    <>
      <path d="M4.2 7.5l1.6 1.6 3-3M11.5 7.5h8.3M4.2 12.5l1.6 1.6 3-3M11.5 12.5h8.3M4.2 17.5l1.6 1.6 3-3M11.5 17.5h8.3" />
    </>
  ),
  // clock
  Clock01Icon: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.5v4.8l3.2 2" />
    </>
  ),
  // cloud
  CloudIcon: (
    <path d="M7.5 18.5h9.6a4.2 4.2 0 0 0 .7-8.34A5.7 5.7 0 0 0 6.7 8.9a4.5 4.5 0 0 0 .8 9.6z" />
  ),
  // bubble.left
  Comment01Icon: (
    <path d="M5.4 18.8 4 20.4V7.2A3.2 3.2 0 0 1 7.2 4h9.6A3.2 3.2 0 0 1 20 7.2v6.6a3.2 3.2 0 0 1-3.2 3.2H7.6z" />
  ),
  // doc.on.doc
  Copy01Icon: (
    <>
      <rect x="8.5" y="8.2" width="11" height="12.5" rx="2.4" />
      <path d="M15.5 8.2V6a2.3 2.3 0 0 0-2.3-2.3H6.8A2.3 2.3 0 0 0 4.5 6v9.2a2.3 2.3 0 0 0 2.3 2.3h1.7" />
    </>
  ),
  // cylinder.split.1x2
  Database01Icon: (
    <>
      <ellipse cx="12" cy="6.2" rx="7.5" ry="2.8" />
      <path d="M4.5 6.2v11.6c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V6.2" />
      <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
    </>
  ),
  // trash
  Delete02Icon: (
    <>
      <path d="M4.5 6.8h15M9.2 6.8V5a1.5 1.5 0 0 1 1.5-1.5h2.6A1.5 1.5 0 0 1 14.8 5v1.8" />
      <path d="M6.4 6.8l.9 11.6a2.2 2.2 0 0 0 2.2 2h5a2.2 2.2 0 0 0 2.2-2l.9-11.6" />
      <path d="M10 10.6v6M14 10.6v6" />
    </>
  ),
  // box.truck
  DeliveryTruck01Icon: (
    <>
      <path d="M3.2 6.8A2.2 2.2 0 0 1 5.4 4.6h8.2a2.2 2.2 0 0 1 2.2 2.2v9.4H3.2z" />
      <path d="M15.8 9.2h3.2l2 2.8v4.2h-5.2" />
      <circle cx="7.4" cy="17.2" r="2.1" />
      <circle cx="17.4" cy="17.2" r="2.1" />
    </>
  ),
  // heart
  FavouriteIcon: (
    <path d="M12 19.6s-7.4-4.5-7.4-9.8A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 7.4 3c0 5.3-7.4 9.8-7.4 9.8z" />
  ),
  // doc.text
  File01Icon: (
    <>
      <path d="M6.2 3.8h7.4l4.2 4.2v11a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2z" />
      <path d="M13.6 3.8V8h4.2M8.2 12.2h7.6M8.2 15.8h5.4" />
    </>
  ),
  // doc
  File02Icon: (
    <>
      <path d="M6.2 3.8h7.4l4.2 4.2v11a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2z" />
      <path d="M13.6 3.8V8h4.2" />
    </>
  ),
  // flag
  Flag02Icon: (
    <>
      <path d="M5.5 4.2v16" />
      <path d="M5.5 5.2h10.8a1.4 1.4 0 0 1 1.1 2.25L15.4 10l2 2.55a1.4 1.4 0 0 1-1.1 2.25H5.5" />
    </>
  ),
  // house
  Home01Icon: (
    <>
      <path d="M3.6 10.6 11.1 4.4a1.4 1.4 0 0 1 1.8 0l7.5 6.2" />
      <path d="M5.8 9.2v9.4a1.8 1.8 0 0 0 1.8 1.8h8.8a1.8 1.8 0 0 0 1.8-1.8V9.2" />
      <path d="M10 20.4v-5.2a1.4 1.4 0 0 1 1.4-1.4h1.2a1.4 1.4 0 0 1 1.4 1.4v5.2" />
    </>
  ),
  // square.stack.3d.up
  Layers01Icon: (
    <>
      <path d="M12 4.2 3.8 8.6 12 13l8.2-4.4z" />
      <path d="M3.8 12.5 12 16.9l8.2-4.4" />
      <path d="M3.8 16.2 12 20.6l8.2-4.4" />
    </>
  ),
  // mappin.and.ellipse
  Location01Icon: (
    <>
      <path d="M12 20.2s6.2-5.4 6.2-10.2a6.2 6.2 0 1 0-12.4 0c0 4.8 6.2 10.2 6.2 10.2z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  // mic
  Mic01Icon: (
    <>
      <rect x="8.8" y="3.8" width="6.4" height="10.2" rx="3.2" />
      <path d="M5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6v3.2M8.8 20.8h6.4" />
    </>
  ),
  // moon
  Moon02Icon: (
    <path d="M19.2 14.4A7.6 7.6 0 0 1 9.6 4.8a7.8 7.8 0 1 0 9.6 9.6z" />
  ),
  // pause.fill
  PauseIcon: (
    <>
      <rect x="6.5" y="5" width="3.8" height="14" rx="1.4" fill="currentColor" stroke="none" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  // play.fill
  PlayIcon: (
    <path d="M7.2 5.4c0-1 1.1-1.6 1.95-1.08l10.2 6.6a1.28 1.28 0 0 1 0 2.16l-10.2 6.6A1.28 1.28 0 0 1 7.2 18.6z" fill="currentColor" stroke="none" />
  ),
  // powerplug
  Plug01Icon: (
    <>
      <path d="M9 3.8v4.2M15 3.8v4.2" />
      <path d="M6.8 8h10.4v3.4a5.2 5.2 0 0 1-10.4 0z" />
      <path d="M12 16.6v3.8" />
    </>
  ),
  // magnifyingglass
  Search01Icon: (
    <>
      <circle cx="10.6" cy="10.6" r="6.4" />
      <path d="M15.4 15.4 20 20" />
    </>
  ),
  // paperplane
  SendIcon: (
    <path d="M20.2 4.2 3.8 10.6l6.4 2.8 2.8 6.4zM10.2 13.4l9.6-9" />
  ),
  // square.and.arrow.up
  Share01Icon: (
    <>
      <path d="M12 14.5V4.2M8.2 7.8 12 4l3.8 3.8" />
      <path d="M5.5 11.5v6.8a2.2 2.2 0 0 0 2.2 2.2h8.6a2.2 2.2 0 0 0 2.2-2.2v-6.8" />
    </>
  ),
  // sidebar.left
  SidebarLeft01Icon: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.2 4.5v15M6 8.5h1.2M6 11.5h1.2" />
    </>
  ),
  // slider.horizontal.3
  SlidersHorizontalIcon: (
    <>
      <path d="M4.2 7.2h15.6M4.2 12h15.6M4.2 16.8h15.6" />
      <circle cx="8.6" cy="7.2" r="2" fill="var(--brix-surface, #fff)" />
      <circle cx="15.4" cy="12" r="2" fill="var(--brix-surface, #fff)" />
      <circle cx="10.4" cy="16.8" r="2" fill="var(--brix-surface, #fff)" />
    </>
  ),
  // sparkles
  SparklesIcon: (
    <>
      <path d="M12 3.6c.5 3.6 1.8 4.9 5.4 5.4-3.6.5-4.9 1.8-5.4 5.4-.5-3.6-1.8-4.9-5.4-5.4 3.6-.5 4.9-1.8 5.4-5.4z" />
      <path d="M18.4 14.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5z" />
    </>
  ),
  // sun.max
  Sun01Icon: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6" />
    </>
  ),
  // tag
  Tag01Icon: (
    <>
      <path d="M12.2 4.2H6.4a2.2 2.2 0 0 0-2.2 2.2v5.8a2.2 2.2 0 0 0 .64 1.56l6.2 6.2a2.2 2.2 0 0 0 3.12 0l5.4-5.4a2.2 2.2 0 0 0 0-3.12l-6.2-6.2a2.2 2.2 0 0 0-1.16-.64z" />
      <circle cx="8.4" cy="8.4" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  // checkmark
  Tick02Icon: <path d="M5.2 12.6 9.8 17.2 19 7.6" />,
  // timer
  Time02Icon: (
    <>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9.2v4.1l2.8 1.6M9.6 3.5h4.8" />
    </>
  ),
  // person.crop.circle
  UserCircleIcon: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="9.4" r="2.7" />
      <path d="M6.8 18.4a5.8 5.8 0 0 1 10.4 0" />
    </>
  ),
  // video
  Video01Icon: (
    <>
      <rect x="3.2" y="6.6" width="12.4" height="10.8" rx="2.8" />
      <path d="M15.6 10.2 20.4 7.4a.8.8 0 0 1 1.2.7v7.8a.8.8 0 0 1-1.2.7l-4.8-2.8z" />
    </>
  ),
  // arrow.down.doc / square.and.arrow.down
  Download01Icon: (
    <>
      <path d="M12 4v11.5m0 0-3.8-3.8M12 15.5l3.8-3.8" />
      <path d="M5 17.2v1.6a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-1.6" />
    </>
  ),
  // arrow.clockwise
  RefreshIcon: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v3.8h-3.8" />
    </>
  )
};

export function HugeiconsIcon({ icon, size = 18, color = "currentColor", strokeWidth = 1.75, className = "", style = {}, ...rest }) {
  const key = typeof icon === "string" ? icon : "SparklesIcon";
  const glyph = SF_GLYPHS[key] || SF_GLYPHS.SparklesIcon;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`brix-sf-icon ${className}`.trim()}
      style={{ display: "inline-block", flexShrink: 0, ...style }}
      aria-hidden="true"
      {...rest}
    >
      {glyph}
    </svg>
  );
}

export const AppleSymbol = HugeiconsIcon;

export const Add01Icon = "Add01Icon";
export const Alert02Icon = "Alert02Icon";
export const ArrowDown01Icon = "ArrowDown01Icon";
export const ArrowLeft01Icon = "ArrowLeft01Icon";
export const ArrowRight01Icon = "ArrowRight01Icon";
export const ArrowUp01Icon = "ArrowUp01Icon";
export const Attachment01Icon = "Attachment01Icon";
export const Briefcase01Icon = "Briefcase01Icon";
export const Calendar03Icon = "Calendar03Icon";
export const Cancel01Icon = "Cancel01Icon";
export const Chart01Icon = "Chart01Icon";
export const CheckListIcon = "CheckListIcon";
export const Clock01Icon = "Clock01Icon";
export const CloudIcon = "CloudIcon";
export const Comment01Icon = "Comment01Icon";
export const Copy01Icon = "Copy01Icon";
export const Database01Icon = "Database01Icon";
export const Delete02Icon = "Delete02Icon";
export const DeliveryTruck01Icon = "DeliveryTruck01Icon";
export const FavouriteIcon = "FavouriteIcon";
export const File01Icon = "File01Icon";
export const File02Icon = "File02Icon";
export const Flag02Icon = "Flag02Icon";
export const Home01Icon = "Home01Icon";
export const Layers01Icon = "Layers01Icon";
export const Location01Icon = "Location01Icon";
export const Mic01Icon = "Mic01Icon";
export const Moon02Icon = "Moon02Icon";
export const PauseIcon = "PauseIcon";
export const PlayIcon = "PlayIcon";
export const Plug01Icon = "Plug01Icon";
export const Search01Icon = "Search01Icon";
export const SendIcon = "SendIcon";
export const Share01Icon = "Share01Icon";
export const SidebarLeft01Icon = "SidebarLeft01Icon";
export const SlidersHorizontalIcon = "SlidersHorizontalIcon";
export const SparklesIcon = "SparklesIcon";
export const Sun01Icon = "Sun01Icon";
export const Tag01Icon = "Tag01Icon";
export const Tick02Icon = "Tick02Icon";
export const Time02Icon = "Time02Icon";
export const UserCircleIcon = "UserCircleIcon";
export const Video01Icon = "Video01Icon";
export const Download01Icon = "Download01Icon";
export const RefreshIcon = "RefreshIcon";
