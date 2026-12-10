import { readPublicEnv } from '@/config/env';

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
});
