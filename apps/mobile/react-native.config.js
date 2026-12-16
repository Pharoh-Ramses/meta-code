module.exports = {
  dependencies:
    process.env.EXPO_PUBLIC_QUEST === "windows"
      ? {}
      : {
          "@metavr/layout-compat": { platforms: { android: null } },
          "@metavr/layout-window-compat": { platforms: { android: null } },
        },
};
