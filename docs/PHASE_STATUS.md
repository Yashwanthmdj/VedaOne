# Phase status

Updated after the account backend work. A feature is complete only when the code exists and the checks below were actually run.

## Phase 3 — Accounts

Status: implemented in the repository, not applied to the remote database, and not verified end to end.

### Done in code

- Public environment parsing for `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Secret-looking values are rejected.
- One Supabase client, chunked SecureStore sessions, foreground token refresh, and auth listener cleanup.
- Email OTP screens, profile name, private avatar upload, preference migration with an explicit choice, priest application, notification preferences, sign-out, and deletion that calls `delete_own_account`.
- SQL migration and a local RLS script. The Jest suite reads the migration and checks that client role assignment and audit access are revoked.

### Checks actually run for this phase

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npx expo lint` | Passed |
| `npm test` | 10 suites, 28 tests, all passed |
| `npx expo-doctor` | 19 of 20 checks passed. `react-native` expected 0.88.1, found 0.88.2. Not changed |
| Remote `supabase db push` | Not run |
| Live email OTP | Not run |
| `supabase/tests/rls_authorization.sql` | Not run |
| Account deletion against a disposable user | Not run |
| Device session restore | Not run |

### Not done

- The migration is not on the development database, so sign-in cannot yet create a profile row.
- Apple and Google remain configuration-pending. Their buttons are hidden.
- No iOS simulator or physical device session of the new screens.
- Push delivery, payments, bookings, and live Panchang are unchanged and still unavailable.

## Phase 2 — Foundation

Status: implemented in the repository. Not production-ready. Not verified on a device or simulator.

### Done

- Sacred Ivory tokens in `src/theme/tokens.ts`, updated to the warmer ivory, maroon, antique gold, saffron, leaf, and rose palette.
- Original doodles, hanging bells, and deepalu. Doodles sit at 6% opacity. Motion waits for the system reduced-motion preference and stays off when that preference is on.
- A 3.8 second launch intro on `/welcome` for each cold start. Reduced motion skips the timed sequence. After it, the existing route continues. First launch still reaches onboarding.
- Ivory native splash configuration and an original lotus splash mark from `scripts/generate-splash-mark.js`. The splash background is `#FBF7F0`.
- Welcome, three onboarding screens, and local persistence of welcome and onboarding completion.
- Guest preferences for country, city, English or Telugu, traditions, notification switches, and a private Muhurta note. Stored on device under `vedaone.guest.v1`.
- Preview cities only: Dallas, New York, London, Toronto, Sydney, Hyderabad, each with a hand-checked IANA timezone. No GPS and no birth details.
- Five native tabs: Home, Calendar, Explore, Bookings, Profile. Tab presses trigger a light selection haptic.
- Home, calendar, and service screens read Panchang, festivals, priests, and bookings from `src/data/religious.ts`, which returns unavailable or empty. No invented timings, priests, bookings, or payments.
- Notification switches are labeled as on-device preferences. Push delivery is not implemented.
- Public env parsing refuses a production config without the public Supabase URL and anon key. The service-role key is not read.

### Checks actually run

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed again after the visual pass |
| `npx expo lint` | Passed again after the visual pass |
| `npm test` | 9 suites, 21 tests, all passed |
| `npx expo export --platform ios` | Passed before this visual pass. Metro bundled `expo-router/entry.js` (2016 modules). Not re-run after the palette and intro |
| `npx expo-doctor` | 19 of 20 checks passed before this visual pass. Not re-run |

Expo Doctor failure, present in the starter before this phase:

```
react-native  expected 0.88.1  found 0.88.2
```

The template already depended on `react-native` 0.88.2. It was not downgraded.

### Not done

- No iOS simulator or physical device session. Animations, haptics, safe areas, keyboard avoidance, and the native tab bar were not watched on a phone.
- The iOS app icon in `assets/expo.icon` is still the Expo template symbol. Android adaptive foreground art is still the template artwork. The splash background is `#FBF7F0` and the splash image is the original lotus mark. The wordmark in the intro is temporary.
- Telugu strings need a native editor before any public release.
- Authentication, Supabase, live Panchang, priest verification, bookings, payments, and push notifications are not connected.
- `npm audit` reports moderate vulnerabilities in the dependency tree. They were not force-fixed.

## Decisions

- npm, because `package-lock.json` is the lockfile.
- Fonts load with `useFonts` from the individual weight entry files so Expo Go can run them and unused weights stay out of the bundle.
- Native tabs from `expo-router/native-tabs`, which is the SDK 58 tab API already used by the starter.
- TanStack Query is provided and unused. No query is allowed to cache invented religious data.
- Guest storage uses Async Storage. A future Supabase session needs a storage adapter that can hold the full session; that is documented in `docs/SECURITY.md` and is not built yet.

## Next phase

Phase 3 in `docs/ROADMAP.md`: Apple, Google, and email OTP, a session store that can hold a Supabase session, row-level security, and a real city directory that replaces this six-city preview. Do not connect a production database until that work has its own review.
