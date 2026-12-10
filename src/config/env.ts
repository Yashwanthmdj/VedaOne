import { z } from 'zod';

const appEnvSchema = z.enum(['development', 'preview', 'production']);

const publicEnvSchema = z.object({
  EXPO_PUBLIC_APP_ENV: appEnvSchema,
  EXPO_PUBLIC_SUPABASE_URL: z.url().optional(),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20).optional(),
  EXPO_PUBLIC_SUPABASE_OTP_LENGTH: z.number().int().min(6).max(10),
  EXPO_PUBLIC_APPLE_AUTH_ENABLED: z.boolean(),
  EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID: z.string().min(10).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema> & {
  supabaseConfigured: boolean;
  configurationError: 'missing' | 'secret-key' | null;
};

export type PublicEnvSource = {
  EXPO_PUBLIC_APP_ENV?: string;
  EXPO_PUBLIC_SUPABASE_URL?: string;
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
  EXPO_PUBLIC_SUPABASE_OTP_LENGTH?: string;
  EXPO_PUBLIC_APPLE_AUTH_ENABLED?: string;
  EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID?: string;
};

function blankToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim() === '') {
    return undefined;
  }
  return value.trim();
}

export function isSecretCredential(value: string | undefined): boolean {
  if (!value) {
    return false;
  }
  const normalized = value.trim().toLowerCase();
  return (
    normalized.startsWith('sb_secret_') ||
    normalized.startsWith('sb_secret') ||
    normalized.includes('service_role') ||
    normalized.startsWith('re_')
  );
}

function readProcessEnv(): PublicEnvSource {
  return {
    EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    EXPO_PUBLIC_SUPABASE_OTP_LENGTH: process.env.EXPO_PUBLIC_SUPABASE_OTP_LENGTH,
    EXPO_PUBLIC_APPLE_AUTH_ENABLED: process.env.EXPO_PUBLIC_APPLE_AUTH_ENABLED,
    EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID,
  };
}

/**
 * Reads only public client configuration.
 * A secret key, service-role key, or email-provider key is rejected and not returned.
 */
export function readPublicEnv(source: PublicEnvSource = readProcessEnv()): PublicEnv {
  const publishable = blankToUndefined(
    source.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? source.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  );
  const url = blankToUndefined(source.EXPO_PUBLIC_SUPABASE_URL);
  const googleClientId = blankToUndefined(source.EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID);
  const secretRejected = isSecretCredential(publishable) || isSecretCredential(googleClientId);
  const otpLength = Number(source.EXPO_PUBLIC_SUPABASE_OTP_LENGTH || '6');

  const parsed = publicEnvSchema.parse({
    EXPO_PUBLIC_APP_ENV: source.EXPO_PUBLIC_APP_ENV || 'preview',
    EXPO_PUBLIC_SUPABASE_URL: secretRejected ? undefined : url,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secretRejected ? undefined : publishable,
    EXPO_PUBLIC_SUPABASE_OTP_LENGTH: Number.isInteger(otpLength) ? otpLength : 6,
    EXPO_PUBLIC_APPLE_AUTH_ENABLED: source.EXPO_PUBLIC_APPLE_AUTH_ENABLED === 'true',
    EXPO_PUBLIC_GOOGLE_AUTH_WEB_CLIENT_ID: secretRejected ? undefined : googleClientId,
  });

  if (parsed.EXPO_PUBLIC_APP_ENV === 'production') {
    if (!parsed.EXPO_PUBLIC_SUPABASE_URL || !parsed.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || secretRejected) {
      throw new Error('Production builds require the public Supabase URL and publishable key.');
    }
  }

  const supabaseConfigured = Boolean(
    parsed.EXPO_PUBLIC_SUPABASE_URL && parsed.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY && !secretRejected,
  );

  return {
    ...parsed,
    supabaseConfigured,
    configurationError: secretRejected ? 'secret-key' : supabaseConfigured ? null : 'missing',
  };
}
