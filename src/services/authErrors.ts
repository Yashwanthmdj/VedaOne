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

type AuthErrorShape = {
  message: string;
  status: number;
  code: string;
};

function readAuthError(error: unknown): AuthErrorShape {
  if (typeof error === 'object' && error) {
    const record = error as { message?: unknown; status?: unknown; code?: unknown };
    const message = typeof record.message === 'string' ? record.message : error instanceof Error ? error.message : '';
    const status = typeof record.status === 'number' ? record.status : 0;
    const code = typeof record.code === 'string' ? record.code : '';
    return { message, status, code };
  }
  return { message: error instanceof Error ? error.message : String(error ?? ''), status: 0, code: '' };
}

function classifyOtpFailure(code: string, lowered: string): AuthErrorCode | null {
  const mentionsInvalid = lowered.includes('invalid');
  const mentionsExpired = lowered.includes('expired');
  if (code === 'otp_expired') {
    if (mentionsExpired && !mentionsInvalid) {
      return 'expired-code';
    }
    return 'invalid-code';
  }
  if (code === 'flow_state_expired' && !mentionsInvalid) {
    return 'expired-code';
  }
  if (mentionsInvalid && (lowered.includes('otp') || lowered.includes('token') || lowered.includes('code'))) {
    return 'invalid-code';
  }
  if (mentionsExpired && !mentionsInvalid && (lowered.includes('otp') || lowered.includes('token') || lowered.includes('code'))) {
    return 'expired-code';
  }
  return null;
}

export function classifyAuthError(error: unknown): AuthErrorCode {
  const { message, status, code } = readAuthError(error);
  const lowered = message.toLowerCase();

  if (status === 429 || code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit' || lowered.includes('rate limit') || lowered.includes('too many')) {
    return 'rate-limit';
  }
  const otpFailure = classifyOtpFailure(code, lowered);
  if (otpFailure) {
    return otpFailure;
  }
  if (
    lowered.includes('network request failed') ||
    lowered.includes('network error') ||
    lowered.includes('failed to fetch') ||
    lowered.includes('timeout') ||
    lowered.includes('network')
  ) {
    return 'network';
  }
  if (lowered.includes('relation') || lowered.includes('schema') || lowered.includes('could not find')) {
    return 'schema';
  }
  return 'generic';
}

/** Development diagnostics. The message is omitted because it can echo a code or token. */
export function authDiagnostic(error: unknown): { code: string; status: number } {
  const { code, status } = readAuthError(error);
  return { code, status };
}

export function reportAuthFailure(error: unknown): void {
  if (typeof __DEV__ === 'undefined' || !__DEV__) {
    return;
  }
  const diagnostic = authDiagnostic(error);
  console.warn('[auth]', diagnostic.code, diagnostic.status);
}

export function safeErrorDetail(error: unknown): string | null {
  const message = error instanceof Error ? error.message : '';
  if (!message || SENSITIVE.test(message)) {
    return null;
  }
  return message.slice(0, 180);
}
