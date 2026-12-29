# nextnstream-mobile

**NextNStream for Android and iOS**: one React Native app, built with Expo, with the same content and services as the
web platform ([nextnstream-shell](https://github.com/cicco94/nextnstream-shell) and its micro-frontends).

## From the web platform to the app

| Web (Angular 22) | App (React Native + Expo) |
|---|---|
| `nextnstream-shell`: layout, menu, home, privacy | `src/app/_layout.tsx`, `src/components`, `src/home`, `src/app/privacy.tsx` |
| `nextnstream-registry`: which micro-frontends exist | read at startup by `src/core/registry.ts` |
| `nextnstream-mfe-score-manager` | `src/app/score-manager.tsx`, `src/score-manager` |
| `nextnstream-mfe-observability` | `src/app/observability.tsx`, `src/observability` |
| `nextnstream-mfe-cv` | `src/app/cv.tsx`, `src/cv` |
| `nextnstream-mfe-contacts` | `src/app/contacts.tsx`, `src/contacts` |
| `@cicco94/nextnstream-ui` | `src/core/theme.ts`, `src/components/ui.tsx` |

### Micro-frontends in a store app

On the web the shell downloads each micro-frontend's code at runtime. Here every screen is compiled into the app, in its
own folder. The registry still drives the menu:

- order, label and icon come from the live registry, without publishing a new version of the app;
- an entry removed from the registry disappears from the menu;
- a **new** entry shows up at once and opens its web page, until it gets a native screen;
- offline, the app uses the copy it was built with (`src/core/registry.fallback.json`).

**Add a native screen**: create `src/app/<path>.tsx`, declare it in `src/app/_layout.tsx`, add it to `NATIVE_SCREENS` in
`src/core/features.ts`.

The contents (`src/cv/cv.ts`, `src/contacts/contacts.ts`, `src/home/products.ts`, `src/observability/products.ts`) are
copies of the web ones: when one changes, change the other too.

## Development

Requirements: Node.js 24, and either a phone with [Expo Go](https://expo.dev/go) or the Android emulator.

```bash
npm install
npm start            # scan the QR code with Expo Go (iPhone: with the Camera app)
npm run android      # opens the Android emulator
npm run web          # quick preview in the browser, on port 4200 (allowed by the backends' CORS); no PDF export
```

### First-time setup for the Android emulator (Windows)

Needed only once per computer, with Android Studio and an emulator already installed. Expo finds the emulator through
`ANDROID_HOME`; without it, `npm run android` fails with `spawn emulator ENOENT`. In PowerShell:

```powershell
# permanent, for every new terminal
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')

# only for the terminal that is already open, which doesn't see the change above
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
```

If Expo asks to install the recommended version of Expo Go on the emulator, answer `Y`.

### Where each preview runs

| Preview | Windows / Linux | macOS | How |
|---|---|---|---|
| Android emulator | yes | yes | `npm run android` |
| Android phone | yes | yes | `npm start`, then scan the QR code with Expo Go |
| Web | yes | yes | `npm run web` |
| iOS simulator | **no** (it needs Xcode) | yes | `npm run ios` |
| iPhone | yes | yes | `npm start`, then scan the QR code with the Camera app |

**On an iPhone, also from Windows** (no Apple Developer account needed):

1. Install Expo Go from the App Store. It must support the project's Expo SDK (58).
2. Connect the iPhone and the computer to the same Wi-Fi network.
3. Run `npm start` and scan the QR code with the Camera app: the app opens in Expo Go and reloads at every save.

If the phone can't connect, the cause is usually the computer's firewall or the network. Try a tunnel (the first time it
may ask to install a package):

```bash
npx expo start --tunnel
```

A paid Apple Developer account is needed to install the app on an iPhone without Expo Go, for TestFlight and for the
App Store.

The web preview is handy to check the layout, but it doesn't replace a test on a device: the PDF export, for example,
works on Android and iOS only.

### Checks

```bash
npm run typecheck
npm run lint
npm test             # unit tests of the pure TypeScript logic (Vitest)
```

## Install the app on an Android phone (APK)

An APK is the app as a single file: it runs without Expo Go and without the computer. Install the one that is already
built, or create a new one in the cloud or on this computer.

### Install the ready-made build

**[NextNStream 1.0.0 (build 1) on Expo](https://expo.dev/accounts/d8rcicco94/projects/nextnstream-mobile/builds/32edcaf4-1a4a-4115-9612-66da774f8321)**,
built on December 29, 2026. Expo keeps it **until January 12, 2027**: after that, create a new build (see below) and
update this link.

1. Open the link above on the Android phone, in Chrome. From a computer, open it there and scan the QR code of the
   **Install** button with the phone.
2. Tap **Install** and download the `.apk` file.
3. Open the downloaded file, from the notification or from the Downloads folder.
4. If Android blocks it, tap **Settings**, turn on **Allow from this source** for the browser, then go back.
5. Tap **Install**, then **Open**. If Play Protect shows a warning, it is because the app doesn't come from the store:
   check that you downloaded it from the link above before you continue.

You can turn **Allow from this source** off again afterwards. The names of the buttons change slightly between phones.

- **Android only**: an APK can't be installed on an iPhone.
- **Updates**: this app doesn't update by itself. Install the APK of a newer EAS build over it.
- **"App not installed"**: a copy signed with another key is probably on the phone (built on a computer, or from Google
  Play). Uninstall it and try again.

With the phone connected by USB and USB debugging enabled, the downloaded file can also be installed from PowerShell:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r path\to\the\file.apk
```

### Create a new build in the cloud with EAS (recommended)

It needs a free [Expo](https://expo.dev) account, and neither Android Studio nor Java.

```bash
npx eas-cli@latest login                                       # only once
npx eas-cli@latest build --platform android --profile preview
```

The first build asks to create the project on Expo and to generate the Android signing key (keystore): accept both. The
`preview` profile in `eas.json` asks for an APK; the `production` one creates an AAB, which is for Google Play only and
can't be installed directly.

When the build ends, open its link on the phone and follow the steps above.

### Create a new build on this computer

It needs Android Studio, `ANDROID_HOME` (see above) and JDK 17, which Android Studio may already include (check with
`& "$env:JAVA_HOME\bin\java" -version` after the first line). In PowerShell, from the project folder:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
npx expo prebuild --platform android      # generates the android folder (ignored by git)
cd android
.\gradlew.bat app:assembleRelease         # the first time it downloads several tools
cd ..
```

The APK is `android/app/build/outputs/apk/release/app-release.apk`. Copy it to the phone and open it, or, with USB
debugging enabled and the phone connected:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r android\app\build\outputs\apk\release\app-release.apk
```

This APK is signed with a debug key: fine for testing, not for Google Play. Android doesn't update an app with one signed
by a different key, so uninstall it before you switch to an EAS build, and vice versa.

## Publish to the stores

Builds run in the cloud with EAS, so iOS doesn't need a Mac. It takes an Expo account, an Apple Developer account
($99/year) and a Google Play account ($25 once).

```bash
npx eas-cli@latest build --platform all                     # production profile
npx eas-cli@latest submit --platform all
```

The app id is `com.cicco94.nextnstream` (`app.json`): it can't be changed after the first publication.
