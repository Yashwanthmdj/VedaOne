# VedaOne

Tradition without borders.

VedaOne is a premium mobile product for Hindu families living abroad. The first market is the United States, beginning with Telugu-speaking families, with the architecture left open to other Hindu traditions, languages, and countries.

This repository is the Expo SDK 58 application foundation. It is a development preview. It does not calculate Panchang, list verified priests, take payments, or confirm bookings.

## Commands

```bash
npm install
npx expo start
npm run lint
npm run typecheck
npm test
npx expo-doctor
```

Open the project in Expo Go or a development build. The package manager is npm (`package-lock.json`).

Regenerate the original splash mark, if needed:

```bash
node scripts/generate-splash-mark.js
```

## Product documents

- [Product requirements](docs/PRD.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [Authentication](docs/AUTHENTICATION.md)
- [Supabase setup](docs/SUPABASE_SETUP.md)
- [API contracts](docs/API_CONTRACTS.md)
- [Security](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)
- [Phase status](docs/PHASE_STATUS.md)

## Current phase

Guest browsing, the Sacred Ivory theme, and the launch intro are in place. Email OTP, profiles, preferences, and priest applications are wired to Supabase, but the migration has not been applied to the remote database and a live sign-in has not been completed. Copy `.env.example` to `.env.local` and follow [Supabase setup](docs/SUPABASE_SETUP.md).

Apple and Google sign-in are not enabled. Panchang, verified priest listings, bookings, and payments are still unavailable.
