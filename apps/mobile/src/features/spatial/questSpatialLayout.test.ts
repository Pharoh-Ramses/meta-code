import { expect, it } from "vite-plus/test";

import { companionSize, WINDOW_GAP } from "./questSpatialLayout";

it("leaves room for two 320 dp windows beside the default Quest panel", () => {
  expect(companionSize({ width: 880, height: 720 })).toEqual({
    windowWidth: 320,
    windowHeight: 720,
  });
});

it("fits both windows and both gaps inside 1600 × 960 dp after resizing", () => {
  for (const width of [880, 960.5, 1024, 1248]) {
    const size = companionSize({ width, height: 960 });
    expect(size).not.toBeNull();
    expect(width + 2 * (size!.windowWidth + WINDOW_GAP)).toBeLessThanOrEqual(1600);
    expect(size!.windowHeight).toBe(960);
  }
});

it("drops both companions if the host is unmeasured, oversized or leaves too little space", () => {
  for (const [width, height] of [
    [0, 720],
    [880, 0],
    [880, 961],
    [1248.5, 720],
    [1601, 720],
  ] as const) {
    expect(companionSize({ width, height })).toBeNull();
  }
});
