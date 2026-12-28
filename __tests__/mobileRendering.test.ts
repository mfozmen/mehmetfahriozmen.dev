import { describe, it, expect } from "vitest";
import {
  mobileLabelSize,
  mobileLabelAlpha,
} from "@/lib/galaxyMobileConfig";

describe("Mobile label sizing", () => {
  it("never goes below the minimum readable size", () => {
    expect(mobileLabelSize(13, 0.4, 11)).toBe(11);
    expect(mobileLabelSize(9, 0.4, 8)).toBe(8);
  });

  it("scales with the canvas and rounds to whole pixels above the minimum", () => {
    expect(mobileLabelSize(13, 1, 11)).toBe(13);
    expect(mobileLabelSize(13, 0.9, 11)).toBe(12); // 11.7
  });
});

describe("Mobile label alpha boost", () => {
  const tiers = ["hero", "primary", "secondary", "minor"] as const;

  it.each([0.5, 1])("fades labels by tier, hero strongest, at sf=%f", (sf) => {
    const alphas = tiers.map((t) => mobileLabelAlpha(t, sf));
    expect(alphas).toEqual([...alphas].sort((a, b) => b - a));
    expect(new Set(alphas).size).toBe(tiers.length);
  });

  it.each(tiers)("boosts the %s label on small screens only", (tier) => {
    expect(mobileLabelAlpha(tier, 0.69)).toBeGreaterThan(mobileLabelAlpha(tier, 0.7));
    expect(mobileLabelAlpha(tier, 0.7)).toBe(mobileLabelAlpha(tier, 1));
  });
});
