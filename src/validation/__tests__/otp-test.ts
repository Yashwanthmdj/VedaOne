import { authDiagnostic, classifyAuthError, reportAuthFailure } from '@/services/authErrors';
import { canResendOtp, canSubmitOtp, editOtp, normalizeEmail, RESEND_COOLDOWN_SECONDS } from '@/validation/auth';

describe('email otp entry', () => {
  test('keeps a pasted or autofilled code, including leading zeroes', () => {
    expect(editOtp('012345', 6)).toEqual({ status: 'accepted', value: '012345' });
    expect(editOtp('Code 012345', 6)).toEqual({ status: 'accepted', value: '012345' });
  });

  test('refuses a longer code instead of shortening it', () => {
    expect(editOtp('01234567', 6)).toEqual({ status: 'overflow' });
    expect(editOtp('1234567', 6).status).toBe('overflow');
  });

  test('stops at the configured length and allows backspace', () => {
    expect(editOtp('12345', 6)).toEqual({ status: 'accepted', value: '12345' });
    expect(editOtp('1234', 6)).toEqual({ status: 'accepted', value: '1234' });
    expect(canSubmitOtp('012345', 6, false)).toBe(true);
    expect(canSubmitOtp('01234', 6, false)).toBe(false);
    expect(canSubmitOtp('012345', 6, true)).toBe(false);
  });

  test('blocks resend during the cooldown and while a request is in flight', () => {
    expect(RESEND_COOLDOWN_SECONDS).toBe(60);
    expect(canResendOtp(60, false)).toBe(false);
    expect(canResendOtp(0, true)).toBe(false);
    expect(canResendOtp(0, false)).toBe(true);
  });

  test('normalizes the address used to request and verify a code', () => {
    expect(normalizeEmail('  Person@Example.com ')).toBe('person@example.com');
  });
});

describe('otp error classification', () => {
  test('does not treat a combined invalid-or-expired response as expiry', () => {
    const error = { message: 'Token has expired or is invalid', code: 'otp_expired', status: 403 };
    expect(classifyAuthError(error)).toBe('invalid-code');
  });

  test('keeps a server expiry distinct from a network failure', () => {
    expect(classifyAuthError({ message: 'Email OTP expired', code: 'otp_expired', status: 403 })).toBe('expired-code');
    expect(classifyAuthError({ message: 'Network request failed', status: 0 })).toBe('network');
    expect(classifyAuthError({ message: 'Request failed', status: 500 })).toBe('generic');
  });

  test('diagnostics contain only the code and status', () => {
    const secret = '012345';
    const diagnostic = authDiagnostic({ message: `bad token ${secret}`, code: 'otp_expired', status: 403 });
    expect(diagnostic).toEqual({ code: 'otp_expired', status: 403 });
    expect(JSON.stringify(diagnostic)).not.toContain(secret);
  });

  test('the development log does not include the one-time code', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    reportAuthFailure({ message: 'rejected 012345', code: 'otp_expired', status: 403 });
    expect(warn).toHaveBeenCalledWith('[auth]', 'otp_expired', 403);
    const printed = warn.mock.calls.flat().join(' ');
    expect(printed).not.toContain('012345');
    warn.mockRestore();
  });
});
