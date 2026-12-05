import { useSyncExternalStore } from "react";

export type NightLightSettings = { enabled: boolean; intensity: number; automatic: boolean };
export const NIGHT_LIGHT_KEY = "examio-night-light";
export const DEFAULT_NIGHT_LIGHT: NightLightSettings = { enabled: true, intensity: 50, automatic: false };

// Self-contained functions also run in the head script before the first paint.
export function normalizeNightLight(value: unknown): NightLightSettings {
  const settings = value && typeof value === "object" ? value as Partial<NightLightSettings> : {};
  return {
    enabled: typeof settings.enabled === "boolean" ? settings.enabled : true,
    intensity: typeof settings.intensity === "number" && Number.isFinite(settings.intensity) ? Math.min(100, Math.max(0, settings.intensity)) : 50,
    automatic: settings.automatic === true,
  };
}

export function nightLightOpacity(settings: NightLightSettings, hour: number): number {
  return settings.enabled && (!settings.automatic || hour >= 20 || hour < 7) ? settings.intensity * 0.004 : 0;
}

export const NIGHT_LIGHT_BOOTSTRAP = `(() => {
  const normalize = ${normalizeNightLight.toString()};
  const opacity = ${nightLightOpacity.toString()};
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem("examio-night-light") || "null"); } catch {}
  document.documentElement.style.setProperty("--night-light-opacity", String(opacity(normalize(saved), new Date().getHours())));
})();`;

let current = DEFAULT_NIGHT_LIGHT;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const useNightLight = () => useSyncExternalStore(subscribe, () => current, () => DEFAULT_NIGHT_LIGHT);

function apply() {
  document.documentElement.style.setProperty("--night-light-opacity", String(nightLightOpacity(current, new Date().getHours())));
}

function readSettings() {
  try { current = normalizeNightLight(JSON.parse(localStorage.getItem(NIGHT_LIGHT_KEY) || "null")); }
  catch { current = DEFAULT_NIGHT_LIGHT; }
  apply();
  listeners.forEach((listener) => listener());
}

export function updateNightLight(change: Partial<NightLightSettings>) {
  current = normalizeNightLight({ ...current, ...change });
  try { localStorage.setItem(NIGHT_LIGHT_KEY, JSON.stringify(current)); } catch { /* Still works when storage is unavailable. */ }
  apply();
  listeners.forEach((listener) => listener());
}

// Mounted once in the root, including auth, fullscreen sessions and admin routes.
export function startNightLight() {
  readSettings();
  const timer = window.setInterval(apply, 1000);
  const onStorage = (event: StorageEvent) => { if (event.key === NIGHT_LIGHT_KEY || event.key === null) readSettings(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", apply);
  document.addEventListener("visibilitychange", apply);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", apply);
    document.removeEventListener("visibilitychange", apply);
  };
}