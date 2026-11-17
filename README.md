# Field Reports

A mobile app for logging maintenance issues across a park or other outdoor site. The report list reads from SQLite and filters by status. Tap a report to see its category, note and last update.

## Run on a phone

Use Node.js 24 LTS (24.3 or later), npm and Expo Go with SDK 58 support.

```powershell
npm ci
npm start
```

Connect the computer and phone to the same Wi-Fi network. Scan the terminal QR code with the iPhone camera or through Expo Go on Android. If the network blocks local connections, try `npm start -- --tunnel`.

Run `npm run typecheck` with TypeScript 7. Expo SDK 58 still recommends TypeScript 6, so its dependency check skips the compiler. Keep React and the native packages aligned with the versions used by Expo Go.

- `index.ts` registers the root component with Expo.
- `App.tsx` sets up navigation and opens the SQLite database.
- `src/reports` contains the screens, schema and report queries.

[Expo SDK 58 requirements](https://expo.dev/changelog/sdk-58) · [Expo device setup](https://docs.expo.dev/get-started/start-developing/)
