import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { isAdmin } from '@/lib/auth';
import { redis, licenseKey, LICENSE_INDEX } from '@/lib/redis';
export const runtime = 'nodejs';

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const tokens = await redis<string[]>('SMEMBERS', LICENSE_INDEX) || [];
    const rows = await Promise.all(tokens.map(async token => {
      const raw = await redis<string | null>('GET', licenseKey(token));
      return raw ? { token, ...JSON.parse(raw) } : null;
    }));
    return NextResponse.json({ ok: true, licenses: rows.filter(Boolean) });
  } catch (error) { return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Redis error' }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const count = Math.max(1, Math.min(350, Number(body.count) || 1));
    const days = Math.max(1, Math.min(3650, Number(body.days) || 30));
    const prefix = String(body.prefix || 'AM').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 8) || 'AM';
    const custom = typeof body.customToken === 'string' ? body.customToken.trim() : '';
    if (custom && count !== 1) return NextResponse.json({ ok: false, error: 'Custom token hanya bisa dibuat satu per permintaan.' }, { status: 400 });
    const created: string[] = [];
    for (let i = 0; i < count; i++) {
      const token = custom || `${prefix}-${randomBytes(6).toString('hex').toUpperCase()}`;
      const exists = await redis<string | null>('GET', licenseKey(token));
      if (exists) return NextResponse.json({ ok: false, error: `Token ${token} sudah ada.`, created }, { status: 409 });
      const record = { active: true, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + days * 86400000).toISOString(), uses: 0 };
      const inserted = await redis<string | null>('SET', licenseKey(token), JSON.stringify(record), 'NX');
      if (inserted !== 'OK') return NextResponse.json({ ok: false, error: `Token ${token} sudah ada.`, created }, { status: 409 });
      await redis('SADD', LICENSE_INDEX, token);
      created.push(token);
    }
    return NextResponse.json({ ok: true, created });
  } catch (error) { return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Gagal membuat token' }, { status: 503 }); }
}

export async function PATCH(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { token, active } = await request.json();
    if (typeof token !== 'string' || typeof active !== 'boolean') return NextResponse.json({ ok: false, error: 'Payload tidak valid' }, { status: 400 });
    const raw = await redis<string | null>('GET', licenseKey(token));
    if (!raw) return NextResponse.json({ ok: false, error: 'Token tidak ditemukan' }, { status: 404 });
    const record = JSON.parse(raw); record.active = active;
    await redis('SET', licenseKey(token), JSON.stringify(record));
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ ok: false, error: 'Gagal memperbarui token' }, { status: 503 }); }
}

export async function DELETE(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const { token } = await request.json();
    if (typeof token !== 'string') return NextResponse.json({ ok: false, error: 'Token tidak valid' }, { status: 400 });
    await redis('DEL', licenseKey(token)); await redis('SREM', LICENSE_INDEX, token);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ ok: false, error: 'Gagal menghapus token' }, { status: 503 }); }
}
