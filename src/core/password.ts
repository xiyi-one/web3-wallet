const PASSWORD_HASH_KEY = 'wallet-password-hash';
const PASSWORD_SALT_KEY = 'wallet-password-salt';

let cachedPassword: string | null = null;

async function deriveHash(password: string, salt: Uint8Array): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100_000, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hasPassword(): Promise<boolean> {
  const result = await browser.storage.local.get(PASSWORD_HASH_KEY);
  return !!result[PASSWORD_HASH_KEY];
}

export async function setPassword(password: string): Promise<void> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveHash(password, salt);
  const saltHex = Array.from(salt)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  await browser.storage.local.set({
    [PASSWORD_HASH_KEY]: hash,
    [PASSWORD_SALT_KEY]: saltHex,
  });
  cachedPassword = password;
}

export async function verifyPassword(password: string): Promise<boolean> {
  const result = await browser.storage.local.get([PASSWORD_HASH_KEY, PASSWORD_SALT_KEY]);
  const storedHash = result[PASSWORD_HASH_KEY] as string | undefined;
  const saltHex = result[PASSWORD_SALT_KEY] as string | undefined;

  if (!storedHash || !saltHex) return false;

  const salt = new Uint8Array(
    saltHex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)),
  );
  const hash = await deriveHash(password, salt);

  if (hash === storedHash) {
    cachedPassword = password;
    return true;
  }
  return false;
}

export function getPassword(): string {
  if (!cachedPassword) throw new Error('Wallet is locked');
  return cachedPassword;
}

export function isUnlocked(): boolean {
  return cachedPassword !== null;
}

export function lock(): void {
  cachedPassword = null;
}
