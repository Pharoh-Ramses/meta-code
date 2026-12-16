# Meta Code on Quest 3

Use **panel** to test remote coding and **windows** to test spatial placement. Either experiment can run first. **Immersive** tests passthrough and VR in a separate activity. No headset results have been recorded yet.

| `EXPO_PUBLIC_QUEST` | What to look for                                                                                     | Needs a server?            |
| ------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------- |
| `panel`             | One resizable Android client in Horizon Home, with neither spatial SDK linked                        | Yes, to exercise a session |
| `windows`           | The same client with Threads on the left and Changes on the right                                    | No, both have empty states |
| `immersive`         | One embedded client and a button below it that switches between passthrough and a dark VR background | No, to test the switch     |

[Meta VR Layout](https://developers.meta.com/vr/documentation/android-apps/meta-vr-layout-sdk/) promotes React Native views in a non-immersive app. The windows build uses [Layout](https://www.npmjs.com/package/@metavr/layout-compat/v/1.1.0) and [Layout Window](https://www.npmjs.com/package/@metavr/layout-window-compat/v/1.1.0) with the MetaVRX BOM `1.2026.1.0`. Placement needs Horizon OS **v207 or later**. The [React Native integration](https://developers.meta.com/vr/documentation/android-apps/meta-vr-layout-best-practices/) reserves two additional slots. The parent and both children must fit inside **1,600 × 960 dp** together.

The requested parent is 880 × 720 dp. Two 320 dp windows and two 16 dp gaps bring the total to 1,552 × 720 dp. Home can choose a different size. Companions shrink with the remaining space and disappear when either would be narrower than 160 dp or the parent height falls outside 240–960 dp. If placement is unavailable, the client stays usable on its own.

The [Meta Spatial SDK](https://developers.meta.com/vr/documentation/android-apps/spatial-sdk/add-spatial-sdk-to-app/) build uses version `0.15.0` and declares Horizon OS v207 as its minimum. An [intent panel](https://developers.meta.com/vr/documentation/android-apps/spatial-sdk/spatial-sdk-2dpanel-registration/) hosts the Expo activity. The switch controls scene passthrough and the background. The Home companion windows are separate from this experiment.

## Build a sideloadable APK

Use a Mac or Linux computer with Git, Node 26.14.0, pnpm 12.26.0 and JDK 21. Set `JAVA_HOME` and point `ANDROID_HOME` at the Android SDK. Install the SDK command-line tools and accept the Android licenses on that computer. The generated project compiles against API 37 and targets API 36. Meta's Layout libraries also compile against API 36.

```sh
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
sdkmanager "platform-tools" "platforms;android-37" "platforms;android-36" \
  "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1"
git clone --branch meta-code-poc https://github.com/Pharoh-Ramses/meta-code.git
cd meta-code
pnpm install --frozen-lockfile
cd apps/mobile
```

From `apps/mobile`, choose one target and keep both variables exported through Gradle and Metro. Repeat this block when changing targets. `--clean` replaces the generated Android project, so keep native changes in the Expo plugin.

```sh
export APP_VARIANT=production
export EXPO_PUBLIC_QUEST=panel
pnpm exec expo prebuild --clean --platform android --no-install
pnpm run quest:check
(cd android && ./gradlew :app:assembleRelease)
```

`quest:check` checks the generated manifest, ARM64 architecture, dependencies and React Native autolinking. A pass here does not establish that the APK compiles or launches. The local release configuration bundles JavaScript and uses the generated debug key for sideloading. No Metro server, Expo Go, EAS account or store credentials are needed.

## Sideload and launch

1. [Enable developer mode](https://developers.meta.com/vr/documentation/android-apps/enable-developer-mode/) for the Quest 3 in the Meta Horizon mobile app. Connect the headset over USB with a data cable, put it on and accept the USB debugging prompt.
2. Run the following from `apps/mobile`. Wait for `adb devices -l` to show the headset as `device`. With multiple devices attached, set `ANDROID_SERIAL` to the Quest serial first.

```sh
adb devices -l
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb shell am force-stop io.github.pharohramses.metacode
```

3. Open **Library → Unknown Sources → Meta Code**. Alternatively, launch the installed target from the same shell.

```sh
case "$EXPO_PUBLIC_QUEST" in
  panel|windows) adb shell am start -n io.github.pharohramses.metacode/.MainActivity ;;
  immersive) adb shell am start -n io.github.pharohramses.metacode/.quest.ImmersiveActivity ;;
esac
```

All three production builds share one application ID. Reinstalling with the same key replaces the previous build and retains its pairing. To test windows before pairing, install that target first or disconnect the environment in Settings.

## Connect to a real T3 Code session

Use the HTTP(S) link or address and code below. The upstream **Open in app** button uses `t3code://`, which cannot launch Meta Code. The fork registers its own `metacode://` scheme.

1. Put the host and headset on the same trusted LAN. On the host, open a test project in T3 Code and confirm a coding provider works. Leave the host running. The repository, terminal and provider credentials stay on the host.
2. In T3 Code desktop, enable **Settings → Sharing & access → Network access**, let the app restart, then create a one-time pairing link. For a CLI host, run `t3 serve --lan` in one terminal and `t3 pair` in a second on the same computer. See [upstream remote access](./user/remote-access.md#pair-over-a-lan-or-private-network).
3. In Meta Code choose **Connect locally instead** or **Settings → Environments → Add environment**. Paste the direct HTTP(S) pairing URL into **Address**. Alternatively, type the host address including the advertised port, such as `http://192.168.1.100:3773`, and enter the one-time **Code** separately. Use the host's actual address. On Quest, `localhost` points to the headset. The camera and T3 Connect are optional.
4. Check the destination and press the checkmark. Open the environment, select the test project, and start or resume a thread. Send a prompt like “Which branch is checked out?” Verify the same request and streaming response on the host. The mobile client uses T3 Code's existing authenticated WebSocket RPC.

Keep the pairing link private. Plain HTTP and WebSocket traffic is unencrypted. Use HTTPS/WSS through a trusted endpoint outside a private test network. If pairing fails, check the advertised port, host firewall and Wi-Fi client isolation, then issue a fresh link. Revoke the test device from **Sharing & access** when finished.

## Quest 3 test record

Record the commit, build target, Horizon OS version, observed result and any failure for each run. Leave a test unchecked until observed on hardware.

- [ ] **Panel** — Install, launch, pair and send a real prompt. Type with the headset keyboard, scroll a reply and confirm the host sees the same thread. Resume after headset sleep and a Wi-Fi reconnect.
- [ ] **Windows, offline** — On v207+, verify two distinct side windows with Threads and Changes headings before pairing. Check that all three surfaces are readable, remain separate and follow the parent when moved.
- [ ] **Windows, resize** — Widen the parent past 1,248 dp where possible. Verify the side windows drop and return when space permits. Check the main client remains usable if promotion fails.
- [ ] **Windows, connected** — Pick a recent thread on the left. Verify the center opens it. Compare paths and line counts on the right with the working tree for that thread on the host. Switch to a second project and check the list follows it. Full diff review stays in the center.
- [ ] **Immersive** — Confirm the client appears over the room. Press **Enter VR**, verify the room disappears, then press **Use passthrough**. Check input, focus, text entry, session continuity and suspend/resume in both modes.
