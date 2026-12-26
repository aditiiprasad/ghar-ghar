import { create } from "zustand";

/** Real weather for Gurugram from Open-Meteo (free, no key). If it cannot be reached, a made-up forecast is shown and says so. */
export interface Forecast { live: boolean; temp: number; feels: number; humidity: number; wind: number; code: number; day: boolean; days: { name: string; code: number; max: number; min: number }[] }
const names = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const pretend = (): Forecast => ({ live: false, temp: 24, feels: 25, humidity: 48, wind: 8, code: 2, day: true, days: Array.from({ length: 5 }, (_, i) => ({ name: names[(new Date().getDay() + i) % 7], code: [2, 0, 1, 61, 3][i], max: 27 - (i % 3), min: 14 + (i % 2) })) });
const URL = "https://api.open-meteo.com/v1/forecast?latitude=28.46&longitude=77.03&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=5";

export const useForecast = create<{ now: Forecast | null; load: () => void }>((set, get) => {
  let asked = 0;
  return {
    now: null,
    load: () => {
      if (Date.now() - asked < 15 * 60_000) return;
      asked = Date.now();
      fetch(URL, { signal: AbortSignal.timeout(7000) }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d) => {
        const c = d.current, q = d.daily;
        set({ now: { live: true, temp: Math.round(c.temperature_2m), feels: Math.round(c.apparent_temperature), humidity: Math.round(c.relative_humidity_2m), wind: Math.round(c.wind_speed_10m), code: c.weather_code, day: !!c.is_day, days: q.time.map((t: string, i: number) => ({ name: names[new Date(`${t}T12:00:00Z`).getUTCDay()], code: q.weather_code[i], max: Math.round(q.temperature_2m_max[i]), min: Math.round(q.temperature_2m_min[i]) })) } });
      }).catch(() => { if (!get().now) set({ now: pretend() }); asked = Date.now() - 13 * 60_000; });
    },
  };
});
export type Sky = "sun" | "cloud" | "fog" | "rain" | "storm" | "snow";
export const skyOf = (code: number): Sky => (code <= 1 ? "sun" : code <= 3 ? "cloud" : code <= 48 ? "fog" : code >= 95 ? "storm" : (code >= 71 && code <= 77) || code === 85 || code === 86 ? "snow" : "rain");
export const skyWords: Record<Sky, string> = { sun: "Clear", cloud: "Cloudy", fog: "Hazy", rain: "Rain", storm: "Thunderstorm", snow: "Snow. In Gurgaon!" };
