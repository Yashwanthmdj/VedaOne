# Roadmap

## Phase 1 — Repository

Expo SDK 58 application shell, TypeScript, and Expo Router. Complete before this work.

## Phase 2 — Foundation (current)

Document the product. Build the Sacred Ivory theme, original ornaments, splash and welcome, onboarding, local preferences, five-tab navigation, and honest service foundations.

Included:

- Guest onboarding and preferences on device.
- Six-city preview directory with IANA timezones.
- English and Telugu interface copy.
- Home, calendar, explore, bookings, profile, notifications, and service screens that refuse to invent live data.

Excluded:

- Authentication, Supabase, live Panchang, priest verification, bookings, payments, and push delivery.

Exit criteria are tracked in [PHASE_STATUS.md](PHASE_STATUS.md).

## Phase 3 — Accounts and location service

In progress in the repository. Not applied to the remote database and not verified with a live email code.

Included in code:

- Public Supabase client, chunked SecureStore sessions, and email OTP screens.
- Migration for profiles, roles, reference data, preferences, priest applications, consent, deletion, and audit logs, with RLS.
- Guest browsing remains available when the backend is not configured.

Not done:

- Remote migration apply, live OTP delivery, device session restore, and a tested account deletion.
- Apple and Google sign-in.
- A city directory beyond the six preview cities.

## Phase 4 — Panchang and festivals

- A named, licensed, timezone-aware Panchang source.
- Festival calendar for the selected city.
- No screen may show a timing that the source did not return.
- Replace the unavailable branch in `src/data/religious.ts`.

## Phase 5 — Priests and appointments

- Priest registration, document storage, and admin approval.
- Marketplace, Muhurta requests, online and offline appointments.
- Availability with overlap prevention.
- Reviews only after a completed appointment.

## Phase 6 — Payments and operations

- International payments, idempotent webhooks, refunds, commissions, and payouts.
- Notification delivery, separate from the local preference switches.
- Support, disputes, analytics, audit logs, and production error monitoring.
- App Store submission for the United States, then the later markets.

Telugu copy should be reviewed by a native editor before any public release. Further languages use the same dictionary shape.
