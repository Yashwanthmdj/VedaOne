import { z } from 'zod';

import { CITY_IDS, COUNTRY_CODES } from '@/data/locations';
import { TRADITION_IDS } from '@/data/traditions';

export const OTP_LENGTH_DEFAULT = 6;
export const RESEND_COOLDOWN_SECONDS = 60;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const emailSchema = z.email().max(254);

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export type OtpEdit = { status: 'accepted'; value: string } | { status: 'overflow' };

/** Keeps digits, including leading zeroes. A longer entry is refused instead of shortened. */
export function editOtp(raw: string, length: number): OtpEdit {
  const digits = raw.replace(/\D/g, '');
  if (digits.length > length) {
    return { status: 'overflow' };
  }
  return { status: 'accepted', value: digits };
}

export function canSubmitOtp(code: string, length: number, pending: boolean): boolean {
  return !pending && new RegExp(`^\\d{${length}}$`).test(code);
}

export function canResendOtp(cooldown: number, pending: boolean): boolean {
  return !pending && cooldown <= 0;
}

export const displayNameSchema = z.string().trim().min(1).max(80);

export const priestApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  countryCode: z.enum(COUNTRY_CODES),
  cityId: z.enum(CITY_IDS),
  languages: z.array(z.enum(['en', 'te'])).min(1).max(4),
  traditionSlugs: z
    .array(z.enum(['telugu-smarta', 'sri-vaishnava', 'madhva', 'shaiva', 'shakta']))
    .min(1)
    .max(6),
  yearsExperience: z.number().int().min(0).max(80),
  qualifications: z.string().trim().min(1).max(2000),
  services: z.array(z.enum(['muhurta', 'puja', 'homam', 'wedding', 'shraddha', 'astrology'])).min(1).max(6),
  availability: z.enum(['online', 'in_person', 'both']),
  verificationConsent: z.literal(true),
});

export const notificationPreferenceSchema = z
  .object({
    panchang: z.boolean(),
    festivals: z.boolean(),
    appointments: z.boolean(),
    promotional: z.boolean(),
    reminderLocalTime: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
    quietStart: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
    quietEnd: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
    languageCode: z.enum(['en', 'te']),
  })
  .refine((value) => (value.quietStart === null) === (value.quietEnd === null), {
    path: ['quietStart'],
  });

export const accountPreferenceSchema = z.object({
  countryCode: z.enum(COUNTRY_CODES).nullable(),
  cityId: z.enum(CITY_IDS).nullable(),
  languageCode: z.enum(['en', 'te']),
  traditionSlugs: z.array(z.enum(TRADITION_IDS)).max(6),
});

export type PriestApplicationInput = z.infer<typeof priestApplicationSchema>;
export type NotificationPreferenceInput = z.infer<typeof notificationPreferenceSchema>;
export type AccountPreferenceInput = z.infer<typeof accountPreferenceSchema>;

const RETURN_PATHS = [
  '/home',
  '/profile',
  '/account',
  '/priest-apply',
  '/priest-application',
  '/notifications',
  '/location',
  '/language',
  '/traditions',
  '/preferences',
  '/calendar',
  '/explore',
  '/bookings',
  '/muhurta',
  '/priests',
  '/puja',
  '/astrology',
  '/sign-out',
  '/delete-account',
] as const;

export type ReturnPath = (typeof RETURN_PATHS)[number];

export function safeReturnTo(input: unknown): ReturnPath {
  if (typeof input !== 'string') {
    return '/home';
  }
  const path = input.split(/[?#]/)[0];
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('://') || path.includes('..') || path.includes('\\')) {
    return '/home';
  }
  return RETURN_PATHS.find((allowed) => allowed === path) ?? '/home';
}

export type PreferenceDecision = 'migrate' | 'keep-server' | 'ask';

export function preferenceDecision(input: {
  serverConfigured: boolean;
  localHasCity: boolean;
  sameSelection: boolean;
}): PreferenceDecision {
  if (!input.serverConfigured && input.localHasCity) {
    return 'migrate';
  }
  if (!input.serverConfigured || input.sameSelection) {
    return 'keep-server';
  }
  return 'ask';
}
