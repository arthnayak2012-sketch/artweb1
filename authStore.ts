'use client';

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
}

export interface AuthSession {
  patientId: string;
  name: string;
  phone: string;
  email: string;
  loggedInAt: string;
}

const SESSION_KEY = 'arth_patient_session';

type AuthResult = { success: boolean; error?: string };

export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(s: { patientId: string; name: string; phone: string; email: string }): void {
  if (typeof window === 'undefined') return;
  const session: AuthSession = { ...s, loggedInAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

async function callPatients(payload: Record<string, unknown>): Promise<AuthResult> {
  try {
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success && data?.session) {
      saveSession(data.session);
      return { success: true };
    }
    return { success: false, error: data?.error || 'Something went wrong. Please try again.' };
  } catch {
    return { success: false, error: 'Cannot reach the server. Please check your connection.' };
  }
}

export function signUp(name: string, phone: string, email: string, password: string): Promise<AuthResult> {
  return callPatients({ action: 'signup', name, phone, email, password });
}

export function loginWithPhone(phone: string, password: string): Promise<AuthResult> {
  return callPatients({ action: 'login', phone, password });
}

export function loginWithEmail(email: string, password: string): Promise<AuthResult> {
  return callPatients({ action: 'login', email, password });
}
