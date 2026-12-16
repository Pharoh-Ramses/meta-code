const { AndroidConfig, withAndroidManifest, withAppBuildGradle } = require("expo/config-plugins");

const immersiveActivity = "io.github.pharohramses.metacode.quest.ImmersiveActivity";
const gradle = {
  windows: `dependencies {
    implementation platform("com.meta.metavrx:metavrx-bom:1.2026.1.0")
    implementation "com.meta.metavrx.layout:layout-react-compat"
    implementation "com.meta.metavrx.layout:layout-window-react-compat"
}`,
  immersive: `android.sourceSets.main.java.srcDir("../../plugins/quest")
dependencies {
    implementation "com.meta.spatial:meta-spatial-sdk:0.15.0"
    implementation "com.meta.spatial:meta-spatial-sdk-toolkit:0.15.0"
    implementation "com.meta.spatial:meta-spatial-sdk-vr:0.15.0"
}`,
};

module.exports = function withQuestLayout(config, { mode }) {
  if (mode !== "panel") {
    config = withAppBuildGradle(config, (mod) => {
      if (!mod.modResults.contents.includes(gradle[mode])) {
        mod.modResults.contents += `\n${gradle[mode]}\n`;
      }
      return mod;
    });
  }
  return withAndroidManifest(config, (mod) => {
    const { manifest } = mod.modResults;
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(mod.modResults);
    application.$["android:allowBackup"] = "false";
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      "com.oculus.supportedDevices",
      "quest3",
    );
    manifest["uses-feature"] ??= [];
    manifest["uses-feature"].push({
      $: {
        "android:name": "android.hardware.vr.headtracking",
        "android:required": "true",
        "android:version": "1",
      },
    });
    main.$["android:resizeableActivity"] = "true";
    delete main.$["android:screenOrientation"];
    if (mode !== "immersive") {
      main.layout = [{ $: { "android:defaultWidth": "880dp", "android:defaultHeight": "720dp" } }];
      return mod;
    }

    manifest.$["xmlns:metavr"] = "http://schemas.meta.com/metavr-sdk";
    manifest["metavr:uses-metavr-sdk"] = [
      { $: { "metavr:minSdkVersion": "207", "metavr:targetSdkVersion": "207" } },
    ];
    manifest["uses-feature"].push({ $: { "android:glEsVersion": "0x00030001" } });
    for (const name of [
      "com.oculus.feature.PASSTHROUGH",
      "oculus.software.overlay_keyboard",
      "com.oculus.feature.VIRTUAL_KEYBOARD",
    ]) {
      manifest["uses-feature"].push({ $: { "android:name": name, "android:required": "false" } });
    }
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      "com.oculus.vr.focusaware",
      "true",
    );
    application["uses-native-library"] = [
      { $: { "android:name": "libossdk.oculus.so", "android:required": "true" } },
    ];
    main.$["android:allowEmbedded"] = "true";
    main.$["android:launchMode"] = "standard";
    main["intent-filter"] = main["intent-filter"].filter(
      (filter) =>
        !filter.action.some((action) => action.$["android:name"] === "android.intent.action.MAIN"),
    );
    application.activity.push({
      $: {
        "android:name": immersiveActivity,
        "android:exported": "true",
        "android:launchMode": "singleTask",
        "android:screenOrientation": "landscape",
        "android:theme": "@android:style/Theme.Black.NoTitleBar.Fullscreen",
        "android:configChanges":
          "screenSize|screenLayout|orientation|keyboardHidden|keyboard|navigation|uiMode",
      },
      "intent-filter": [
        {
          action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
          category: ["android.intent.category.LAUNCHER", "com.oculus.intent.category.VR"].map(
            (name) => ({ $: { "android:name": name } }),
          ),
        },
      ],
    });
    return mod;
  });
};
