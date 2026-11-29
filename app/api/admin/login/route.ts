import { NextRequest, NextResponse } from 'next/server';
import { createAdminSession, adminCredentialsMatch } from '@/lib/auth';
export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== 'string' || typeof password !== 'string' || !adminCredentialsMatch(email, password)) return NextResponse.json({ ok: false, error: 'Password admin salah.' }, { status: 401 });
    await createAdminSession();
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ ok: false, error: 'Login gagal. Periksa konfigurasi server.' }, { status: 500 }); }
}
