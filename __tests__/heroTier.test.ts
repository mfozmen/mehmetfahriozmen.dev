import { describe, it, expect } from "vitest";
import { projects, cardProjects } from "@/data/projects";
import { domains } from "@/data/systemsGraph";
import { ORBIT_SPEEDS, getDomainPosition, getOrbitPosition } from "@/lib/galaxyLayout";
import { systemStarRadius } from "@/lib/galaxyRenderers";

describe("Hero tier — invent.ai", () => {
  it("exactly one project is the hero tier and it is invent.ai", () => {
    const heroes = projects.filter((p) => p.importance === "hero");
    expect(heroes.map((p) => p.id)).toEqual(["inventai"]);
    expect(heroes[0].url).toBe("https://www.invent.ai/");
  });

  it("every hero and primary project has card content (description + 3 highlights)", () => {
    for (const p of projects.filter((p) => p.importance === "hero" || p.importance === "primary")) {
      expect(p.description?.length, p.id).toBeGreaterThan(40);
      expect(p.highlights, p.id).toHaveLength(3);
    }
  });

  it("the retail label sits clear of every orbit path, so no star ever parks on it", () => {
    const W = 948, H = 600;
    const p = getDomainPosition(domains.find((d) => d.id === "retail")!, W, H, W / 2, H / 2);
    let minDist = Infinity;
    for (const orbit of [0, 1, 2]) {
      for (let deg = 0; deg < 360; deg++) {
        const q = getOrbitPosition(orbit, (deg * Math.PI) / 180, W, H, W / 2, H / 2);
        minDist = Math.min(minDist, Math.hypot(p.x - q.x, p.y - q.y));
      }
    }
    expect(minDist).toBeGreaterThanOrEqual(45);
  });

  it("hero star radius is noticeably larger than primary (>=1.4x), not a marginal bump", () => {
    const sf = 1;
    const hero = systemStarRadius("hero", sf);
    const primary = systemStarRadius("primary", sf);
    expect(hero).toBeGreaterThanOrEqual(primary * 1.4);
  });

  it("hero radius dominates every other tier at the same scale factor", () => {
    const sf = 0.8;
    const hero = systemStarRadius("hero", sf);
    for (const tier of ["primary", "secondary", "minor"] as const) {
      expect(hero).toBeGreaterThan(systemStarRadius(tier, sf));
    }
  });

  it("hero orbit speed exists, is slower than primary, and is non-zero", () => {
    expect(ORBIT_SPEEDS.hero).toBeGreaterThan(0);
    expect(ORBIT_SPEEDS.hero).toBeLessThan(ORBIT_SPEEDS.primary);
  });

  it("homepage cards are links, so only linked primaries get one — six cards, two even rows", () => {
    expect(cardProjects.map((p) => p.id)).toEqual([
      "insiderone",
      "mobilet",
      "shubuo",
      "villasepeti",
      "beforesunset",
      "decktopus",
    ]);
  });
});
