import { NextRequest, NextResponse } from 'next/server';
import { redis, licenseKey } from '@/lib/redis';
export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    if (typeof token !== 'string' || token.length < 4 || token.length > 120) return NextResponse.json({ ok: false, error: 'Token tidak valid.' }, { status: 400 });
    const raw = await redis<string | null>('GET', licenseKey(token));
    if (!raw) return NextResponse.json({ ok: false, error: 'Token tidak ditemukan.' }, { status: 403 });
    const record = JSON.parse(raw);
    if (!record.active) return NextResponse.json({ ok: false, error: 'Token dinonaktifkan admin.' }, { status: 403 });
    if (Date.now() > Date.parse(record.expiresAt)) return NextResponse.json({ ok: false, error: 'Token sudah kedaluwarsa.' }, { status: 403 });
    record.uses = Number(record.uses || 0) + 1;
    record.lastSeenAt = new Date().toISOString();
    await redis('SET', licenseKey(token), JSON.stringify(record));
    return NextResponse.json({ ok: true, expiresAt: record.expiresAt, message: 'Akses diterima.' });
  } catch { return NextResponse.json({ ok: false, error: 'Layanan lisensi belum siap. Periksa konfigurasi Upstash.' }, { status: 503 }); }
}
