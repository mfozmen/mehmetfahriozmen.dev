import { describe, it, expect } from "vitest";
import { generateBgStars, applyStarDrift, lastWrapTimeOnAxis } from "@/lib/galaxyStars";

const W = 948;
const H = 600;
const CX = W / 2;
const CY = H / 2;
const STAR_COUNT = 1200;

function countInCircle(
  positions: { x: number; y: number }[],
  cx: number,
  cy: number,
  radius: number,
) {
  return positions.filter((s) => {
    const dx = s.x - cx;
    const dy = s.y - cy;
    return Math.sqrt(dx * dx + dy * dy) < radius;
  }).length;
}

function densityInCircle(
  positions: { x: number; y: number }[],
  cx: number,
  cy: number,
  radius: number,
) {
  const count = countInCircle(positions, cx, cy, radius);
  return count / (Math.PI * radius * radius);
}

function edgeBandDensity(
  positions: { x: number; y: number }[],
  w: number,
  h: number,
  bandWidth: number,
) {
  const count = positions.filter(
    (s) => s.x > w - bandWidth && s.y > h / 2 - 100 && s.y < h / 2 + 100,
  ).length;
  return count / (bandWidth * 200);
}

describe("Star density distribution", () => {
  const stars = generateBgStars(W, H, STAR_COUNT);

  it("generates the expected number of stars", () => {
    expect(stars).toHaveLength(STAR_COUNT);
  });

  it("center region (100px radius) has 3x+ density vs edge band at t=0", () => {
    const centerD = densityInCircle(stars, CX, CY, 100);
    const edgeD = edgeBandDensity(stars, W, H, 100);
    const ratio = centerD / Math.max(edgeD, 0.001);
    expect(ratio, `Got ${ratio.toFixed(1)}x`).toBeGreaterThanOrEqual(3);
  });

  it("at least 15% of all stars are within 100px of center", () => {
    const count = countInCircle(stars, CX, CY, 100);
    expect(count / stars.length).toBeGreaterThanOrEqual(0.15);
  });
});

describe("Star drift behavior", () => {
  const stars = generateBgStars(W, H, STAR_COUNT);

  it("stars have measurable linear displacement over time", () => {
    // After 10 seconds of drift, average star should have moved noticeably
    const t = 10; // seconds (time is already in seconds in the component)
    const drifted = stars.map((s) => applyStarDrift(s, t, W, H));

    let totalDisplacement = 0;
    for (let i = 0; i < stars.length; i++) {
      const dx = drifted[i].x - stars[i].x;
      const dy = drifted[i].y - stars[i].y;
      // Account for wrapping — if displacement > half canvas, star wrapped
      const absDx = Math.abs(dx) > W / 2 ? W - Math.abs(dx) : Math.abs(dx);
      const absDy = Math.abs(dy) > H / 2 ? H - Math.abs(dy) : Math.abs(dy);
      totalDisplacement += Math.sqrt(absDx * absDx + absDy * absDy);
    }
    const avgDisplacement = totalDisplacement / stars.length;

    // After 10s at driftSpeed=3, near-layer stars should move ~39px
    // Average across layers should be at least 10px
    expect(
      avgDisplacement,
      `Average displacement after 10s should be >10px, got ${avgDisplacement.toFixed(1)}px`,
    ).toBeGreaterThan(10);
  });

  describe("center density maintained during drift", () => {
    const driftTimes = [0, 30, 60, 120, 200];

    it.each(driftTimes)(
      "center has 2x+ edge density at t=%is",
      (t) => {
        const drifted = stars.map((s) => applyStarDrift(s, t, W, H));
        const centerD = densityInCircle(drifted, CX, CY, 100);
        const edgeD = edgeBandDensity(drifted, W, H, 100);
        const ratio = centerD / Math.max(edgeD, 0.001);
        expect(
          ratio,
          `At t=${t}s: center/edge ratio = ${ratio.toFixed(1)}x`,
        ).toBeGreaterThanOrEqual(2);
      },
    );
  });

  it("wrapped stars reappear inside the canvas, however long the page stays open", () => {
    for (const t of [60, 600, 3600]) {
      const wrapped = stars.map((s) => applyStarDrift(s, t, W, H)).filter((s) => s.wrapped);
      expect(wrapped.length).toBeGreaterThan(0);
      const outside = wrapped.filter((s) => s.x < 0 || s.x > W || s.y < 0 || s.y > H);
      expect(outside, `t=${t}`).toEqual([]);
    }
  });

  describe("star fade-in after wrap", () => {
    // Find a star that wraps by advancing time until it leaves the canvas
    function findWrapTime(star: ReturnType<typeof generateBgStars>[0]): number | null {
      // Use fine steps (0.1s) to find the wrap moment precisely
      for (let t = 1; t <= 5000; t++) {
        const time = t * 0.1;
        const result = applyStarDrift(star, time, W, H);
        if (result.wrapped) return time;
      }
      return null;
    }

    it("applyStarDrift returns fadeIn=1 for unwrapped stars", () => {
      // At t=0 no star has wrapped
      const result = applyStarDrift(stars[0], 0, W, H);
      expect(result.fadeIn).toBe(1);
    });

    it("newly wrapped star has fadeIn near 0", () => {
      // Find any star that wraps
      let wrapTime: number | null = null;
      let wrappingStar: (typeof stars)[0] | null = null;
      for (const star of stars) {
        wrapTime = findWrapTime(star);
        if (wrapTime !== null) {
          wrappingStar = star;
          break;
        }
      }
      expect(wrappingStar, "Should find at least one star that wraps").not.toBeNull();

      // Right at wrap time, fadeIn should be near 0
      const atWrap = applyStarDrift(wrappingStar!, wrapTime!, W, H);
      expect(atWrap.fadeIn).toBeLessThan(0.1);
    });

    it("wrapped star reaches full opacity after 2.5 seconds", () => {
      let wrapTime: number | null = null;
      let wrappingStar: (typeof stars)[0] | null = null;
      for (const star of stars) {
        wrapTime = findWrapTime(star);
        if (wrapTime !== null) {
          wrappingStar = star;
          break;
        }
      }
      expect(wrappingStar).not.toBeNull();

      // 2.5s after wrap, fadeIn should be 1
      const after = applyStarDrift(wrappingStar!, wrapTime! + 2.5, W, H);
      expect(after.fadeIn).toBeGreaterThanOrEqual(0.99);
    });

    it("wrapped star is partially faded at 1 second after wrap", () => {
      let wrapTime: number | null = null;
      let wrappingStar: (typeof stars)[0] | null = null;
      for (const star of stars) {
        wrapTime = findWrapTime(star);
        if (wrapTime !== null) {
          wrappingStar = star;
          break;
        }
      }
      expect(wrappingStar).not.toBeNull();

      // 1s after wrap, fadeIn should be between 0.2 and 0.6
      const mid = applyStarDrift(wrappingStar!, wrapTime! + 1, W, H);
      expect(mid.fadeIn).toBeGreaterThan(0.2);
      expect(mid.fadeIn).toBeLessThan(0.7);
    });
  });
});

// --- lastWrapTimeOnAxis ---

describe("lastWrapTimeOnAxis", () => {
  it("returns 0 for a velocity below the epsilon (no drift on this axis)", () => {
    expect(lastWrapTimeOnAxis(0, 500, 100, 948)).toBe(0);
    expect(lastWrapTimeOnAxis(0.0005, 500, 100, 948)).toBe(0);
  });

  it("returns 0 when the star has not reached the edge yet", () => {
    expect(lastWrapTimeOnAxis(-2, -50, 100, 948)).toBe(0);
    expect(lastWrapTimeOnAxis(2, 50, 100, 948)).toBe(0);
  });

  it("measures the crossing of the far edge for a positive velocity", () => {
    // starts at 100, canvas 948 → 848 to the right edge, at 2px/s → 424s
    expect(lastWrapTimeOnAxis(2, 900, 100, 948)).toBeCloseTo(424, 6);
  });

  it("measures the crossing of the near edge for a negative velocity", () => {
    // starts at 100 → 100 to the left edge, at 2px/s → 50s
    expect(lastWrapTimeOnAxis(-2, -200, 100, 948)).toBeCloseTo(50, 6);
  });

  it("accounts for full canvas wraps after the first crossing", () => {
    // 848 to the edge + one full 948 wrap = 1796px at 2px/s → 898s
    expect(lastWrapTimeOnAxis(2, 2000, 100, 948)).toBeCloseTo(898, 6);
  });
});
