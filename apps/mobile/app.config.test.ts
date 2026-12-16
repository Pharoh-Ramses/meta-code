import { afterEach, expect, it, vi } from "vite-plus/test";

vi.mock("../../scripts/lib/public-config.ts", () => ({
  loadRepoEnv: () => ({ APP_VARIANT: process.env.APP_VARIANT }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

async function loadConfig(variant?: string) {
  vi.resetModules();
  vi.stubEnv("APP_VARIANT", variant);
  return (await import("./app.config.ts")).default;
}

it("rejects unknown variants before selecting production IDs", async () => {
  await expect(loadConfig("prod")).rejects.toThrow(
    "APP_VARIANT must be development, preview, or production.",
  );
});

it.each([
  [undefined, "", "metacode"],
  ["production", "", "metacode"],
  ["preview", ".preview", "metacode-preview"],
  ["development", ".dev", "metacode-dev"],
] as const)(
  "keeps %s separate from the upstream app and its updates",
  async (variant, suffix, scheme) => {
    const config = await loadConfig(variant);
    const identifier = `io.github.pharohramses.metacode${suffix}`;
    expect(config.name).toMatch(/^Meta Code/);
    expect(config.ios?.bundleIdentifier).toBe(identifier);
    expect(config.android?.package).toBe(identifier);
    expect(config.scheme).toBe(scheme);
    expect(config.updates?.enabled).toBe(false);
    expect(config.extra?.eas?.projectId).toBeUndefined();
  },
);

it("rejects an unknown Quest target instead of building a regular Android app", async () => {
  vi.stubEnv("EXPO_PUBLIC_QUEST", "1");
  await expect(loadConfig()).rejects.toThrow(
    "EXPO_PUBLIC_QUEST must be panel, windows, or immersive.",
  );
});
