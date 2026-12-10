/** SecureStore rejects values around 2048 bytes. Sessions are split below that. */
export const SECURE_STORE_CHUNK_BYTES = 1800;

export function splitSecureValue(value: string, maxBytes = SECURE_STORE_CHUNK_BYTES): string[] {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  let current = '';
  let bytes = 0;

  for (const character of value) {
    const size = encoder.encode(character).length;
    if (current && bytes + size > maxBytes) {
      chunks.push(current);
      current = character;
      bytes = size;
    } else {
      current += character;
      bytes += size;
    }
  }

  if (current || chunks.length === 0) {
    chunks.push(current);
  }
  return chunks;
}

export function joinSecureValue(chunks: string[]): string {
  return chunks.join('');
}

export function secureChunkKey(key: string, index: number | 'count'): string {
  return `${key}.${index}`;
}
