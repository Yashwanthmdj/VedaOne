# Authentication

Email OTP is implemented against the Supabase Auth API. Apple and Google are not operational.

## Email OTP

1. Profile, or a screen that needs an account, opens `/sign-in`.
2. The address is checked with Zod.
3. `supabase.auth.signInWithOtp` asks Supabase to send a code. The app does not create the code.
4. `/verify-otp` accepts the code, including paste and the platform one-time-code autofill.
5. `supabase.auth.verifyOtp({ type: 'email' })` checks it. A wrong or expired code stays on that screen.
6. The signup trigger creates the profile and the `customer` role. If that migration is not applied, the app shows that the database is not ready.
7. If the account has no saved preferences and this device has a city, those local selections are copied. If the account already has preferences and they differ, the person chooses which set to keep.
8. A display name is requested when the profile does not have one. Birth details, gotra, and nakshatra are not requested.
9. The app returns to the path that opened sign-in. Only known in-app paths are accepted.

Resend waits 60 seconds. Rate-limit, network, and invalid-code responses use fixed copy. Raw provider errors are not shown when they might contain a token.

The code length is `EXPO_PUBLIC_SUPABASE_OTP_LENGTH`, default 6. It must match the Supabase email template.

Guests can keep using Home, Calendar, Explore, and the other public screens without an account. Sign-in is required for saving an account, priest applications, and account deletion. There is no anonymous Supabase user.

The launch intro runs once per cold start. Authentication does not send the app back through `/` in a way that replays it.

## Email template

In the Supabase dashboard, open Authentication, then Emails, then the Magic Link template.

The message must include the code:

```html
<p>Your VedaOne sign-in code is {{ .Token }}.</p>
```

Do not send only `{{ .ConfirmationURL }}` if the app is asking for a code. The token length in the template must match `EXPO_PUBLIC_SUPABASE_OTP_LENGTH`.

Confirm signup can use the same token if new users must verify the address before a session exists. The app already handles an expired or invalid code.

## Email delivery

The built-in Supabase mailer is for development. It is rate limited, and on hosted projects it often delivers only to members of the Supabase organization until custom SMTP is configured.

For real delivery, set SMTP under Authentication, then Emails, then SMTP. A provider such as Resend belongs there. The provider API key stays in the dashboard. It must not be placed in `.env.example`, `.env.local`, or the app.

If the template still sends a link, or SMTP is not set, the OTP screen cannot be completed. That is a dashboard setting, not an app success state.

## Session

`src/services/sessionStorage.ts` splits the session into SecureStore items of at most 1800 bytes. On web, the browser storage is used because SecureStore is unavailable. The client calls `startAutoRefresh` in the foreground and `stopAutoRefresh` in the background. The auth listener is removed when the root provider unmounts.

There is one Supabase client. It is not created when the public URL or publishable key is missing, or when the value looks like a secret.

Sign-out revokes the global session when the network allows, then clears the query cache, traditions, notification switches, and the private Muhurta note. City and language remain as guest preferences.

## Account deletion

`/delete-account` sends a fresh OTP to the signed-in address, verifies it, then calls `delete_own_account`. The database function rejects the call unless the JWT `amr` claim contains an `otp`, `magiclink`, or `totp` factor from the last 10 minutes. The screen stays put and says the account was not deleted if the function fails. This path has not been executed against the hosted database.

## Apple and Google

These buttons are not shown. Turning on the public flags does not mark them as working.

Before they can be enabled:

1. Add `vedaone://auth-callback` to the Supabase redirect allow list.
2. Apple: an Apple Developer Services ID, the Expo `usesAppleSignIn` entitlement, `expo-apple-authentication`, and a development build. The iOS simulator does not complete Sign in with Apple through Expo's button. Use a physical device. Do not embed the Apple private key in the app.
3. Google: a Google Cloud OAuth web client id in `EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID`, authorized redirect URLs, and `signInWithOAuth` or a native ID-token flow with PKCE or a nonce. Do not embed a client secret.
4. Do not automatically link a social identity to an existing account without a verified confirmation step.

Email OTP does not depend on those steps.

## What was not verified

No inbox received a code in this implementation pass. Session restore, logout, and deletion were not watched on a device. Do not describe those as proven until the migration is applied and a disposable account is used.
