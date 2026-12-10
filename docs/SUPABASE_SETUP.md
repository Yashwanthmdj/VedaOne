# Supabase setup

The development project URL is configured only in gitignored `.env.local`. Confirm the project ref in the dashboard before any remote command. Do not reset the remote database.

## 1. Rotate exposed credentials

`.env.example` previously contained a Supabase secret key and an email-provider API key. That file is meant to be committed, so those credentials should be treated as exposed.

1. In the Supabase dashboard, open Project Settings, then API keys, and roll the secret key.
2. In the email provider, roll the API key that was pasted into the example file.
3. Keep the new secret and the email API key out of the repository. The app uses the publishable key only.

## 2. Local environment

```bash
cp .env.example .env.local
```

Set:

```bash
EXPO_PUBLIC_APP_ENV=preview
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
EXPO_PUBLIC_SUPABASE_OTP_LENGTH=6
```

Restart Metro after changing environment variables. A running `npx expo start` does not pick them up until restart.

If these values are missing, guest browsing still opens. Sign-in explains that the backend is not configured.

## 3. Apply the migration

Review `supabase/migrations/20261209163000_phase3_foundation.sql` first.

Install the Supabase CLI, then from this repository:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

`db push` applies pending migrations. It is not a reset. Do not run `supabase db reset` against this remote project.

Alternatively, paste the migration into the dashboard SQL editor and run it once. Do not run it twice; it is not fully idempotent.

This repository has not run either command.

## 4. Auth settings

1. Authentication, then Providers, then Email: enabled.
2. Authentication, then Emails, then Templates: the Magic Link template must include `{{ .Token }}`. See [AUTHENTICATION.md](AUTHENTICATION.md).
3. Authentication, then Emails, then SMTP: configure a provider before expecting mail outside the Supabase organization. The built-in mailer is rate limited.
4. Authentication, then MFA: require MFA for every admin and super admin before inserting those roles.
5. Add `vedaone://auth-callback` only when Apple or Google work begins.

To grant an admin role, use the SQL editor as the database owner, not the mobile app:

```sql
select app_private.assign_role('USER_UUID', 'admin');
```

That function is granted to `service_role` only. The person must then sign in with MFA. An email OTP session is `aal1` and cannot use admin policies.

## 5. Local authorization test

After the migration is applied to a disposable local database:

```bash
psql "$LOCAL_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_authorization.sql
```

The script rolls back. Do not point it at production. It was not run in this implementation pass.

## 6. Restart the app

```bash
npx expo start
```

Guest browsing should still open when the database is unreachable. Sign-in will show the real Auth error instead of a success message.
