# Security requirements

These rules are mandatory. The mobile client now talks to Supabase Auth and the Data API with the publishable key. Row-level security is defined in the migration and has not been executed against the remote database from this repository.

## Identity and session

- Email OTP uses Supabase Auth. The app does not generate, store, or verify codes itself.
- Apple and Google sign-in are not enabled. Buttons stay hidden until a development build and provider credentials exist. See [AUTHENTICATION.md](AUTHENTICATION.md).
- Sessions are stored in chunked Expo SecureStore on iOS and Android. Web uses the browser store. Tokens are not written to logs.
- `signOut({ scope: 'global' })` asks Supabase to revoke refresh tokens. If that request fails, the app still clears the local session.
- Roles are rows in `user_roles`. Customers cannot insert them. `app_private.assign_role` can be executed only by `service_role`.
- Admin checks require an `aal2` JWT. Email OTP alone is `aal1`, so it cannot approve priests or edit reference data.
- Account deletion is `public.delete_own_account()`. It takes no user id. It deletes `auth.uid()` only after the JWT shows an `otp`, `magiclink`, or `totp` factor from the last 10 minutes. It has not been run against the hosted database.

## Data access

- Row-level security is enabled on every application table in `supabase/migrations/20261209163000_phase3_foundation.sql`.
- Customers can read and update only their own profile, preferences, notification preferences, consent records, and priest applications.
- Priest verification notes and audit logs have no grants for `anon` or `authenticated`.
- Published priest profiles are the only priest rows a guest can read. Publishing and approval require an admin with MFA.
- Avatars live in a private `avatars` bucket. Paths are `{user_id}/avatar`. The app stores the path, then requests a short-lived signed URL.
- `priest-documents` is private and has no client policies. Government identity documents are not requested yet.
- Religious tradition is optional. It is cleared from the device guest store on sign-out.
- Input validation uses Zod on the client and check constraints in Postgres.

## Payments and bookings

- Not implemented. Do not treat a client success message as a booking or payment.
- Payment webhook signature verification, idempotency, and overlap prevention remain required before those features exist.

## Secrets and environments

- The mobile bundle may contain only `EXPO_PUBLIC_APP_ENV`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_OTP_LENGTH`, and, later, a public Google client id.
- `readPublicEnv` refuses values that look like `sb_secret_`, a service-role key, or an email-provider `re_` key, and it does not return them.
- `.env.example` contains placeholders. `.env`, `.env.local`, and other `.env.*` files are gitignored.
- Do not put SMTP passwords, Resend keys, or the Supabase secret key in the app.
- Do not run `supabase db reset` against the remote project.

## Time

- Scheduling uses IANA timezone identifiers.
- The city trigger copies the timezone from the city row. The client does not choose a mismatched zone.
- Appointment instants, when bookings exist, must be UTC.

## Operations

- Automated tests cover env rejection, return-path checks, preference-merge decisions, auth error classification, session chunking, and a static reading of the migration.
- The SQL script in `supabase/tests/rls_authorization.sql` is for a disposable local database. It was not executed here.
- Production error monitoring is not installed.
- Do not log guest notes, tokens, OTP codes, or religious preferences.
