/* Brix Platform · Real-Time Live Weather Service (Open-Meteo Zero-Key Live Telemetry + Auto-Refresh)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import { useCallback, useEffect, useState } from "react";

export const WEATHER_CAMPUSES = [
  { id: "dfw-11", code: "DFW 11.034", shortCode: "DFW", country: "US", city: "Irving, TX", lat: 32.8998, lon: -97.0403, sky: "dusk", fallback: { tempF: 68, highF: 74, lowF: 52, windMph: 11, precip: 10, humidity: 44, dewF: 45, cond: "Mostly Clear", icon: "sun", isDay: 1 } },
  { id: "mnl-01", code: "MNL 01.008", shortCode: "MNL", country: "PH", city: "Manila / Laguna, PH", lat: 14.5995, lon: 120.9842, sky: "sun", fallback: { tempF: 86, highF: 90, lowF: 77, windMph: 9, precip: 25, humidity: 74, dewF: 75, cond: "Warm Tropical", icon: "partly-cloudy", isDay: 1 } },
  { id: "ceb-02", code: "CEB 02.014", shortCode: "CEB", country: "PH", city: "Cebu IT Park, PH", lat: 10.3157, lon: 123.8854, sky: "sun", fallback: { tempF: 85, highF: 89, lowF: 76, windMph: 10, precip: 20, humidity: 72, dewF: 74, cond: "Coastal Clear", icon: "sun", isDay: 1 } },
  { id: "sin-03", code: "SIN 03.012", shortCode: "SIN", country: "SG", city: "Jurong West, SG", lat: 1.3404, lon: 103.7090, sky: "rain", fallback: { tempF: 84, highF: 88, lowF: 77, windMph: 8, precip: 45, humidity: 81, dewF: 77, cond: "Passing Showers", icon: "rain", isDay: 1 } },
  { id: "iad-08", code: "IAD 08.112", shortCode: "IAD", country: "US", city: "Ashburn, VA", lat: 39.0438, lon: -77.4874, sky: "night", fallback: { tempF: 48, highF: 54, lowF: 36, windMph: 14, precip: 20, humidity: 58, dewF: 34, cond: "Clear Crisp", icon: "night", isDay: 0 } },
  { id: "tyo-04", code: "TYO 04.019", shortCode: "TYO", country: "JP", city: "Inzai, Tokyo, JP", lat: 35.8317, lon: 140.1456, sky: "partly-cloudy", fallback: { tempF: 54, highF: 59, lowF: 43, windMph: 11, precip: 15, humidity: 56, dewF: 39, cond: "Crisp Fair", icon: "partly-cloudy", isDay: 1 } },
  { id: "dxb-02", code: "DXB 02.005", shortCode: "DXB", country: "AE", city: "Dubai South, UAE", lat: 24.8965, lon: 55.1614, sky: "sun", fallback: { tempF: 79, highF: 83, lowF: 68, windMph: 10, precip: 0, humidity: 46, dewF: 56, cond: "Clear Desert", icon: "sun", isDay: 1 } },
  { id: "ruh-01", code: "RUH 01.009", shortCode: "RUH", country: "SA", city: "Riyadh Cloud Park, SA", lat: 24.7136, lon: 46.6753, sky: "sun", fallback: { tempF: 75, highF: 80, lowF: 58, windMph: 9, precip: 0, humidity: 26, dewF: 38, cond: "Sunny Dry", icon: "sun", isDay: 1 } },
  { id: "fra-05", code: "FRA 05.014", shortCode: "FRA", country: "DE", city: "Frankfurt, DE", lat: 50.1109, lon: 8.6821, sky: "partly-cloudy", fallback: { tempF: 43, highF: 47, lowF: 35, windMph: 13, precip: 30, humidity: 76, dewF: 36, cond: "Cool Overcast", icon: "partly-cloudy", isDay: 1 } },
  { id: "lhr-06", code: "LHR 06.011", shortCode: "LHR", country: "GB", city: "Slough, London, UK", lat: 51.5095, lon: -0.5954, sky: "rain", fallback: { tempF: 46, highF: 50, lowF: 40, windMph: 14, precip: 40, humidity: 80, dewF: 40, cond: "Light Drizzle", icon: "rain", isDay: 1 } },
  { id: "bom-02", code: "BOM 02.016", shortCode: "BOM", country: "IN", city: "Navi Mumbai, IN", lat: 19.0330, lon: 73.0297, sky: "sun", fallback: { tempF: 84, highF: 89, lowF: 72, windMph: 9, precip: 5, humidity: 58, dewF: 67, cond: "Clear Warm", icon: "sun", isDay: 1 } },
  { id: "syd-01", code: "SYD 01.007", shortCode: "SYD", country: "AU", city: "Sydney West, AU", lat: -33.8688, lon: 151.2093, sky: "sun", fallback: { tempF: 77, highF: 82, lowF: 66, windMph: 12, precip: 15, humidity: 60, dewF: 62, cond: "Coastal Sun", icon: "sun", isDay: 1 } },
  { id: "cmh-05", code: "CMH 05.019", shortCode: "CMH", country: "US", city: "New Albany, OH", lat: 40.0812, lon: -82.8088, sky: "storm", fallback: { tempF: 39, highF: 44, lowF: 31, windMph: 22, precip: 35, humidity: 72, dewF: 31, cond: "Gusty Overcast", icon: "partly-cloudy", isDay: 1 } },
  { id: "phx-03", code: "PHX 03.008", shortCode: "PHX", country: "US", city: "Mesa, AZ", lat: 33.3652, lon: -111.6713, sky: "sun", fallback: { tempF: 76, highF: 82, lowF: 55, windMph: 6, precip: 0, humidity: 18, dewF: 29, cond: "Sunny Dry", icon: "sun", isDay: 1 } },
  { id: "pdx-02", code: "PDX 02.041", shortCode: "PDX", country: "US", city: "Hillsboro, OR", lat: 45.5428, lon: -122.9195, sky: "rain", fallback: { tempF: 46, highF: 51, lowF: 39, windMph: 12, precip: 60, humidity: 84, dewF: 41, cond: "Light Rain", icon: "rain", isDay: 1 } },
  { id: "slc-04", code: "SLC 04.012", shortCode: "SLC", country: "US", city: "West Jordan, UT", lat: 40.6097, lon: -111.9391, sky: "alpine", fallback: { tempF: 41, highF: 47, lowF: 28, windMph: 15, precip: 15, humidity: 36, dewF: 17, cond: "Alpine Clear", icon: "snow", isDay: 1 } }
];

export function wmoToWeather(code, isDay = 1) {
  if (code === 0) return { label: isDay ? "Clear Sky" : "Clear Night", icon: isDay ? "sun" : "night", sky: isDay ? "sun" : "night" };
  if (code <= 3) return { label: isDay ? "Partly Cloudy" : "Cloudy Night", icon: isDay ? "partly-cloudy" : "night", sky: isDay ? "partly-cloudy" : "night" };
  if (code <= 48) return { label: "Fog / Haze", icon: "fog", sky: "partly-cloudy" };
  if (code <= 67) return { label: "Rain / Showers", icon: "rain", sky: "rain" };
  if (code <= 77) return { label: "Snow / Sleet", icon: "snow", sky: "snow" };
  if (code <= 82) return { label: "Rain Showers", icon: "rain", sky: "rain" };
  return { label: "Storm Advisory", icon: "storm", sky: "storm" };
}

function buildFallbackHourly(fb) {
  const nowHr = new Date().getHours();
  return Array.from({ length: 8 }, (_, idx) => {
    const hr = (nowHr + idx) % 24;
    const label = idx === 0 ? "Now" : `${hr % 12 || 12}${hr >= 12 ? "PM" : "AM"}`;
    const delta = Math.round(Math.sin((idx / 7) * Math.PI) * 4);
    return { label, temp: fb.tempF + delta, icon: fb.icon };
  });
}

function buildFallbackDaily(fb) {
  return Array.from({ length: 5 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const day = idx === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });
    return {
      day,
      low: fb.lowF - (idx % 2),
      high: fb.highF + ((idx + 1) % 3),
      icon: fb.icon,
      precip: fb.precip
    };
  });
}

function initialMap() {
  const init = {};
  WEATHER_CAMPUSES.forEach((c) => {
    init[c.id] = {
      ...c.fallback,
      sky: c.sky,
      hourly: buildFallbackHourly(c.fallback),
      daily: buildFallbackDaily(c.fallback),
      live: false,
      updatedAt: null
    };
  });
  return init;
}

export async function fetchCampusWeather(campus) {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${campus.lat}&longitude=${campus.lon}` +
      `&current=temperature_2m,relative_humidity_2m,dew_point_2m,wind_speed_10m,weather_code,is_day` +
      `&hourly=temperature_2m,precipitation_probability,weather_code,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=5`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather HTTP error");
    const data = await res.json();
    const cur = data?.current;
    if (!cur) throw new Error("Missing current block");

    const isDay = cur.is_day ?? 1;
    const info = wmoToWeather(cur.weather_code ?? 0, isDay);

    // Slice real next 8 hours starting from current local hour
    const nowTime = Date.now();
    const hTimes = data.hourly?.time || [];
    let startIdx = hTimes.findIndex((t) => new Date(t).getTime() >= nowTime - 3600000);
    if (startIdx < 0) startIdx = 0;

    const hourly = Array.from({ length: 8 }, (_, offset) => {
      const i = Math.min(hTimes.length - 1, startIdx + offset);
      const dt = hTimes[i] ? new Date(hTimes[i]) : new Date(nowTime + offset * 3600000);
      const hr = dt.getHours();
      const label = offset === 0 ? "Now" : `${hr % 12 || 12}${hr >= 12 ? "PM" : "AM"}`;
      const hInfo = wmoToWeather(data.hourly?.weather_code?.[i] ?? cur.weather_code ?? 0, data.hourly?.is_day?.[i] ?? isDay);
      return {
        label,
        temp: Math.round(data.hourly?.temperature_2m?.[i] ?? cur.temperature_2m),
        icon: hInfo.icon
      };
    });

    const dTimes = data.daily?.time || [];
    const daily = Array.from({ length: Math.min(5, dTimes.length || 5) }, (_, i) => {
      const dt = dTimes[i] ? new Date(`${dTimes[i]}T12:00:00`) : new Date(nowTime + i * 86400000);
      const day = i === 0 ? "Today" : dt.toLocaleDateString("en-US", { weekday: "short" });
      const dInfo = wmoToWeather(data.daily?.weather_code?.[i] ?? cur.weather_code ?? 0, 1);
      return {
        day,
        low: Math.round(data.daily?.temperature_2m_min?.[i] ?? campus.fallback.lowF),
        high: Math.round(data.daily?.temperature_2m_max?.[i] ?? campus.fallback.highF),
        icon: dInfo.icon,
        precip: Math.round(data.daily?.precipitation_probability_max?.[i] ?? 0)
      };
    });

    return {
      tempF: Math.round(cur.temperature_2m),
      highF: daily[0]?.high ?? campus.fallback.highF,
      lowF: daily[0]?.low ?? campus.fallback.lowF,
      windMph: Math.round(cur.wind_speed_10m ?? campus.fallback.windMph),
      humidity: Math.round(cur.relative_humidity_2m ?? campus.fallback.humidity),
      dewF: Math.round(cur.dew_point_2m ?? campus.fallback.dewF),
      precip: Math.round(data.hourly?.precipitation_probability?.[startIdx] ?? daily[0]?.precip ?? 0),
      cond: info.label,
      icon: info.icon,
      sky: info.sky,
      isDay,
      hourly,
      daily,
      live: true,
      updatedAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })
    };
  } catch {
    return {
      ...campus.fallback,
      sky: campus.sky,
      hourly: buildFallbackHourly(campus.fallback),
      daily: buildFallbackDaily(campus.fallback),
      live: false,
      updatedAt: null
    };
  }
}

export function useLiveCampusWeather(refreshMs = 300000) {
  const [weatherMap, setWeatherMap] = useState(initialMap);
  const [syncing, setSyncing] = useState(false);

  const refreshAll = useCallback(async () => {
    setSyncing(true);
    const entries = await Promise.all(
      WEATHER_CAMPUSES.map(async (c) => [c.id, await fetchCampusWeather(c)])
    );
    const next = {};
    entries.forEach(([id, val]) => { next[id] = val; });
    setWeatherMap(next);
    setSyncing(false);
  }, []);

  useEffect(() => {
    refreshAll();
    const timer = setInterval(refreshAll, refreshMs);
    return () => clearInterval(timer);
  }, [refreshAll, refreshMs]);

  return { weatherMap, syncing, refreshAll };
}
