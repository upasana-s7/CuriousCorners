# CuriousCorners

An editorial Bengaluru discovery journal for finding places to explore around the city, built with [React Native](https://reactnative.dev).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

New apps use Swift Package Manager (SPM) for iOS dependencies. `init` sets this up for you, so you do not need CocoaPods or `pod install`.

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

When you add or remove a native library, the next iOS build picks up the change. To refresh the Swift Package Manager setup by hand, run:

```sh
npx react-native spm update
```

If `init` printed a warning that the Swift Package Manager setup failed, run this command in the project folder, then try again:

```sh
npx react-native spm add --deintegrate
```

#### Using CocoaPods instead

To create a new app with CocoaPods, add `--skip-spm` to the `init` command:

```sh
npx @react-native-community/cli@latest init MyApp --skip-spm
```

To switch an existing app from Swift Package Manager to CocoaPods, run:

```sh
npx react-native spm deinit
bundle install
cd ios && bundle exec pod install
```

With CocoaPods, run `bundle exec pod install` again each time you update your native dependencies. For more information, see the [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

## CuriousCorners Firebase integration

The Android app uses the existing React Native Firebase installation. Public catalog documents are read from `destinations/{destinationId}` and `quests/{questId}`. When either collection is empty, the app uses its bundled starter catalog. User data is stored under `users/{uid}` with `savedPlaces`, `savedQuests`, `questProgress`, and `activity` subcollections. Firebase anonymous authentication supplies a persistent guest UID; creating an email account while browsing links that credential to the same UID. Signing in to a separate existing account offers the existing guest data merge prompt.

### Firebase Console setup

1. In Firebase Authentication, enable **Anonymous** and **Email/Password** sign-in providers.
2. Confirm the Android app registered in this Firebase project has package ID `com.velora.app`, and that `android/app/google-services.json` belongs to that app. The file is already present; do not paste its contents into logs or reports.
3. Create a Cloud Firestore database if the project does not already have one.
4. Publish the repository's `firestore.rules` in Firebase Console > Firestore Database > Rules (or deploy with Firebase CLI after selecting the intended project). The rules allow public reads of the two catalog collections, deny client catalog writes, and scope profile/saves/progress to the authenticated UID. No deployment was performed from this workspace.
5. In Firestore Data, add documents to `destinations` and `quests`. Use each bundled item's `id` from `src/data/destinations.ts` or `src/data/quests.ts` as its document ID; copy its fields as Firestore fields. Destination documents use `name`, `area`, `category`, `description`, `image`, `note`, and optional numeric `latitude`/`longitude` plus optional string-array `relatedQuestIds`. Quest documents use `title`, `location`, `description`, `category`, `difficulty`, numeric `points`, `duration`, optional boolean `featured`, optional string `destinationId`, and string-array `instructions`. Use the existing bundled records as the initial content to keep references consistent. Catalog documents with missing required fields are ignored; empty or invalid collections fall back to the bundled records.

### Test on the Vivo phone

1. Keep the existing Metro process on port 8081 running and reload the app. No Gradle task or build cleanup is needed for these JavaScript and rules changes when the installed app already contains the configured Firebase native modules.
2. With network access, verify Explore and Quests show the updating hint briefly and then load the Firestore catalog; edit a catalog document in Console and verify the subscribed app updates. Map markers use Firestore latitude/longitude when supplied, while its existing illustrated map styling remains in place.
3. Save a destination, save a quest, start it, and complete it. Confirm the corresponding documents appear below `users/{anonymous uid}` and the Profile counts update. Force close and reopen: the anonymous Firebase session and Firestore state should return.
4. Register an email account from the guest session and confirm the same UID keeps the saved items and quest progress. Separately, signing into an existing account should offer to merge the guest snapshot.
5. Turn off the network to confirm bundled catalog browsing remains available. Firestore writes require connectivity when they cannot be committed from the local cache; the Profile screen shows sync errors.

The current service intentionally supports Firebase only on Android (`Platform.OS === 'android'`). iOS currently uses local guest state and bundled catalog data. An older installed APK that does not include the Firebase native modules needs a native rebuild before anonymous auth and Firestore can run; this project was not rebuilt here.
