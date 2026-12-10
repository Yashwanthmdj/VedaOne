# Database

The schema lives in `supabase/migrations/20261209163000_phase3_foundation.sql`. It has not been applied to the remote project from this repository.

Supabase Auth owns `auth.users`. There is no password table.

## Tables

| Table | Owner | Who can read | Who can write |
| --- | --- | --- | --- |
| `countries`, `languages`, `traditions`, `cities` | reference | guests and signed-in users | MFA admin only |
| `profiles` | the user | that user | that user, permitted columns |
| `user_roles` | server | that user, own rows | `service_role` via `app_private.assign_role`, or the signup trigger for `customer` |
| `user_preferences` | the user | that user | that user |
| `notification_preferences` | the user | that user | that user |
| `priest_applications` | the user | that user | that user, only `draft` or `submitted` |
| `priest_profiles` | the priest | the owner, plus anyone when `is_published` | the owner cannot publish or change the application link |
| `priest_verification` | server | nobody through the Data API | security definer functions |
| `consent_records` | the user | that user | that user can append, not update or delete |
| `account_deletion_requests` | retained record | that user, while the account exists | `delete_own_account` only |
| `audit_logs` | server | nobody through the Data API | security definer functions |

`account_deletion_requests.user_id` and `audit_logs.actor_id` are not foreign keys, so the record can remain after the auth user is removed. They do not store email addresses.

## Relationships

- `profiles.id`, `user_roles.user_id`, `user_preferences.user_id`, and `notification_preferences.user_id` reference `auth.users` and cascade on delete.
- `cities.country_code` references `countries`.
- A preference or application city must belong to the selected country. The trigger then copies that city's IANA timezone.
- `priest_profiles.application_id` references `priest_applications`.
- `priest_verification.application_id` references `priest_applications`.

Signup runs `public.handle_new_user()`, which creates the profile, the `customer` role, and empty preference rows. Promotional notifications default to off.

## Seed

The migration seeds the six preview cities already used by the app, with city-center coordinates and the same IANA zones:

| City | Coordinates | Timezone |
| --- | --- | --- |
| Dallas | 32.77666, -96.79699 | America/Chicago |
| New York | 40.71278, -74.00600 | America/New_York |
| London | 51.50740, -0.12780 | Europe/London |
| Toronto | 43.65323, -79.38318 | America/Toronto |
| Sydney | -33.86882, 151.20930 | Australia/Sydney |
| Hyderabad | 17.38504, 78.48667 | Asia/Kolkata |

Countries are US, GB, CA, AU, and IN. Languages are English and Telugu. Traditions match `src/data/traditions.ts`. No customers, priests, payments, or religious timings are seeded.

## Storage

- `avatars` is private, max 2 MB, JPEG, PNG, or WebP. A user can access only objects under their own id.
- `priest-documents` is private and has no client policies. Do not upload government identity documents until a retention process exists.

## Authorization functions

- `app_private.caller_is_admin()` is true only when the JWT `aal` is `aal2` and the user has `admin` or `super_admin`.
- `public.review_priest_application(application_id, next_status)` rejects everyone else. Allowed transitions are `submitted -> under_review` and `under_review -> approved|rejected`. Approval also inserts a `priest` role and an unpublished priest profile.
- `public.delete_own_account()` deletes the caller only, and only when the JWT `amr` claim contains an `otp`, `magiclink`, or `totp` factor from the last 10 minutes.
- Users already present in `auth.users` receive a profile, the `customer` role, and empty preference rows in the same migration. The signup trigger covers users created afterward.
- `app_private.assign_role` is not granted to the mobile roles.

Policies call `caller_is_admin()` instead of querying `user_roles` directly, so they do not recurse. The function is `security definer` with `search_path = ''`.
