# Fahmny Noby (Mobile)

React Native CLI app for understanding Nubian songs with Arabic translation and pronunciation synced to audio.

## Stack

- React Native 0.86 (CLI), TypeScript
- React Navigation (native stack + bottom tabs)
- TanStack Query, Zustand, Axios
- react-native-track-player (background audio + lock screen controls)
- react-i18next (English / Arabic + RTL)
- react-hook-form + Zod

## Setup

1. Copy environment file and set your API host:

   ```bash
   cp .env.example .env.development
   ```

2. Install JS dependencies:

   ```bash
   npm install --legacy-peer-deps
   ```

3. iOS (requires CocoaPods):

   ```bash
   cd ios && bundle exec pod install && cd ..
   npm run ios
   ```

4. Android:

   ```bash
   npm run android
   ```

## Firebase (push notifications)

Add `GoogleService-Info.plist` (iOS) and `google-services.json` (Android) per [@react-native-firebase/messaging](https://rnfirebase.io/messaging/usage) docs. Push token registration runs after login; it fails silently if Firebase is not configured.

## OAuth deep link

Register scheme `fahmnynoby://auth/callback` (configured in iOS `Info.plist` and Android `AndroidManifest.xml`). Backend redirects with `accessToken` and `refreshToken` query params.

## Project layout

- `src/api/types.ts` — local DTOs matching the REST API
- `src/services/` — Axios client, API modules, track player setup
- `src/screens/player/SongPlayerScreen.tsx` — karaoke sync UI (primary screen)
- `src/navigation/` — typed navigators + deep linking

After `git init`, Husky runs on commit via `prepare` and `.husky/pre-commit` (ESLint + Prettier through lint-staged).

```bash
npm test
```

Includes unit tests for `getActiveLineIndex` sync helper.

## Build order implemented

Scaffold, API layer, auth + guest mode, discovery, song player + mini-player, favorites/reactions, submissions upload flow, notifications + FCM hook, profile + RTL language toggle.
