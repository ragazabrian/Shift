/* Brix Platform · Centralized Physics Motion Presets (Brix Studio Spring Choreography)
 * Powered by Motion (motion/react) · Automatically respects OS & HIG Reduce Motion
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */

export const BRIX_SPRING = {
  snappy: { type: "spring", stiffness: 460, damping: 34, mass: 0.8 },
  gentle: { type: "spring", stiffness: 320, damping: 30, mass: 0.9 },
  pill: { type: "spring", stiffness: 520, damping: 38, mass: 0.7 },
  drawer: { type: "spring", stiffness: 360, damping: 34, mass: 0.85 },
  modal: { type: "spring", stiffness: 420, damping: 32, mass: 0.8 },
  bubble: { type: "spring", stiffness: 440, damping: 30, mass: 0.75 }
};

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12, scale: 0.992 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.996 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
};

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.03
    }
  }
};

export const STAGGER_CARD = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: BRIX_SPRING.gentle
  }
};

export const CHAT_BUBBLE_MOTION = {
  initial: { opacity: 0, y: 14, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.94, transition: { duration: 0.14 } },
  transition: BRIX_SPRING.bubble
};

export const MODAL_BACKDROP_MOTION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.18, ease: "easeOut" }
};

export const MODAL_PANEL_MOTION = {
  initial: { opacity: 0, scale: 0.94, y: 14 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.15 } },
  transition: BRIX_SPRING.modal
};
