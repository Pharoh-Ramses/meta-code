import * as NodeAssert from "node:assert/strict";
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";

const { AndroidConfig } = NodeModule.createRequire(import.meta.url)("expo/config-plugins");
const mode = process.env.EXPO_PUBLIC_QUEST;
NodeAssert.ok(
  ["panel", "windows", "immersive"].includes(mode),
  "Set EXPO_PUBLIC_QUEST before prebuild.",
);
const immersive = mode === "immersive";
const windows = mode === "windows";
const { manifest } = await AndroidConfig.Manifest.readAndroidManifestAsync(
  "android/app/src/main/AndroidManifest.xml",
);
const app = manifest.application[0];
NodeAssert.ok(
  manifest["uses-feature"].some(
    ({ $ }) => $["android:name"] === "android.hardware.vr.headtracking",
  ),
);
const main = app.activity.find((activity) => activity.$["android:name"] === ".MainActivity");
const launchers = app.activity.filter((activity) =>
  activity["intent-filter"]?.some((filter) =>
    filter.category?.some(
      (category) => category.$["android:name"] === "android.intent.category.LAUNCHER",
    ),
  ),
);
NodeAssert.equal(launchers.length, 1);
NodeAssert.equal(launchers[0].$["android:name"].endsWith(".ImmersiveActivity"), immersive);
NodeAssert.equal(main.$["android:allowEmbedded"] === "true", immersive);
NodeAssert.equal(
  manifest["metavr:uses-metavr-sdk"]?.[0].$["metavr:minSdkVersion"],
  immersive ? "207" : undefined,
);
if (!immersive) {
  NodeAssert.equal(main.layout[0].$["android:defaultWidth"], "880dp");
  NodeAssert.equal(main.layout[0].$["android:defaultHeight"], "720dp");
}
NodeAssert.ok(
  app["meta-data"].some(
    ({ $ }) =>
      $["android:name"] === "com.oculus.supportedDevices" && $["android:value"] === "quest3",
  ),
);
NodeAssert.match(
  NodeFS.readFileSync("android/gradle.properties", "utf8"),
  /^reactNativeArchitectures=arm64-v8a$/m,
);
const gradle = NodeFS.readFileSync("android/app/build.gradle", "utf8");
NodeAssert.equal(gradle.includes("com.meta.spatial:meta-spatial-sdk-vr"), immersive);
NodeAssert.equal(gradle.includes("com.meta.metavrx:metavrx-bom"), windows);

const { dependencies } = JSON.parse(
  NodeChildProcess.execFileSync(
    "expo-modules-autolinking",
    ["react-native-config", "--platform", "android", "--json"],
    { encoding: "utf8" },
  ),
);
for (const name of ["@metavr/layout-compat", "@metavr/layout-window-compat"]) {
  NodeAssert.equal(
    Boolean(dependencies[name]?.platforms.android),
    windows,
    `Unexpected autolinking for ${name}`,
  );
}
console.log(`Quest ${mode} prebuild verified`);
