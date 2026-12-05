import { describe, expect, it } from "vitest";
import { DEFAULT_NIGHT_LIGHT, NIGHT_LIGHT_BOOTSTRAP, nightLightOpacity, normalizeNightLight } from "@/lib/night-light";

describe("night light settings", () => {
  it("defaults to enabled at 50%, without automatic scheduling", () => {
    expect(normalizeNightLight(null)).toEqual({ enabled: true, intensity: 50, automatic: false });
    expect(DEFAULT_NIGHT_LIGHT).toEqual(normalizeNightLight(null));
  });
  it("maps 0–100% to 0–0.4 opacity, with 0.2 at 50%", () => {
    expect(nightLightOpacity({ ...DEFAULT_NIGHT_LIGHT, intensity: 0 }, 12)).toBe(0);
    expect(nightLightOpacity(DEFAULT_NIGHT_LIGHT, 12)).toBe(0.2);
    expect(nightLightOpacity({ ...DEFAULT_NIGHT_LIGHT, intensity: 100 }, 12)).toBe(0.4);
  });
  it("switching off wins over intensity and scheduling", () => {
    expect(nightLightOpacity({ enabled: false, intensity: 100, automatic: true }, 22)).toBe(0);
  });
  it("automatic scheduling runs from 20:00 inclusive to 07:00 exclusive", () => {
    const settings = { ...DEFAULT_NIGHT_LIGHT, automatic: true };
    expect(nightLightOpacity(settings, 19)).toBe(0);
    expect(nightLightOpacity(settings, 20)).toBe(0.2);
    expect(nightLightOpacity(settings, 0)).toBe(0.2);
    expect(nightLightOpacity(settings, 6)).toBe(0.2);
    expect(nightLightOpacity(settings, 7)).toBe(0);
  });
  it("bounds saved intensity and tolerates invalid saved preferences", () => {
    expect(normalizeNightLight({ intensity: 200 }).intensity).toBe(100);
    expect(normalizeNightLight({ intensity: -1 }).intensity).toBe(0);
    expect(normalizeNightLight({ intensity: NaN }).intensity).toBe(50);
    expect(normalizeNightLight({ enabled: false, intensity: 75, automatic: true })).toEqual({ enabled: false, intensity: 75, automatic: true });
  });
  it("the first-paint script respects saved on/off and intensity, and blocked storage", () => {
    const values: string[] = [];
    const doc = { documentElement: { style: { setProperty: (_key: string, value: string) => values.push(value) } } };
    const run = (getItem: () => string | null) => new Function("document", "localStorage", NIGHT_LIGHT_BOOTSTRAP)(doc, { getItem });
    run(() => null);
    run(() => JSON.stringify({ enabled: false, intensity: 50 }));
    run(() => JSON.stringify({ enabled: true, intensity: 75 }));
    run(() => { throw new Error("Storage blocked"); });
    expect(values).toEqual(["0.2", "0", "0.3", "0.2"]);
  });
});