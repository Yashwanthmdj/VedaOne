export type AuthErrorCode =
  | 'config'
  | 'invalid-email'
  | 'rate-limit'
  | 'invalid-code'
  | 'expired-code'
  | 'network'
  | 'schema'
  | 'generic';

const SENSITIVE = /access_token|refresh_token|otp|bearer|password|sb_secret/i;

export function classifyAuthError(error: unknown): AuthErrorCode {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const status = typeof error === 'object' && error && 'status' in error ? Number(error.status) : 0;
  const lowered = message.toLowerCase();

  if (status === 429 || lowered.includes('rate limit') || lowered.includes('too many')) {
    return 'rate-limit';
  }
  if (lowered.includes('expired')) {
    return 'expired-code';
  }
  if (lowered.includes('invalid') && (lowered.includes('otp') || lowered.includes('token') || lowered.includes('code'))) {
    return 'invalid-code';
  }
  if (
    lowered.includes('network') ||
    lowered.includes('fetch') ||
    lowered.includes('failed to') ||
    lowered.includes('timeout') ||
    status === 0
  ) {
    return 'network';
  }
  if (lowered.includes('relation') || lowered.includes('schema') || lowered.includes('could not find')) {
    return 'schema';
  }
  return 'generic';
}

export function safeErrorDetail(error: unknown): string | null {
  const message = error instanceof Error ? error.message : '';
  if (!message || SENSITIVE.test(message)) {
    return null;
  }
  return message.slice(0, 180);
}
