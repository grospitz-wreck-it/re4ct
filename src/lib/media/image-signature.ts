const signatures: Record<string, (bytes: Uint8Array) => boolean> = {
  'image/jpeg': bytes => bytes.length >= 3
    && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  'image/png': bytes => bytes.length >= 8
    && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
    && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a,
  'image/webp': bytes => bytes.length >= 12
    && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP',
  'image/avif': bytes => bytes.length >= 16
    && ascii(bytes, 4, 4) === 'ftyp'
    && ascii(bytes, 8, Math.min(64, bytes.length - 8)).match(/avif|avis/) !== null
};

function ascii(bytes: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

export function matchesImageSignature(bytes: Uint8Array, mimeType: string) {
  return signatures[mimeType]?.(bytes) ?? false;
}
