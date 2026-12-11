/* Brix Platform · Authentic Apple Weather Atmospheric Sky Backdrop
 * Serene true-to-life iOS/macOS sky gradients, soft zenith atmospheric scatter, crisp starfields, fine rain & snow
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React from "react";

const RAIN_STREAKS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 3.1 + (i % 4) * 0.9) % 100}%`,
  delay: `${((i * 0.17) % 1.2).toFixed(2)}s`,
  dur: `${(0.55 + (i % 5) * 0.09).toFixed(2)}s`,
  opacity: 0.16 + (i % 4) * 0.08,
  height: 14 + (i % 4) * 6
}));

const SNOW_PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.8 + (i % 5) * 1.4) % 100}%`,
  delay: `${((i * 0.43) % 5.0).toFixed(2)}s`,
  dur: `${(5.2 + (i % 5) * 1.1).toFixed(2)}s`,
  size: 1.8 + (i % 3) * 1.1,
  opacity: 0.35 + (i % 4) * 0.14
}));

const NIGHT_STARS = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 6.7 + (i % 5) * 2.3) % 98}%`,
  top: `${(i * 4.9 + (i % 3) * 3.7) % 68}%`,
  size: i % 7 === 0 ? 2 : 1.2,
  delay: `${((i * 0.38) % 4.0).toFixed(2)}s`
}));

export default function WeatherSkyBackdrop({ sky = "sun", compact = false }) {
  const mode = String(sky || "sun").toLowerCase();
  const isSun = mode === "sun" || mode === "dusk";
  const isNight = mode === "night";
  const isCloudy = mode === "partly-cloudy" || mode === "fog";
  const isRain = mode === "rain" || mode === "storm";
  const isStorm = mode === "storm";
  const isSnow = mode === "snow" || mode === "alpine";

  return (
    <div className={`brix-apple-sky brix-apple-sky--${mode}`} aria-hidden="true">
      {/* Subtle Apple Weather zenith atmospheric light scatter (Zero cartoon sun/rays) */}
      {isSun && <div className="brix-apple-sky__zenith" />}

      {/* Soft high-altitude wispy cirrus veil for partly cloudy / fog */}
      {(isCloudy || isSun) && <div className="brix-apple-sky__veil" />}

      {/* Crisp pinpoint Apple Weather night starfield */}
      {isNight && (
        <div className="brix-apple-sky__stars">
          {NIGHT_STARS.slice(0, compact ? 16 : 36).map((st) => (
            <span
              key={st.id}
              className="brix-apple-sky__star"
              style={{
                left: st.left,
                top: st.top,
                width: st.size,
                height: st.size,
                animationDelay: st.delay
              }}
            />
          ))}
        </div>
      )}

      {/* Fine translucent rain streaks */}
      {isRain && (
        <div className="brix-apple-sky__rain">
          {RAIN_STREAKS.slice(0, compact ? 18 : 34).map((d) => (
            <span
              key={d.id}
              className="brix-apple-sky__drop"
              style={{
                left: d.left,
                height: d.height,
                opacity: d.opacity,
                animationDelay: d.delay,
                animationDuration: d.dur
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle distant sheet-lightning illumination on storm deck */}
      {isStorm && <div className="brix-apple-sky__flash" />}

      {/* Delicate alpine snow flurries */}
      {isSnow && (
        <div className="brix-apple-sky__snow">
          {SNOW_PARTICLES.slice(0, compact ? 14 : 28).map((f) => (
            <span
              key={f.id}
              className="brix-apple-sky__flake"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDelay: f.delay,
                animationDuration: f.dur
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
