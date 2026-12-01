import 'server-only';

import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { z } from 'zod';
import type { SessionUser } from './permissions';

export type { Role, SessionUser } from './permissions';

const lifetime = 8 * 60 * 60;
const cookieName = process.env.NODE_ENV === 'production' ? '__Host-lab3-session' : 'lab3-session';
const sessionPath = path.join(process.cwd(), '.data', 'sessions.json');
const hashSchema = z.string().regex(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
const envSchema = z.object({
  USER_EMAIL: z.string().trim().toLowerCase().email().max(254),
  USER_PASSWORD_HASH: hashSchema,
  ADMIN_EMAIL: z.string().trim().toLowerCase().email().max(254),
  ADMIN_PASSWORD_HASH: hashSchema,
}).refine(value => value.USER_EMAIL !== value.ADMIN_EMAIL);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Введите email.').max(254, 'Email слишком длинный.').email('Введите корректный email.'),
  password: z.string().min(1, 'Введите пароль.').max(256, 'Пароль слишком длинный.'),
});

const sessionsSchema = z.array(z.object({
  tokenHash: z.string().regex(/^[a-f0-9]{64}$/),
  accountId: z.enum(['user', 'admin']),
  credentialVersion: z.string().regex(/^[a-f0-9]{64}$/),
  expiresAt: z.number().int().positive(),
}));
type Session = z.infer<typeof sessionsSchema>[number];

// Shared across module instances during development. Deploy with one Node process
// and persistent writable storage; multiple workers require a transactional database.
const state = globalThis as typeof globalThis & { lab3SessionQueue?: Promise<unknown> };
function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const result = (state.lab3SessionQueue ?? Promise.resolve()).then(operation);
  state.lab3SessionQueue = result.catch(() => undefined);
  return result;
}

function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function accounts() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) return null;
  const env = parsed.data;
  return [
    { user: { id: 'user', name: 'Пользователь', email: env.USER_EMAIL, role: 'user' } satisfies SessionUser, passwordHash: env.USER_PASSWORD_HASH },
    { user: { id: 'admin', name: 'Администратор', email: env.ADMIN_EMAIL, role: 'admin' } satisfies SessionUser, passwordHash: env.ADMIN_PASSWORD_HASH },
  ];
}

function credentialVersion(account: NonNullable<ReturnType<typeof accounts>>[number]): string {
  return digest(`${account.user.email}\n${account.passwordHash}`);
}

async function readSessions(): Promise<Session[]> {
  try {
    return sessionsSchema.parse(JSON.parse(await readFile(sessionPath, 'utf8')))
      .filter(session => session.expiresAt > Date.now());
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];
    // Do not overwrite a corrupt store or silently accept unvalidated sessions.
    throw error;
  }
}

async function writeSessions(sessions: Session[]): Promise<void> {
  await mkdir(path.dirname(sessionPath), { recursive: true, mode: 0o700 });
  const temporary = `${sessionPath}.${randomBytes(16).toString('hex')}.tmp`;
  try {
    await writeFile(temporary, JSON.stringify(sessions), { flag: 'wx', mode: 0o600 });
    await rename(temporary, sessionPath);
  } finally {
    await unlink(temporary).catch(() => undefined);
  }
}

async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [, salt, expectedHex] = encoded.split('$');
  const actual = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (error, key) => error ? reject(error) : resolve(key));
  });
  return timingSafeEqual(actual, Buffer.from(expectedHex, 'hex'));
}

export class AccessError extends Error {
  constructor(public readonly status: 401 | 403, message = status === 401 ? 'Необходимо войти в систему.' : 'Недостаточно прав доступа.') {
    super(message);
    this.name = 'AccessError';
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const configured = accounts();
  if (!configured) return null;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const session = await serialize(async () => (await readSessions()).find(item => item.tokenHash === digest(token)));
    if (!session) return null;
    const account = configured.find(item => item.user.id === session.accountId);
    return account && credentialVersion(account) === session.credentialVersion ? { ...account.user } : null;
  } catch {
    // Public pages remain available when the session store is unavailable; fail closed.
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new AccessError(401);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== 'admin') throw new AccessError(403);
  return user;
}

// Only invoke from a Server Action (Next validates its Origin), not a login GET
// or an unprotected Route Handler. Rotate an existing token after authentication.
export async function createSession(credentials: z.infer<typeof loginSchema>): Promise<void> {
  const parsed = loginSchema.safeParse(credentials);
  if (!parsed.success) throw new Error('Проверьте email и пароль.');
  const configured = accounts();
  if (!configured) throw new Error('Вход не настроен. Запустите node scripts/setup-auth.mjs и перезапустите сервер.');
  const account = configured.find(item => item.user.email === parsed.data.email);
  // Unknown emails still perform a real scrypt operation and return the same error.
  const valid = await verifyPassword(parsed.data.password, (account ?? configured[0]).passwordHash);
  if (!account || !valid) throw new Error('Неверный email или пароль.');

  const jar = await cookies();
  const previous = jar.get(cookieName)?.value;
  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + lifetime * 1000;
  await serialize(async () => {
    const sessions = (await readSessions()).filter(item => !previous || item.tokenHash !== digest(previous));
    sessions.push({ tokenHash: digest(token), accountId: account.user.role, credentialVersion: credentialVersion(account), expiresAt });
    await writeSessions(sessions);
  });
  jar.set(cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    path: '/', maxAge: lifetime, expires: new Date(expiresAt),
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    await serialize(async () => {
      const sessions = await readSessions();
      await writeSessions(sessions.filter(item => item.tokenHash !== digest(token)));
    });
  }
  jar.set(cookieName, '', {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0,
  });
}
