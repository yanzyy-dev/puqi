import { createHmac, timingSafeEqual } from 'node:crypto';
import { CONFIG } from './config';
import { cookies } from 'next/headers';

const COOKIE = 'amprem_admin';
function secret() {
  return CONFIG.adminSessionSecret;
}
function sign(value: string) { return createHmac('sha256', secret()).update(value).digest('hex'); }

export function adminCredentialsMatch(email: string, password: string) {
  const expectedEmail = CONFIG.adminEmail.trim().toLowerCase();
  const expectedPassword = CONFIG.adminPassword;
  if (!expectedEmail || !expectedPassword) return false;
  const aEmail = Buffer.from(email.trim().toLowerCase());
  const bEmail = Buffer.from(expectedEmail);
  const aPassword = Buffer.from(password);
  const bPassword = Buffer.from(expectedPassword);
  const emailOk = aEmail.length === bEmail.length && timingSafeEqual(aEmail, bEmail);
  const passwordOk = aPassword.length === bPassword.length && timingSafeEqual(aPassword, bPassword);
  return emailOk && passwordOk;
}

export async function createAdminSession() {
  const payload = `${Date.now()}`;
  const value = `${payload}.${sign(payload)}`;
  (await cookies()).set(COOKIE, value, { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 60 * 60 * 8 });
}

export async function clearAdminSession() {
  (await cookies()).set(COOKIE, '', { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 0 });
}

export async function isAdmin() {
  try {
    const value = (await cookies()).get(COOKIE)?.value;
    if (!value) return false;
    const [payload, signature] = value.split('.');
    if (!payload || !signature || Date.now() - Number(payload) > 8 * 60 * 60 * 1000) return false;
    const expected = sign(payload);
    const a = Buffer.from(signature); const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch { return false; }
}
