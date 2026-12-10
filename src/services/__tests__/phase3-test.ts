import { readPublicEnv } from '@/config/env';
import { joinSecureValue, splitSecureValue } from '@/services/secureChunks';
import { classifyAuthError } from '@/services/authErrors';
import { preferenceDecision, safeReturnTo } from '@/validation/auth';

describe('public env', () => {
  test('defaults to preview and does not require Supabase', () => {
    expect(readPublicEnv({})).toMatchObject({
      EXPO_PUBLIC_APP_ENV: 'preview',
      supabaseConfigured: false,
      configurationError: 'missing',
    });
  });

  test('rejects production without the public Supabase values', () => {
    expect(() => readPublicEnv({ EXPO_PUBLIC_APP_ENV: 'production' })).toThrow(/public Supabase/);
  });

  test('refuses a secret key and does not return it', () => {
    const env = readPublicEnv({
      EXPO_PUBLIC_APP_ENV: 'preview',
      EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_this_value_must_not_be_used',
    });
    expect(env.supabaseConfigured).toBe(false);
    expect(env.configurationError).toBe('secret-key');
    expect(env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY).toBeUndefined();
    expect(JSON.stringify(env)).not.toContain('sb_secret_');
  });
});

describe('session chunks', () => {
  test('splits and rejoins a session larger than one SecureStore item', () => {
    const value = `{"access_token":"${'a'.repeat(5000)}"}`;
    const chunks = splitSecureValue(value, 1800);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => new TextEncoder().encode(chunk).length <= 1800)).toBe(true);
    expect(joinSecureValue(chunks)).toBe(value);
  });
});

describe('auth boundaries', () => {
  test('rejects external return paths', () => {
    expect(safeReturnTo('https://evil.example')).toBe('/home');
    expect(safeReturnTo('//evil.example')).toBe('/home');
    expect(safeReturnTo('/priest-apply?x=1')).toBe('/priest-apply');
    expect(safeReturnTo('/admin')).toBe('/home');
  });

  test('does not overwrite configured account preferences without a choice', () => {
    expect(preferenceDecision({ serverConfigured: false, localHasCity: true, sameSelection: false })).toBe('migrate');
    expect(preferenceDecision({ serverConfigured: true, localHasCity: true, sameSelection: false })).toBe('ask');
    expect(preferenceDecision({ serverConfigured: true, localHasCity: true, sameSelection: true })).toBe('keep-server');
  });

  test('classifies auth failures without returning token text', () => {
    expect(classifyAuthError({ message: 'email rate limit exceeded', status: 429 })).toBe('rate-limit');
    expect(classifyAuthError({ message: 'Token has expired or is invalid', code: 'otp_expired', status: 403 })).toBe('invalid-code');
    expect(classifyAuthError({ message: 'Email OTP expired', code: 'otp_expired', status: 403 })).toBe('expired-code');
    expect(classifyAuthError({ message: 'Request failed', status: 500 })).toBe('generic');
    expect(classifyAuthError(new Error('Network request failed'))).toBe('network');
  });
});

describe('database authorization migration', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Jest can read the migration without Node type packages.
  const sql = (require('fs') as { readFileSync: (file: string, encoding: 'utf8') => string }).readFileSync(
    `${process.cwd()}/supabase/migrations/20261209163000_phase3_foundation.sql`,
    'utf8',
  );

  test('enables RLS and does not grant clients role assignment or audit access', () => {
    for (const table of [
      'profiles',
      'user_roles',
      'user_preferences',
      'notification_preferences',
      'priest_applications',
      'priest_profiles',
      'priest_verification',
      'consent_records',
      'account_deletion_requests',
      'audit_logs',
    ]) {
      expect(sql).toContain(`alter table public.${table} enable row level security`);
    }
    expect(sql).toContain('revoke all on function app_private.assign_role(uuid, text) from public, anon, authenticated');
    expect(sql).toContain('grant execute on function app_private.assign_role(uuid, text) to service_role');
    expect(sql).toContain('revoke all on table public.audit_logs from anon, authenticated');
    expect(sql).toContain('revoke all on table public.priest_verification from anon, authenticated');
    expect(sql).toContain("if not app_private.caller_is_admin()");
    expect(sql).toContain("uid uuid := (select auth.uid())");
    expect(sql).toContain("raise exception 'reauthentication required'");
    expect(sql).toContain('insert into public.profiles (id)\nselect id from auth.users');
    expect(sql).not.toMatch(/create policy[\s\S]{0,120}on public\.profiles[\s\S]{0,80}using \(true\)/);
    expect(sql).toContain('promotional boolean not null default false');
    expect(sql).not.toContain('sb_secret_');
  });
});
