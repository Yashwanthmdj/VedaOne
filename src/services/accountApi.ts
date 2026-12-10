import { readPublicEnv } from '@/config/env';
import { getCity } from '@/data/locations';
import { TRADITION_IDS, type TraditionId } from '@/data/traditions';
import { classifyAuthError, reportAuthFailure, type AuthErrorCode } from '@/services/authErrors';
import { getSupabase } from '@/services/supabase';
import { setAccountPreferenceSync } from '@/services/preferenceSync';
import { useGuestStore } from '@/state/guestStore';
import {
  accountPreferenceSchema,
  AVATAR_MAX_BYTES,
  AVATAR_MIME_TYPES,
  displayNameSchema,
  emailSchema,
  normalizeEmail,
  notificationPreferenceSchema,
  preferenceDecision,
  priestApplicationSchema,
  type AccountPreferenceInput,
  type NotificationPreferenceInput,
  type PreferenceDecision,
  type PriestApplicationInput,
} from '@/validation/auth';

export class AccountError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode) {
    super(code);
    this.code = code;
    this.name = 'AccountError';
  }
}

function asAccountError(error: unknown): AccountError {
  if (error instanceof AccountError) {
    return error;
  }
  reportAuthFailure(error);
  return new AccountError(classifyAuthError(error));
}

async function requireUser() {
  const supabase = getSupabase();
  if (!supabase) {
    throw new AccountError('config');
  }
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw asAccountError(error);
  }
  if (!data.user) {
    throw new AccountError('generic');
  }
  return { supabase, user: data.user };
}

export async function sendEmailOtp(email: string): Promise<void> {
  const parsed = emailSchema.parse(normalizeEmail(email));
  const supabase = getSupabase();
  if (!supabase) {
    throw new AccountError('config');
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed,
    options: { shouldCreateUser: true },
  });
  if (error) {
    throw asAccountError(error);
  }
}

export async function verifyEmailOtp(email: string, token: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new AccountError('config');
  }
  const length = readPublicEnv().EXPO_PUBLIC_SUPABASE_OTP_LENGTH;
  const code = token.trim();
  if (!new RegExp(`^\\d{${length}}$`).test(code)) {
    throw new AccountError('invalid-code');
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: emailSchema.parse(normalizeEmail(email)),
    token: code,
    type: 'email',
  });
  if (error) {
    throw asAccountError(error);
  }
  if (!data.session) {
    throw new AccountError('generic');
  }
}

export async function signOutAccount(): Promise<void> {
  setAccountPreferenceSync(false);
  const supabase = getSupabase();
  if (!supabase) {
    return;
  }
  const { error } = await supabase.auth.signOut({ scope: 'global' });
  if (error) {
    await supabase.auth.signOut({ scope: 'local' });
  }
}

export async function loadProfile() {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase.from('profiles').select('id, display_name, avatar_path').eq('id', user.id).maybeSingle();
  if (error) {
    throw asAccountError(error);
  }
  if (!data) {
    throw new AccountError('schema');
  }
  let avatarUrl: string | null = null;
  if (data.avatar_path) {
    const signed = await supabase.storage.from('avatars').createSignedUrl(data.avatar_path, 60 * 10);
    avatarUrl = signed.data?.signedUrl ?? null;
  }
  return {
    id: data.id as string,
    displayName: (data.display_name as string | null) ?? '',
    avatarUrl,
    email: user.email ?? '',
    emailVerified: Boolean(user.email_confirmed_at),
  };
}

export async function saveDisplayName(name: string): Promise<void> {
  const displayName = displayNameSchema.parse(name);
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from('profiles').update({ display_name: displayName }).eq('id', user.id);
  if (error) {
    throw asAccountError(error);
  }
}

export async function uploadAvatar(bytes: ArrayBuffer, contentType: string): Promise<string | null> {
  if (!AVATAR_MIME_TYPES.includes(contentType as (typeof AVATAR_MIME_TYPES)[number]) || bytes.byteLength > AVATAR_MAX_BYTES) {
    throw new AccountError('generic');
  }
  const { supabase, user } = await requireUser();
  const path = `${user.id}/avatar`;
  const { error } = await supabase.storage.from('avatars').upload(path, bytes, {
    contentType,
    upsert: true,
  });
  if (error) {
    throw asAccountError(error);
  }
  const { error: profileError } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', user.id);
  if (profileError) {
    throw asAccountError(profileError);
  }
  const signed = await supabase.storage.from('avatars').createSignedUrl(path, 60 * 10);
  return signed.data?.signedUrl ?? null;
}

type PreferenceRow = {
  user_id: string;
  country_code: string | null;
  city_id: string | null;
  language_code: 'en' | 'te';
  tradition_slugs: string[] | null;
  configured: boolean;
};

export async function loadAccountPreferences(): Promise<PreferenceRow> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from('user_preferences')
    .select('user_id, country_code, city_id, language_code, tradition_slugs, configured')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    throw asAccountError(error);
  }
  if (!data) {
    throw new AccountError('schema');
  }
  return data as PreferenceRow;
}

export async function hydrateAccountPreferences(): Promise<void> {
  const row = await loadAccountPreferences();
  if (!row.configured) {
    return;
  }
  const serverCity = getCity(row.city_id);
  const current = useGuestStore.getState();
  useGuestStore.setState({
    countryCode: serverCity?.countryCode ?? current.countryCode,
    cityId: serverCity?.id ?? current.cityId,
    language: row.language_code === 'te' ? 'te' : 'en',
    traditionIds: (row.tradition_slugs ?? []).filter((slug): slug is TraditionId =>
      (TRADITION_IDS as readonly string[]).includes(slug),
    ),
  });
}

export async function saveAccountPreferences(input: AccountPreferenceInput): Promise<void> {
  const parsed = accountPreferenceSchema.parse(input);
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from('user_preferences')
    .update({
      country_code: parsed.countryCode,
      city_id: parsed.cityId,
      language_code: parsed.languageCode,
      tradition_slugs: parsed.traditionSlugs,
      configured: true,
    })
    .eq('user_id', user.id);
  if (error) {
    throw asAccountError(error);
  }
}

export async function decidePreferences(choice?: 'server' | 'device'): Promise<PreferenceDecision | 'ready'> {
  const row = await loadAccountPreferences();
  const local = useGuestStore.getState();
  const localCity = getCity(local.cityId);
  const decision =
    choice === 'server'
      ? 'keep-server'
      : choice === 'device'
        ? 'migrate'
        : preferenceDecision({
            serverConfigured: row.configured,
            localHasCity: Boolean(localCity),
            sameSelection: row.city_id === local.cityId && row.language_code === local.language,
          });

  if (decision === 'ask') {
    return 'ask';
  }

  if (decision === 'migrate' && localCity) {
    await saveAccountPreferences({
      countryCode: local.countryCode,
      cityId: local.cityId,
      languageCode: local.language,
      traditionSlugs: local.traditionIds,
    });
    return 'ready';
  }

  const serverCity = getCity(row.city_id);
  useGuestStore.setState({
    countryCode: serverCity?.countryCode ?? local.countryCode,
    cityId: serverCity?.id ?? local.cityId,
    language: row.language_code === 'te' ? 'te' : 'en',
    traditionIds: (row.tradition_slugs ?? []).filter((slug): slug is TraditionId =>
      (TRADITION_IDS as readonly string[]).includes(slug),
    ),
  });
  return 'ready';
}

export async function loadNotificationPreferences(): Promise<NotificationPreferenceInput & { configured: boolean }> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from('notification_preferences')
    .select('panchang, festivals, appointments, promotional, reminder_local_time, quiet_start, quiet_end, language_code, configured')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    throw asAccountError(error);
  }
  if (!data) {
    throw new AccountError('schema');
  }
  const row = data as {
    panchang: boolean;
    festivals: boolean;
    appointments: boolean;
    promotional: boolean;
    reminder_local_time: string | null;
    quiet_start: string | null;
    quiet_end: string | null;
    language_code: 'en' | 'te';
    configured: boolean;
  };
  return {
    panchang: row.panchang,
    festivals: row.festivals,
    appointments: row.appointments,
    promotional: row.promotional,
    reminderLocalTime: row.reminder_local_time?.slice(0, 5) ?? null,
    quietStart: row.quiet_start?.slice(0, 5) ?? null,
    quietEnd: row.quiet_end?.slice(0, 5) ?? null,
    languageCode: row.language_code,
    configured: row.configured,
  };
}

export async function saveNotificationPreferences(input: NotificationPreferenceInput): Promise<void> {
  const parsed = notificationPreferenceSchema.parse(input);
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from('notification_preferences')
    .update({
      panchang: parsed.panchang,
      festivals: parsed.festivals,
      appointments: parsed.appointments,
      promotional: parsed.promotional,
      reminder_local_time: parsed.reminderLocalTime,
      quiet_start: parsed.quietStart,
      quiet_end: parsed.quietEnd,
      language_code: parsed.languageCode,
      configured: true,
    })
    .eq('user_id', user.id);
  if (error) {
    throw asAccountError(error);
  }
  if (parsed.promotional) {
    await supabase.from('consent_records').insert({
      user_id: user.id,
      purpose: 'notifications_promotional',
      policy_version: '2026-12-09',
    });
  }
}

export async function submitPriestApplication(input: PriestApplicationInput): Promise<void> {
  const parsed = priestApplicationSchema.parse(input);
  const { supabase, user } = await requireUser();
  const { error: consentError } = await supabase.from('consent_records').insert({
    user_id: user.id,
    purpose: 'priest_verification',
    policy_version: '2026-12-09',
  });
  if (consentError) {
    throw asAccountError(consentError);
  }
  const { error } = await supabase.from('priest_applications').insert({
    user_id: user.id,
    full_name: parsed.fullName,
    country_code: parsed.countryCode,
    city_id: parsed.cityId,
    languages: parsed.languages,
    tradition_slugs: parsed.traditionSlugs,
    years_experience: parsed.yearsExperience,
    qualifications: parsed.qualifications,
    services: parsed.services,
    availability: parsed.availability,
    verification_consent: true,
    status: 'submitted',
  });
  if (error) {
    throw asAccountError(error);
  }
}

export async function listOwnPriestApplications(): Promise<{ id: string; status: string; fullName: string }[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from('priest_applications')
    .select('id, status, full_name')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) {
    throw asAccountError(error);
  }
  return (data ?? []).map((row) => {
    const record = row as { id: string; status: string; full_name: string };
    return { id: record.id, status: record.status, fullName: record.full_name };
  });
}

export async function deleteOwnAccount(): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    throw asAccountError(error);
  }
}
