# Field Reports

A mobile app for logging maintenance issues across a park or other outdoor site. Reports live in SQLite on the phone.

## Run on a phone

Use Node.js 24 LTS (24.3 or later), npm and Expo Go with SDK 58 support.

```powershell
npm ci
npm start
```

Connect the computer and phone to the same Wi-Fi network. Scan the terminal QR code with the iPhone camera or through Expo Go on Android. If the network blocks local connections, try `npm start -- --tunnel`.

Tap **New report**, add a title and choose a category. To attach a photo, tap **Add photo**, allow camera access, then tap **Use photo** after checking the preview. Save the report, fully close Expo Go and reopen it from the Metro QR code. Open the report to check its photo, edit the note or mark it resolved. Use the **Resolved** filter to find it again. You can delete the report from its details screen.

Tap **Use current location** to add coordinates to a report. The form shows the estimated accuracy and capture time. If the request takes too long, cancel it and try again or save without a location. After reopening the app, check that the report still shows the same coordinates and capture time.

Open **Nearby** and tap **Use current location** to see open reports with saved coordinates, nearest first by straight-line distance. If accuracy is unknown or worse than 100 m, you can try again or return to the date-sorted list. The 100 m limit is provisional pending outdoor checks.

Tap **Save draft** in a new report to keep unfinished text, photos and coordinates. After closing and reopening Expo Go, choose **Resume draft** on the report list. Tap **Save report** to move it into the list as an open report, or **Delete draft** on the list to discard it. Field Reports keeps one draft at a time.

Run `npm run typecheck`, `npm run lint`, and `npm test -- --ci` before pushing changes. CI also exports the iOS bundle on Node 24. The Expo lint preset uses plugins that require TypeScript 6 and ESLint 9. Keep React and the native packages aligned with Expo Go.

- `index.ts` registers the root component with Expo.
- `App.tsx` sets up navigation and opens the SQLite database.
- `src/reports` contains the screens, schema and report queries.

[Expo SDK 58 requirements](https://expo.dev/changelog/sdk-58) · [Expo device setup](https://docs.expo.dev/get-started/start-developing/)
