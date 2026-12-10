# API contracts

The mobile client calls Supabase Auth and PostgREST. It does not call a custom HTTP server. There is no Edge Function in this phase.

## Auth

| Call | Purpose | Client rule |
| --- | --- | --- |
| `auth.signInWithOtp({ email, options: { shouldCreateUser: true } })` | Send the email code | Validated email only |
| `auth.verifyOtp({ email, token, type: 'email' })` | Exchange the code for a session | Never check the code locally |
| `auth.getSession()` | Restore the local session | Used at startup. Tokens are not logged |
| `auth.getUser()` | Confirm the user with the server before writes and deletion | Ignore any user id supplied by a screen |
| `auth.signOut({ scope: 'global' })` | Revoke refresh tokens | Fall back to local sign-out if the network fails |

## Data

All writes go through RLS. The client sends its own `user_id` from `getUser()`, and the policies reject a mismatch.

| Table | Operations used by the app |
| --- | --- |
| `profiles` | select own, update `display_name` and `avatar_path` |
| `user_preferences` | select own, update city, language, traditions, `configured` |
| `notification_preferences` | select own, update switches and local times |
| `priest_applications` | insert `submitted` with consent, select own |
| `consent_records` | insert `priest_verification` or `notifications_promotional` |
| `cities`, `countries`, `languages`, `traditions` | select |
| `storage.avatars` | upload `{user_id}/avatar`, create a signed URL |

The app does not call `review_priest_application` or `assign_role`.

## RPC

`delete_own_account()` has no arguments. Success means the function returned without an error. A network or permission error is shown as failure. The function was not invoked against the development database in this pass.

## Errors

The UI maps provider failures to fixed messages: invalid email, rate limit, invalid code, expired code, network, schema not ready, or a generic failure. It does not display raw messages that match token, OTP, or secret patterns.

## Not in this contract

Panchang, festivals, bookings, payments, push delivery, and admin review stay unavailable. `src/data/religious.ts` still returns an empty or unavailable result.
