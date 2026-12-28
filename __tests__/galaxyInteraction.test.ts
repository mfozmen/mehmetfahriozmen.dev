import { describe, it, expect } from "vitest";
import { hitTest, getHighlightedIds } from "@/lib/galaxyInteraction";
import {
  systems,
  domains,
  techClusters,
  techClusterMobilePositions,
} from "@/data/systemsGraph";
import {
  getSystemPosition,
  getDomainPosition,
  getTechClusterPosition,
} from "@/lib/galaxyLayout";

const W = 948;
const H = 600;
const CX = W / 2;
const CY = H / 2;
const SF = 1;

// --- hitTest ---

describe("hitTest desktop (no overrides)", () => {
  it("hits a primary system at its position", () => {
    const sys = systems.find((s) => s.importance === "primary")!;
    const pos = getSystemPosition(sys, 0, W, H, CX, CY);
    const result = hitTest({ mx: pos.x, my: pos.y, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF });
    expect(result).not.toBeNull();
    expect(result!.type).toBe("system");
    expect(result!.id).toBe(sys.id);
  });

  it("hits the hero system at its position", () => {
    const sys = systems.find((s) => s.importance === "hero")!;
    const pos = getSystemPosition(sys, 0, W, H, CX, CY);
    const result = hitTest({ mx: pos.x, my: pos.y, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF });
    expect(result).not.toBeNull();
    expect(result!.type).toBe("system");
    expect(result!.id).toBe(sys.id);
  });

  it("hits a domain at its position", () => {
    const dom = domains[0];
    const pos = getDomainPosition(dom, W, H, CX, CY);
    const result = hitTest({ mx: pos.x, my: pos.y, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF });
    expect(result).not.toBeNull();
    expect(result!.type).toBe("domain");
    expect(result!.id).toBe(dom.id);
  });

  it("hits a tech cluster at desktop position", () => {
    const tc = techClusters[0];
    const pos = getTechClusterPosition(tc, W, H, CX, CY);
    const result = hitTest({ mx: pos.x, my: pos.y, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF });
    expect(result).not.toBeNull();
    expect(result!.type).toBe("tech");
    expect(result!.id).toBe(tc.id);
  });

  it("returns null when clicking empty space", () => {
    const result = hitTest({ mx: 0, my: 0, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF });
    expect(result).toBeNull();
  });
});

describe("hitTest mobile (with position overrides)", () => {
  const MW = 390;
  const MH = 244;
  const MCX = MW / 2;
  const MCY = MH / 2;
  const MSF = MW / 900; // ~0.43

  // "databases" sits straight above the center (x = 0), so an off-axis cluster is needed too.
  it.each(["databases", "search"])("hits the %s cluster at its mobile radial position", (id) => {
    const override = techClusterMobilePositions[id];
    const result = hitTest({
      mx: MCX + override.x * MW, my: MCY + override.y * MH, time: 0,
      w: MW, h: MH, cx: MCX, cy: MCY, sf: MSF,
      techClusterPositionOverrides: techClusterMobilePositions,
    });
    expect(result).toMatchObject({ type: "tech", id });
  });

  it("does NOT hit tech cluster at desktop position when overrides are active", () => {
    // Find a tech cluster whose desktop and mobile positions differ significantly
    const tc = techClusters.find((t) => {
      const dp = getTechClusterPosition(t, MW, MH, MCX, MCY);
      const ov = techClusterMobilePositions[t.id];
      const mp = { x: MCX + ov.x * MW, y: MCY + ov.y * MH };
      return Math.hypot(dp.x - mp.x, dp.y - mp.y) > 30;
    });
    expect(tc, "No tech cluster has significantly different desktop vs mobile positions").toBeTruthy();

    const desktopPos = getTechClusterPosition(tc!, MW, MH, MCX, MCY);
    const result = hitTest({
      mx: desktopPos.x, my: desktopPos.y, time: 0,
      w: MW, h: MH, cx: MCX, cy: MCY, sf: MSF,
      techClusterPositionOverrides: techClusterMobilePositions,
    });
    // Tapping the desktop position should not hit this cluster when mobile overrides are active
    expect(result?.id).not.toBe(tc!.id);
  });

  it("small screens get a larger hit area than their scaled star", () => {
    const sys = systems.find((s) => s.importance === "primary")!;
    const pos = getSystemPosition(sys, 0, MW, MH, MCX, MCY);
    // 24px off: outside the plain radius (~19px at this scale), inside the boosted one (~29px)
    const probe = { mx: pos.x, my: pos.y - 24, time: 0, w: MW, h: MH, cx: MCX, cy: MCY };
    expect(hitTest({ ...probe, sf: MSF })?.id).toBe(sys.id);
    expect(hitTest({ ...probe, my: pos.y - 40, sf: MSF })?.id).not.toBe(sys.id);
  });
});

describe("hitTest distance from the node", () => {
  const dom = domains[0];
  const tc = techClusters[0];
  const nodes = [
    { id: dom.id, pos: getDomainPosition(dom, W, H, CX, CY) },
    { id: tc.id, pos: getTechClusterPosition(tc, W, H, CX, CY) },
  ];

  it.each(nodes)("$id is hit slightly off-center in every direction, not from far away", ({ id, pos }) => {
    const hitAt = (dx: number, dy: number) =>
      hitTest({ mx: pos.x + dx, my: pos.y + dy, time: 0, w: W, h: H, cx: CX, cy: CY, sf: SF })?.id;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      expect(hitAt(dx * 10, dy * 10)).toBe(id);
      expect(hitAt(dx * 40, dy * 40)).not.toBe(id);
    }
  });
});

// --- getHighlightedIds ---

describe("getHighlightedIds", () => {
  const sys = systems[0];
  // Decoy entries prove that only the hovered node's own connections light up.
  const domainToSystems = new Map([["dom-a", ["sys-1", "sys-2"]], ["dom-b", ["sys-3"]]]);
  const techToSystems = new Map([["tech-a", ["sys-1"]], ["tech-b", ["sys-3"]]]);

  it("system highlight is exactly itself, its domains, and its tech clusters", () => {
    const highlighted = getHighlightedIds(sys.id, "system", domainToSystems, techToSystems);
    expect(highlighted).toEqual(new Set([sys.id, ...sys.domains, ...sys.techClusters]));
  });

  it("domain highlight is exactly itself and its connected systems", () => {
    const highlighted = getHighlightedIds("dom-a", "domain", domainToSystems, techToSystems);
    expect(highlighted).toEqual(new Set(["dom-a", "sys-1", "sys-2"]));
  });

  it("tech cluster highlight is exactly itself and its connected systems", () => {
    const highlighted = getHighlightedIds("tech-a", "tech", domainToSystems, techToSystems);
    expect(highlighted).toEqual(new Set(["tech-a", "sys-1"]));
  });
});

describe("getHighlightedIds with unknown ids", () => {
  const empty = new Map<string, string[]>();

  it("returns only the id when the system does not exist", () => {
    const highlighted = getHighlightedIds("no-such-system", "system", empty, empty);
    expect([...highlighted]).toEqual(["no-such-system"]);
  });

  it("returns only the id when the domain has no connected systems", () => {
    const highlighted = getHighlightedIds("no-such-domain", "domain", empty, empty);
    expect([...highlighted]).toEqual(["no-such-domain"]);
  });

  it("returns only the id when the tech cluster has no connected systems", () => {
    const highlighted = getHighlightedIds("no-such-tech", "tech", empty, empty);
    expect([...highlighted]).toEqual(["no-such-tech"]);
  });
});
