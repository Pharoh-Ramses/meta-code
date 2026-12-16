# Meta Code mobile

For Quest 3, follow the [build and pairing guide](../../docs/quest-poc.md). The upstream store apps and release services belong to T3 Tools.

## Local development

Run the commands below from `apps/mobile` after installing dependencies at the repository root. Use a native build with the Expo development client. Expo Go lacks the required native modules.

The development, preview and production builds install side by side as **Meta Code Dev**, **Meta Code Preview** and **Meta Code**. Leave `EXPO_PUBLIC_QUEST` unset for phone builds. The Quest guide uses a self-contained production build.

T3 Connect is optional and disabled in a fresh clone. Public configuration belongs in the repository-root `.env` or `.env.local`. See [the example configuration](../../.env.example).

Build and run a local Android development client on a connected phone or emulator. The command regenerates the Android project.

```bash
vp run android:dev
```

Start Metro for an installed development client.

```bash
vp run dev:client
```

Metro keeps its transform cache between ordinary starts. If the cache itself is causing stale or
invalid output, clear it for one development-client start:

```bash
vp run dev:client:reset
```

Run that reset once after installing or changing the Uniwind dependency patch. Cached transforms
can otherwise reference its previous pnpm package path. Ordinary Metro starts still keep the cache.

Component edits use Fast Refresh. See [mobile development lifecycle](../../docs/internals/13_mobile-development.md)
before changing runtime ownership or refresh behavior.

Build and run the local iOS dev client:

```bash
vp run ios:dev
```

After changing a native dependency patch, rerun CocoaPods before rebuilding an existing iOS
project. pnpm gives each patch hash a new package path; Pods can otherwise keep compiling the
previous directory.

If your Xcode account only has a Personal Team, use a bundle identifier you control and opt into the
reduced-capability local build. Personal Team builds omit the widget and share extensions, push
entitlement, and native Sign in with Apple entitlement; builds without this opt-in are unchanged.

```bash
T3CODE_IOS_PERSONAL_TEAM=1 \
T3CODE_IOS_PERSONAL_TEAM_BUNDLE_ID=com.example.metacode.dev \
vp run ios:dev
```

Build and install a self-contained Release app that does not need Metro:

```bash
vp run ios:release
```

The Personal Team equivalent also needs a unique bundle identifier:

```bash
T3CODE_IOS_PERSONAL_TEAM=1 \
T3CODE_IOS_PERSONAL_TEAM_BUNDLE_ID=com.example.metacode \
vp run ios:release
```

Build and run the local iOS preview app:

```bash
vp run ios:preview
```

Inspect the resolved Expo config for a variant:

```bash
vp run config:dev
vp run config:preview
```

Run static checks for mobile native code:

```bash
node ../../scripts/mobile-native-static-check.ts
```

The native lint task requires ktlint and detekt. It also runs SwiftLint when installed.

## Distribution

This fork disables over-the-air updates and omits the upstream Apple team, associated domains and EAS project ID. Configure your own signing credentials and services before distributing builds. Local Quest sideloading needs none of these services.
