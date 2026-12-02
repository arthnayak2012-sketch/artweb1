import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DATA_DIR = path.join(process.cwd(), 'data');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
};

interface StaffCredential {
  id: string;
  username: string;
  password: string;
  name: string;
  createdAt: string;
}

interface AuthData {
  adminPassword: string;
  staff: StaffCredential[];
}

const DEFAULT_ADMIN_PASSWORD = 'admin@2015';

function defaultAuth(): AuthData {
  return {
    adminPassword: DEFAULT_ADMIN_PASSWORD,
    staff: [
      { id: 'staff-default', username: 'staff', password: 'staff@2015', name: 'Staff', createdAt: new Date().toISOString() },
    ],
  };
}

function readAuth(): AuthData {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8')) as Partial<AuthData>;
      const base = defaultAuth();
      return {
        adminPassword: typeof parsed.adminPassword === 'string' && parsed.adminPassword ? parsed.adminPassword : base.adminPassword,
        staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : base.staff,
      };
    }
  } catch {
    // fall through to defaults
  }
  return defaultAuth();
}

function writeAuth(data: AuthData) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, AUTH_FILE);
}

function isAdmin(auth: AuthData, username: unknown, password: unknown): boolean {
  return (
    typeof username === 'string' &&
    typeof password === 'string' &&
    username.trim() === 'admin' &&
    password.trim() === auth.adminPassword
  );
}

// POST /api/auth  { action, ... }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;
    const auth = readAuth();

    if (action === 'adminLogin') {
      if (!isAdmin(auth, body.username, body.password)) {
        return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401, headers: NO_CACHE });
      }
      return NextResponse.json({ success: true }, { headers: NO_CACHE });
    }

    if (action === 'staffLogin') {
      const u = typeof body.username === 'string' ? body.username.trim() : '';
      const p = typeof body.password === 'string' ? body.password : '';
      const match = auth.staff.find(s => s.username === u && s.password === p);
      if (!match) {
        return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401, headers: NO_CACHE });
      }
      return NextResponse.json({ success: true, staff: { id: match.id, username: match.username, name: match.name } }, { headers: NO_CACHE });
    }

    // All actions below need valid admin credentials
    if (action === 'changeAdminPassword') {
      if (!isAdmin(auth, 'admin', body.currentPassword)) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401, headers: NO_CACHE });
      }
      const next = typeof body.newPassword === 'string' ? body.newPassword.trim() : '';
      if (next.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400, headers: NO_CACHE });
      }
      writeAuth({ ...auth, adminPassword: next });
      return NextResponse.json({ success: true }, { headers: NO_CACHE });
    }

    if (action === 'getStaff') {
      if (!isAdmin(auth, 'admin', body.adminPassword)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_CACHE });
      }
      return NextResponse.json({ staff: auth.staff }, { headers: NO_CACHE });
    }

    if (action === 'saveStaff') {
      if (!isAdmin(auth, 'admin', body.adminPassword)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_CACHE });
      }
      if (!Array.isArray(body.staff) || body.staff.length === 0) {
        return NextResponse.json({ error: 'At least one staff account is required.' }, { status: 400, headers: NO_CACHE });
      }
      writeAuth({ ...auth, staff: body.staff });
      return NextResponse.json({ success: true }, { headers: NO_CACHE });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400, headers: NO_CACHE });
  } catch (err) {
    console.error('POST /api/auth error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: NO_CACHE });
  }
}

// Helper used by other routes (maintenance) – not an HTTP handler
export async function GET() {
  return NextResponse.json({ ok: true }, { headers: NO_CACHE });
}
