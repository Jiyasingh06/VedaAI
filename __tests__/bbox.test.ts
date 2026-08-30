import { describe, expect, it } from "vitest";
import { clampBbox, normalizedBboxToPixels } from "@/lib/pdf/utils";

describe("normalizedBboxToPixels", () => {
  it("converts normalized coordinates to pixel positions", () => {
    const result = normalizedBboxToPixels(
      { x: 0.1, y: 0.25, width: 0.7, height: 0.15 },
      800,
      1000,
    );

    expect(result).toEqual({
      left: 80,
      top: 250,
      width: 560,
      height: 150,
    });
  });

  it("clamps invalid bbox values", () => {
    const clamped = clampBbox({
      x: -0.1,
      y: 0.9,
      width: 0.5,
      height: 0.5,
    });

    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(0.9);
    expect(clamped.width).toBe(0.5);
    expect(clamped.height).toBeCloseTo(0.1);
  });
});
