import {
  Buffer,
  createHash,
  randomBytes,
  timingSafeEqual,
} from 'react-native-quick-crypto';

const SALT_BYTE_LENGTH = 16;
const HASH_ALGORITHM = 'sha256';
const HASH_SEPARATOR = ':';
const HEX_REGEX = /^[0-9a-f]+$/i;

function computeDigestHex(password: string, salt: string): string {
  return createHash(HASH_ALGORITHM)
    .update(`${salt}${HASH_SEPARATOR}${password}`)
    .digest('hex');
}

export function hashPassword(password: string, salt?: string): string {
  const effectiveSalt =
    salt && salt.length > 0
      ? salt
      : randomBytes(SALT_BYTE_LENGTH).toString('hex');
  const digestHex = computeDigestHex(password, effectiveSalt);
  return `${effectiveSalt}${HASH_SEPARATOR}${digestHex}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const separatorIndex = storedHash.indexOf(HASH_SEPARATOR);
  if (separatorIndex <= 0 || separatorIndex === storedHash.length - 1) {
    return false;
  }

  const salt = storedHash.slice(0, separatorIndex);
  const expectedHex = storedHash.slice(separatorIndex + 1);
  if (expectedHex.length % 2 !== 0 || !HEX_REGEX.test(expectedHex)) {
    return false;
  }

  const computedHex = computeDigestHex(password, salt);
  if (computedHex.length !== expectedHex.length) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedHex, 'hex');
  const computedBuffer = Buffer.from(computedHex, 'hex');
  if (expectedBuffer.length !== computedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, computedBuffer);
}
