import * as Crypto from 'expo-crypto';

type DigestAlgorithm = { name: string };

function digest(algorithm: string | DigestAlgorithm, data: Parameters<typeof Crypto.digest>[1]): Promise<ArrayBuffer> {
  const name = typeof algorithm === 'string' ? algorithm : algorithm.name;
  return Crypto.digest(name as Crypto.CryptoDigestAlgorithm, data);
}

/**
 * Hermes does not provide crypto.subtle. Supabase Auth needs subtle.digest
 * to send a SHA-256 PKCE challenge instead of the plain method.
 */
export function installWebCrypto(): void {
  const existing = globalThis.crypto;
  if (existing?.subtle) {
    return;
  }
  const subtle = { digest };
  if (existing) {
    Object.defineProperty(existing, 'subtle', { configurable: true, value: subtle });
    return;
  }
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: Crypto.getRandomValues,
      randomUUID: Crypto.randomUUID,
      subtle,
    },
  });
}

installWebCrypto();
