import { installWebCrypto } from '@/services/webCrypto';

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digest: async () => new Uint8Array(32).buffer,
  getRandomValues: (value: Uint8Array) => value,
  randomUUID: () => '00000000-0000-4000-8000-000000000000',
}));

describe('web crypto for Supabase PKCE', () => {
  test('provides SHA-256 when the runtime has no subtle digest', async () => {
    const runtime = globalThis.crypto;
    const previous = runtime.subtle;
    Object.defineProperty(runtime, 'subtle', { configurable: true, value: undefined });
    installWebCrypto();

    const hashed = await runtime.subtle.digest('SHA-256', new TextEncoder().encode('vedaone'));
    expect(hashed.byteLength).toBe(32);

    Object.defineProperty(runtime, 'subtle', { configurable: true, value: previous });
  });
});
