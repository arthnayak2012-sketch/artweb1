'use client';

export interface Booking {
  id: string;
  patientName: string;
  phone: string;
  address: string;
  pincode: string;
  notes: string;
  tests: string;
  timeSlot: string;
  status: 'Pending' | 'Confirmed' | 'Collected' | 'Report Ready' | 'Cancelled';
  date: string; // YYYY-MM-DD
  createdAt: string;
  lat?: number;
  lng?: number;
}

export interface DaySettings {
  date: string; // YYYY-MM-DD
  maxBookings: number; // default 5, max 7
  isHoliday: boolean;
  holidayReason?: string;
  forwardedToDate?: string; // if holiday, bookings forwarded to this date
}

export interface TestPrice {
  id: string;
  name: string;
  price: number;
  category: string;
  reportTime?: string;
  popular?: boolean;
  keywords?: string[];
}

export interface HealthPackage {
  id: string;
  name: string;
  actualPrice: number;
  offerPrice: number;
  parameters: number;
  reportTime: string;
  badge?: string;
  includes?: string[];
  keywords?: string[];
}

export function parseKeywords(raw: string): string[] | undefined {
  const list = raw
    .split(/[,\n]/)
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  const unique = Array.from(new Set(list));
  return unique.length > 0 ? unique : undefined;
}

export function matchesSearch(
  item: { name: string; category?: string; keywords?: string[]; includes?: string[] },
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (item.name.toLowerCase().includes(q)) return true;
  if (item.category && item.category.toLowerCase().includes(q)) return true;
  if (item.keywords?.some(k => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()))) return true;
  if (item.includes?.some(k => k.toLowerCase().includes(q))) return true;
  return false;
}

export async function getWhatsAppNumberFromServer(): Promise<string | null> {
  try {
    const res = await fetch(`/api/enquiries?_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const d = await res.json();
    return typeof d?.whatsappNumber === 'string' && d.whatsappNumber ? d.whatsappNumber : null;
  } catch {
    return null;
  }
}

export interface AppSettings {
  defaultDailyLimit: number; // default 5
  timeSlot: string; // fixed: '7:00 AM – 9:00 AM'
  labOpenTime: string;
  labCloseTime: string;
  timeSlots?: TimeSlot[];
  distanceZones?: DistanceZone[];
  geoFenceRadius?: number; // km, 5–12
}

export interface TimeSlot {
  id: string;
  label: string;
  visibleToPatients: boolean;
}

export interface DistanceZone {
  id: string;
  label: string; // e.g. "0–2 km"
  minKm: number;
  maxKm: number;
  charge: number; // ₹
}

// ─── Keys ───────────────────────────────────────────────────────────────────
import { STORAGE_KEYS } from '@/data/storageKeys';

const BOOKINGS_KEY = STORAGE_KEYS.BOOKINGS;
const DAY_SETTINGS_KEY = STORAGE_KEYS.DAY_SETTINGS;
const TEST_PRICES_KEY = STORAGE_KEYS.TEST_PRICES;
const APP_SETTINGS_KEY = STORAGE_KEYS.APP_SETTINGS;
const HEALTH_PACKAGES_KEY = STORAGE_KEYS.HEALTH_PACKAGES;
const REPORTS_KEY = STORAGE_KEYS.REPORTS;

// ─── Default data (imported from src/data/) ──────────────────────────────────
import { DEFAULT_SETTINGS } from '@/data/settings';
import { DEFAULT_TEST_PRICES } from '@/data/tests';
import { DEFAULT_HEALTH_PACKAGES } from '@/data/packages';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isBrowser() {
  return typeof window !== 'undefined';
}

// ─── Custom Events ────────────────────────────────────────────────────────────
export const ARTH_EVENTS = {
  TEST_PRICES_UPDATED: 'arth_test_prices_updated',
  HEALTH_PACKAGES_UPDATED: 'arth_health_packages_updated',
  APP_SETTINGS_UPDATED: 'arth_app_settings_updated',
  BOOKINGS_UPDATED: 'arth_bookings_updated',
} as const;

function dispatchArthEvent(eventName: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName));
  }
}

// ─── Server Sync Helpers ──────────────────────────────────────────────────────
// These functions sync data to/from the server API so changes persist across browsers/devices

async function fetchFromServer<T>(type: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`/api/data?type=${type}&_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return fallback;
    const data = await res.json();
    if (data === null || data === undefined) return fallback;
    return data as T;
  } catch {
    return fallback;
  }
}

// Returns null when the server cannot be reached (so callers can fall back to local cache)
async function fetchFromServerOrNull<T>(type: string): Promise<T | null> {
  try {
    const res = await fetch(`/api/data?type=${type}&_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (data === null || data === undefined) return null;
    return data as T;
  } catch {
    return null;
  }
}

async function saveToServer(type: string, data: unknown): Promise<boolean> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data }),
      });
      if (res.ok) return true;
      const text = await res.text();
      console.warn(`saveToServer(${type}) failed:`, text);
    } catch (err) {
      console.warn(`saveToServer(${type}) network error:`, err);
    }
    await new Promise(r => setTimeout(r, 600 * (attempt + 1)));
  }
  return false;
}

// Generic: server is the source of truth. If the server file has never been written
// (empty array) AND we have local/default data, seed the server with it so every device agrees.
async function syncArrayFromServer<T>(
  type: string,
  storageKey: string,
  localFallback: () => T[],
  seedWhenEmpty: boolean,
  event?: string
): Promise<T[]> {
  const serverData = await fetchFromServerOrNull<T[]>(type);
  if (serverData === null || !Array.isArray(serverData)) {
    return localFallback();
  }
  if (serverData.length === 0 && seedWhenEmpty) {
    const local = localFallback();
    if (local.length > 0) {
      await saveToServer(type, local);
    }
    return local;
  }
  if (isBrowser()) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(serverData));
    } catch {
      // ignore storage errors (iOS private mode)
    }
  }
  if (event) dispatchArthEvent(event);
  return serverData;
}

// ─── Bookings ────────────────────────────────────────────────────────────────
export function getBookings(): Booking[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as Booking[];
  } catch {
    return [];
  }
}

export async function getBookingsFromServer(): Promise<Booking[]> {
  // Never seed server bookings from demo data; server is the truth
  return syncArrayFromServer<Booking>('bookings', BOOKINGS_KEY, () => getBookings(), false);
}

export function saveBookings(bookings: Booking[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // iOS Safari private mode / full storage — server copy still saves below
  }
  dispatchArthEvent(ARTH_EVENTS.BOOKINGS_UPDATED);
  // Sync to server in background
  saveToServer('bookings', bookings);
}

export async function addBookingToServer(booking: Booking): Promise<void> {
  // Merge with the latest server bookings so concurrent patients never overwrite each other
  const latest = await getBookingsFromServer();
  const merged = [booking, ...latest.filter(b => b.id !== booking.id)];
  if (isBrowser()) {
    try {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(merged));
    } catch {
      // ignore storage errors (iOS private mode)
    }
    dispatchArthEvent(ARTH_EVENTS.BOOKINGS_UPDATED);
  }
  await saveToServer('bookings', merged);
}

export function addBooking(booking: Booking): void {
  const all = getBookings();
  all.unshift(booking);
  saveBookings(all);
  // Also merge against latest server list so bookings from other devices are not lost
  addBookingToServer(booking).catch(() => {});
}

export function updateBookingStatus(id: string, status: Booking['status']): void {
  const all = getBookings();
  const idx = all.findIndex(b => b.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    saveBookings(all);
  }
}

export function getBookingsForDate(date: string): Booking[] {
  return getBookings().filter(b => b.date === date && b.status !== 'Cancelled');
}

// ─── Day Settings ─────────────────────────────────────────────────────────────
export function getDaySettings(): DaySettings[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(DAY_SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as DaySettings[]) : [];
  } catch {
    return [];
  }
}

export async function getDaySettingsFromServer(): Promise<DaySettings[]> {
  return syncArrayFromServer<DaySettings>('daySettings', DAY_SETTINGS_KEY, () => getDaySettings(), false);
}

export function saveDaySettings(settings: DaySettings[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(DAY_SETTINGS_KEY, JSON.stringify(settings));
  saveToServer('daySettings', settings);
}

export function getDaySettingForDate(date: string): DaySettings | null {
  return getDaySettings().find(s => s.date === date) || null;
}

export function upsertDaySetting(setting: DaySettings): void {
  const all = getDaySettings();
  const idx = all.findIndex(s => s.date === setting.date);
  if (idx !== -1) {
    all[idx] = setting;
  } else {
    all.push(setting);
  }
  saveDaySettings(all);
}

// ─── App Settings ─────────────────────────────────────────────────────────────
export function getAppSettings(): AppSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(APP_SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getAppSettingsFromServer(): Promise<AppSettings> {
  const serverData = await fetchFromServerOrNull<AppSettings>('appSettings');
  if (serverData && typeof serverData === 'object' && Object.keys(serverData).length > 0) {
    const merged = { ...DEFAULT_SETTINGS, ...serverData };
    if (isBrowser()) {
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(merged));
    }
    dispatchArthEvent(ARTH_EVENTS.APP_SETTINGS_UPDATED);
    return merged;
  }
  return getAppSettings();
}

export function saveAppSettings(settings: AppSettings): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings));
  dispatchArthEvent(ARTH_EVENTS.APP_SETTINGS_UPDATED);
  return saveToServer('appSettings', settings);
}

// ─── Test Prices ──────────────────────────────────────────────────────────────
export function getTestPrices(): TestPrice[] {
  if (!isBrowser()) return DEFAULT_TEST_PRICES;
  try {
    const raw = localStorage.getItem(TEST_PRICES_KEY);
    if (!raw) {
      return DEFAULT_TEST_PRICES;
    }
    return JSON.parse(raw) as TestPrice[];
  } catch {
    return DEFAULT_TEST_PRICES;
  }
}

export async function getTestPricesFromServer(): Promise<TestPrice[]> {
  // Server is the single source of truth. An empty list means the admin has no tests yet.
  return syncArrayFromServer<TestPrice>('testPrices', TEST_PRICES_KEY, () => getTestPrices(), false, ARTH_EVENTS.TEST_PRICES_UPDATED);
}

export function saveTestPrices(prices: TestPrice[]): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  try {
    localStorage.setItem(TEST_PRICES_KEY, JSON.stringify(prices));
  } catch {
    // ignore storage errors
  }
  // Dispatch storage event so other components on the same tab can react
  try {
    window.dispatchEvent(new StorageEvent('storage', { key: TEST_PRICES_KEY }));
  } catch {
    // older iOS Safari cannot construct StorageEvent
  }
  dispatchArthEvent(ARTH_EVENTS.TEST_PRICES_UPDATED);
  return saveToServer('testPrices', prices);
}

// ─── Booking capacity check ───────────────────────────────────────────────────
export function getAvailableSlotsForDate(date: string): number {
  const appSettings = getAppSettings();
  const daySetting = getDaySettingForDate(date);
  const limit = daySetting?.maxBookings ?? appSettings.defaultDailyLimit;
  const booked = getBookingsForDate(date).length;
  return Math.max(0, limit - booked);
}

export function isHolidayDate(date: string): DaySettings | null {
  const setting = getDaySettingForDate(date);
  return setting?.isHoliday ? setting : null;
}

export function generateBookingId(): string {
  // Local fallback: next number after the highest ARTH### already known on this device
  let max = 0;
  try {
    for (const b of getBookings()) {
      const m = /^ARTH(\d{1,5})$/i.exec(b.id || '');
      if (m) {
        const n = parseInt(m[1], 10);
        if (n <= 10000 && n > max) max = n;
      }
    }
  } catch {
    // ignore
  }
  const next = max >= 10000 ? 1 : max + 1;
  return 'ARTH' + String(next).padStart(3, '0');
}

// Server-reserved sequential Booking ID (ARTH001, ARTH002 … ARTH10000) — unique across all devices
export async function reserveBookingId(): Promise<string> {
  try {
    const res = await fetch(`/api/data?type=nextBookingId&_=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.id === 'string' && data.id) return data.id;
    }
  } catch {
    // fall through to local fallback
  }
  return generateBookingId();
}

// ─── Health Packages ──────────────────────────────────────────────────────────
export function getHealthPackages(): HealthPackage[] {
  if (!isBrowser()) return DEFAULT_HEALTH_PACKAGES;
  try {
    const raw = localStorage.getItem(HEALTH_PACKAGES_KEY);
    if (!raw) {
      return DEFAULT_HEALTH_PACKAGES;
    }
    const parsed = JSON.parse(raw) as HealthPackage[];
    if (!Array.isArray(parsed)) {
      return DEFAULT_HEALTH_PACKAGES;
    }
    return parsed;
  } catch {
    return DEFAULT_HEALTH_PACKAGES;
  }
}

export async function getHealthPackagesFromServer(): Promise<HealthPackage[]> {
  return syncArrayFromServer<HealthPackage>('healthPackages', HEALTH_PACKAGES_KEY, () => getHealthPackages(), false, ARTH_EVENTS.HEALTH_PACKAGES_UPDATED);
}

export function saveHealthPackages(packages: HealthPackage[]): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  localStorage.setItem(HEALTH_PACKAGES_KEY, JSON.stringify(packages));
  dispatchArthEvent(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED);
  return saveToServer('healthPackages', packages);
}

// ─── Report Files ─────────────────────────────────────────────────────────────
export interface BookingReport {
  bookingId: string;
  fileName: string;
  fileType: string; // MIME type
  fileData: string; // base64 data URL or server URL
  uploadedAt: string;
  expiresAt?: string | null;
}

export function getReports(): BookingReport[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    return raw ? (JSON.parse(raw) as BookingReport[]) : [];
  } catch {
    return [];
  }
}

// Server-backed list of uploaded reports (metadata only). fileData points to the server download URL.
export async function getReportsFromServer(): Promise<BookingReport[]> {
  try {
    const res = await fetch(`/api/reports?_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return getReports();
    const list = await res.json();
    if (!Array.isArray(list)) return getReports();
    const mapped: BookingReport[] = list.map((r: { booking_id: string; file_name: string; file_type: string; uploaded_at: string; expires_at?: string | null }) => ({
      bookingId: r.booking_id,
      fileName: r.file_name,
      fileType: r.file_type,
      fileData: `/api/reports?bookingId=${encodeURIComponent(r.booking_id)}`,
      uploadedAt: r.uploaded_at,
      expiresAt: r.expires_at ?? null,
    }));
    saveReports(mapped);
    return mapped;
  } catch {
    return getReports();
  }
}

export function saveReports(reports: BookingReport[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // storage full — ignore
  }
}

export function getReportForBooking(bookingId: string): BookingReport | null {
  const all = getReports();
  return all.find(r => r.bookingId === bookingId) ?? null;
}

export function upsertReport(report: BookingReport): void {
  const all = getReports().filter(r => r.bookingId !== report.bookingId);
  all.unshift(report);
  saveReports(all);
}

export function deleteReport(bookingId: string): void {
  const all = getReports().filter(r => r.bookingId !== bookingId);
  saveReports(all);
}

// ─── Auto-purge: delete uploaded report files older than 30 days ──────────────
export function purgeExpiredReportFiles(): void {
  if (!isBrowser()) return;
  try {
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const reports = getReports();
    const fresh = reports.filter(r => {
      const uploadedAt = new Date(r.uploadedAt).getTime();
      return now - uploadedAt < THIRTY_DAYS_MS;
    });
    if (fresh.length !== reports.length) {
      saveReports(fresh);
    }
  } catch {
    // silently ignore errors to avoid breaking the app
  }
}

// ─── Report Settings ──────────────────────────────────────────────────────────
export interface ReportSettings {
  autoDelete: boolean;
  retentionDays: number;
}

export const DEFAULT_REPORT_SETTINGS: ReportSettings = { autoDelete: true, retentionDays: 15 };

export async function getReportSettingsFromServer(): Promise<ReportSettings> {
  try {
    const res = await fetch(`/api/reports?settings=1&_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return DEFAULT_REPORT_SETTINGS;
    const data = (await res.json()) as Partial<ReportSettings>;
    return {
      autoDelete: data.autoDelete !== false,
      retentionDays: typeof data.retentionDays === 'number' ? data.retentionDays : 15,
    };
  } catch {
    return DEFAULT_REPORT_SETTINGS;
  }
}

export async function saveReportSettings(settings: ReportSettings): Promise<{ ok: boolean; removed: number }> {
  try {
    const res = await fetch('/api/reports', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) return { ok: false, removed: 0 };
    const data = await res.json();
    return { ok: true, removed: typeof data?.removed === 'number' ? data.removed : 0 };
  } catch {
    return { ok: false, removed: 0 };
  }
}

// ─── Discounts / Offers ───────────────────────────────────────────────────────
export interface Discount {
  id: string;
  name: string;          // e.g. "Diwali Offer"
  code: string;          // e.g. "DIWALI20"
  percentage: number;    // 1–100
  description: string;
  isActive: boolean;
  createdAt: string;
}

const DISCOUNTS_KEY = 'arth_discounts';

export function getDiscounts(): Discount[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(DISCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Discount[]) : [];
  } catch {
    return [];
  }
}

export async function getDiscountsFromServer(): Promise<Discount[]> {
  return syncArrayFromServer<Discount>('discounts', DISCOUNTS_KEY, () => getDiscounts(), false);
}

export function saveDiscounts(discounts: Discount[]): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(discounts));
  return saveToServer('discounts', discounts);
}

// ─── Maintenance Mode (Kill Switch) ───────────────────────────────────────────
export interface EmergencyContact {
  label: string;   // e.g. "Solapse Hospital"
  phone: string;   // e.g. "+91 98765 43210"
}

export interface MaintenanceMode {
  enabled: boolean;
  message?: string;
  contactPhone?: string;
  contactEmail?: string;
  contacts?: EmergencyContact[];
  updatedAt?: string;
}

export const DEFAULT_EMERGENCY_CONTACTS: EmergencyContact[] = [
  { label: 'Hospital', phone: '' },
  { label: 'Solapse Hospital', phone: '' },
  { label: 'Reception', phone: '' },
];

export async function getMaintenanceModeFromServer(): Promise<MaintenanceMode> {
  try {
    const res = await fetch(`/api/maintenance?_=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') return data as MaintenanceMode;
    }
  } catch {
    // fall through
  }
  return { enabled: false };
}

export async function saveMaintenanceMode(mode: MaintenanceMode): Promise<boolean> {
  let ok = false;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode),
      });
      ok = res.ok;
    } catch (err) {
      console.warn('saveMaintenanceMode error:', err);
    }
    if (!ok) await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
  }
  await saveToServer('maintenanceMode', mode);
  return ok;
}

// ─── Social Links ─────────────────────────────────────────────────────────────
export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
}

export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  instagram: '',
  facebook: '',
  youtube: '',
};

// ─── Location / Address ───────────────────────────────────────────────────────
export interface LocationInfo {
  address: string;
  mapsUrl: string;
  phone1: string;
  phone1Label: string;
  phone2: string;
  phone2Label: string;
  email: string;
  hoursLine1: string;
  hoursLine2: string;
}

export const DEFAULT_LOCATION: LocationInfo = {
  address: 'Brahman Galli Road, Near Bus Stand, Brahmangalli, Karwar — 581301, Karnataka',
  mapsUrl: 'https://maps.google.com/?q=14.80565,74.12865',
  phone1: '7777873333',
  phone1Label: '',
  phone2: '9008928338',
  phone2Label: 'Home Collection',
  email: 'arthmedicalcentre@gmail.com',
  hoursLine1: 'Mon–Sat: 7:00 AM – 8:00 PM',
  hoursLine2: 'Sunday: 7:00 AM – 7:00 PM',
};

const LOCATION_KEY = 'arth_location_info';
export const LOCATION_EVENT = 'arth_location_updated';

function normalizeLocation(raw: unknown): LocationInfo {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<LocationInfo>;
  const address = typeof r.address === 'string' && r.address.trim() ? r.address.trim() : DEFAULT_LOCATION.address;
  const mapsUrl = typeof r.mapsUrl === 'string' && r.mapsUrl.trim() ? r.mapsUrl.trim() : DEFAULT_LOCATION.mapsUrl;
  // Optional fields: if the key was ever saved (even blank) respect it; otherwise use the default
  const opt = (key: keyof LocationInfo, max: number): string =>
    typeof r[key] === 'string' ? (r[key] as string).trim().slice(0, max) : DEFAULT_LOCATION[key];
  return {
    address,
    mapsUrl,
    phone1: opt('phone1', 20),
    phone1Label: opt('phone1Label', 40),
    phone2: opt('phone2', 20),
    phone2Label: opt('phone2Label', 40),
    email: opt('email', 100),
    hoursLine1: opt('hoursLine1', 80),
    hoursLine2: opt('hoursLine2', 80),
  };
}

export function getLocationInfo(): LocationInfo {
  if (!isBrowser()) return DEFAULT_LOCATION;
  try {
    const raw = localStorage.getItem(LOCATION_KEY);
    return raw ? normalizeLocation(JSON.parse(raw)) : DEFAULT_LOCATION;
  } catch {
    return DEFAULT_LOCATION;
  }
}

export async function getLocationInfoFromServer(): Promise<LocationInfo> {
  const serverData = await fetchFromServerOrNull<Partial<LocationInfo>>('locationInfo');
  if (serverData === null) return getLocationInfo();
  const info = normalizeLocation(serverData);
  if (isBrowser()) {
    try {
      localStorage.setItem(LOCATION_KEY, JSON.stringify(info));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(LOCATION_EVENT));
  }
  return info;
}

export async function saveLocationInfo(info: LocationInfo): Promise<boolean> {
  const clean = normalizeLocation(info);
  if (isBrowser()) {
    try {
      localStorage.setItem(LOCATION_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(LOCATION_EVENT));
  }
  return saveToServer('locationInfo', clean);
}

// ─── Booking Cut-off (editable closing time) ──────────────────────────────────
export interface BookingCutoff {
  enabled: boolean;
  hour: number; // 0–23, time on the day BEFORE the collection date
  minute: number; // 0–59
  daysBefore: number; // 1 = the day before
}

export const DEFAULT_CUTOFF: BookingCutoff = { enabled: true, hour: 19, minute: 0, daysBefore: 1 };

const CUTOFF_KEY = 'arth_booking_cutoff';
export const CUTOFF_EVENT = 'arth_cutoff_updated';

function normalizeCutoff(raw: unknown): BookingCutoff {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<BookingCutoff>;
  const num = (v: unknown, min: number, max: number, fb: number) => {
    const n = typeof v === 'number' ? v : parseInt(String(v), 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : fb;
  };
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : DEFAULT_CUTOFF.enabled,
    hour: num(r.hour, 0, 23, DEFAULT_CUTOFF.hour),
    minute: num(r.minute, 0, 59, DEFAULT_CUTOFF.minute),
    daysBefore: num(r.daysBefore, 0, 7, DEFAULT_CUTOFF.daysBefore),
  };
}

export function getBookingCutoff(): BookingCutoff {
  if (!isBrowser()) return DEFAULT_CUTOFF;
  try {
    const raw = localStorage.getItem(CUTOFF_KEY);
    return raw ? normalizeCutoff(JSON.parse(raw)) : DEFAULT_CUTOFF;
  } catch {
    return DEFAULT_CUTOFF;
  }
}

export async function getBookingCutoffFromServer(): Promise<BookingCutoff> {
  const serverData = await fetchFromServerOrNull<Partial<BookingCutoff>>('bookingCutoff');
  if (serverData === null) return getBookingCutoff();
  const info = normalizeCutoff(serverData);
  if (isBrowser()) {
    try {
      localStorage.setItem(CUTOFF_KEY, JSON.stringify(info));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(CUTOFF_EVENT));
  }
  return info;
}

export async function saveBookingCutoff(info: BookingCutoff): Promise<boolean> {
  const clean = normalizeCutoff(info);
  if (isBrowser()) {
    try {
      localStorage.setItem(CUTOFF_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(CUTOFF_EVENT));
  }
  return saveToServer('bookingCutoff', clean);
}

export function formatCutoffTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
}

// True when bookings for the given collection date (YYYY-MM-DD) are already closed.
export function isDateClosedByCutoff(dateStr: string, cutoff: BookingCutoff, now: Date = new Date()): boolean {
  if (!cutoff.enabled || !dateStr) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return false;
  const closeAt = new Date(y, m - 1, d - cutoff.daysBefore, cutoff.hour, cutoff.minute, 0, 0);
  return now.getTime() >= closeAt.getTime();
}

const SOCIAL_LINKS_KEY = 'arth_social_links';
export const SOCIAL_LINKS_EVENT = 'arth_social_links_updated';

function normalizeSocialLinks(raw: unknown): SocialLinks {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SocialLinks>;
  const pick = (v: unknown, fallback: string) => (typeof v === 'string' ? v.trim() : fallback);
  return {
    instagram: pick(r.instagram, DEFAULT_SOCIAL_LINKS.instagram),
    facebook: pick(r.facebook, DEFAULT_SOCIAL_LINKS.facebook),
    youtube: pick(r.youtube, DEFAULT_SOCIAL_LINKS.youtube),
  };
}

export function getSocialLinks(): SocialLinks {
  if (!isBrowser()) return DEFAULT_SOCIAL_LINKS;
  try {
    const raw = localStorage.getItem(SOCIAL_LINKS_KEY);
    return raw ? normalizeSocialLinks(JSON.parse(raw)) : DEFAULT_SOCIAL_LINKS;
  } catch {
    return DEFAULT_SOCIAL_LINKS;
  }
}

// Server is the truth. If the server file was never written (empty object), use defaults.
// Keys the admin cleared (e.g. YouTube = '') stay cleared on every device.
export async function getSocialLinksFromServer(): Promise<SocialLinks> {
  const serverData = await fetchFromServerOrNull<Partial<SocialLinks>>('socialLinks');
  if (serverData === null) return getSocialLinks();
  const hasAnyKey = serverData && typeof serverData === 'object' && Object.keys(serverData).length > 0;
  const links = hasAnyKey ? normalizeSocialLinks(serverData) : DEFAULT_SOCIAL_LINKS;
  if (isBrowser()) {
    try {
      localStorage.setItem(SOCIAL_LINKS_KEY, JSON.stringify(links));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(SOCIAL_LINKS_EVENT));
  }
  return links;
}

export async function saveSocialLinks(links: SocialLinks): Promise<boolean> {
  const clean = normalizeSocialLinks(links);
  if (isBrowser()) {
    try {
      localStorage.setItem(SOCIAL_LINKS_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(SOCIAL_LINKS_EVENT));
  }
  return saveToServer('socialLinks', clean);
}

// ─── Banners ──────────────────────────────────────────────────────────────────
export interface Banner {
  id: string;
  title: string;
  imageData: string;     // base64 data URL e.g. data:image/jpeg;base64,...
  fileName: string;
  fileType: string;
  durationValue: number; // numeric value
  durationUnit: 'hours' | 'days'; // unit
  expiresAt: string;     // ISO timestamp — auto-delete after this
  uploadedAt: string;
}

// Banners live on the server only (/api/banners) so every device sees the same ones.
export async function getBannersFromServer(): Promise<Banner[]> {
  try {
    const res = await fetch(`/api/banners?_=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as Banner[]) : [];
  } catch {
    return [];
  }
}

// ─── Doctors ──────────────────────────────────────────────────────────────────
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  work: string;
  timing: string;
  fees: string;
  bookingNumber: string;
  image: string; // URL of uploaded image on the server ('' if none)
  visible: boolean;
}

const DOCTORS_KEY = 'arth_doctors';
export const DOCTORS_EVENT = 'arth_doctors_updated';

export function getDoctors(): Doctor[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(DOCTORS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Doctor[]) : [];
  } catch {
    return [];
  }
}

export async function getDoctorsFromServer(): Promise<Doctor[]> {
  return syncArrayFromServer<Doctor>('doctors', DOCTORS_KEY, () => getDoctors(), false, DOCTORS_EVENT);
}

export function saveDoctors(doctors: Doctor[]): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  try {
    localStorage.setItem(DOCTORS_KEY, JSON.stringify(doctors));
  } catch {
    // ignore quota errors; server is the truth
  }
  dispatchArthEvent(DOCTORS_EVENT);
  return saveToServer('doctors', doctors);
}

// ─── Facility Showcase (home page "Inside ARTH Medical Centre" photos) ────────
export interface FacilityPhoto {
  image: string; // URL of the uploaded image ('' = empty slot, not shown)
  title: string;
  tag: string;
}

export const FACILITY_SLOTS = 4;
const FACILITY_KEY = 'arth_facility_showcase';
export const FACILITY_EVENT = 'arth_facility_showcase_updated';

export function normalizeFacilityPhotos(raw: unknown): FacilityPhoto[] {
  const src = raw && typeof raw === 'object' ? (raw as { items?: unknown }).items : [];
  const list = Array.isArray(src) ? src : [];
  const out: FacilityPhoto[] = [];
  for (let i = 0; i < FACILITY_SLOTS; i++) {
    const r = (list[i] && typeof list[i] === 'object' ? list[i] : {}) as Partial<FacilityPhoto>;
    out.push({
      image: typeof r.image === 'string' ? r.image : '',
      title: typeof r.title === 'string' ? r.title : '',
      tag: typeof r.tag === 'string' ? r.tag : '',
    });
  }
  return out;
}

export function getFacilityPhotos(): FacilityPhoto[] {
  if (!isBrowser()) return normalizeFacilityPhotos(null);
  try {
    const raw = localStorage.getItem(FACILITY_KEY);
    return normalizeFacilityPhotos(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeFacilityPhotos(null);
  }
}

// Returns null when the admin has never saved anything (so the page can show defaults)
export async function getFacilityPhotosFromServer(): Promise<{ photos: FacilityPhoto[]; configured: boolean } | null> {
  const serverData = await fetchFromServerOrNull<{ items?: unknown }>('facilityShowcase');
  if (serverData === null) return null;
  const configured = Array.isArray(serverData.items);
  const photos = normalizeFacilityPhotos(serverData);
  if (isBrowser() && configured) {
    try {
      localStorage.setItem(FACILITY_KEY, JSON.stringify({ items: photos }));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(FACILITY_EVENT));
  }
  return { photos, configured };
}

export async function saveFacilityPhotos(photos: FacilityPhoto[]): Promise<boolean> {
  const clean = normalizeFacilityPhotos({ items: photos });
  if (isBrowser()) {
    try {
      localStorage.setItem(FACILITY_KEY, JSON.stringify({ items: clean }));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(FACILITY_EVENT));
  }
  return saveToServer('facilityShowcase', { items: clean });
}

// ─── Promo Bar (editable top strip on the home page) ──────────────────────────
export interface PromoBarInfo {
  enabled: boolean;
  title: string;
  details: string;
  offerPrice: string;
  actualPrice: string;
  discountText: string;
  buttonText: string;
  packageId: string; // optional health package to add to the cart when "Book" is clicked
}

export const DEFAULT_PROMO_BAR: PromoBarInfo = {
  enabled: false,
  title: '',
  details: '',
  offerPrice: '',
  actualPrice: '',
  discountText: '',
  buttonText: 'Book Now',
  packageId: '',
};

const PROMO_KEY = 'arth_promo_bar';
export const PROMO_EVENT = 'arth_promo_bar_updated';

export function normalizePromoBar(raw: unknown): PromoBarInfo {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<PromoBarInfo>;
  const str = (v: unknown, fb = '') => (typeof v === 'string' ? v : fb);
  return {
    enabled: r.enabled === true,
    title: str(r.title).slice(0, 60),
    details: str(r.details).slice(0, 120),
    offerPrice: str(r.offerPrice).slice(0, 12),
    actualPrice: str(r.actualPrice).slice(0, 12),
    discountText: str(r.discountText).slice(0, 20),
    buttonText: str(r.buttonText, 'Book Now').slice(0, 20) || 'Book Now',
    packageId: str(r.packageId),
  };
}

export function getPromoBar(): PromoBarInfo {
  if (!isBrowser()) return DEFAULT_PROMO_BAR;
  try {
    const raw = localStorage.getItem(PROMO_KEY);
    return raw ? normalizePromoBar(JSON.parse(raw)) : DEFAULT_PROMO_BAR;
  } catch {
    return DEFAULT_PROMO_BAR;
  }
}

export async function getPromoBarFromServer(): Promise<PromoBarInfo> {
  const serverData = await fetchFromServerOrNull<Partial<PromoBarInfo>>('promoBar');
  if (serverData === null) return getPromoBar();
  const info = normalizePromoBar(serverData);
  if (isBrowser()) {
    try {
      localStorage.setItem(PROMO_KEY, JSON.stringify(info));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(PROMO_EVENT));
  }
  return info;
}

export async function savePromoBar(info: PromoBarInfo): Promise<boolean> {
  const clean = normalizePromoBar(info);
  if (isBrowser()) {
    try {
      localStorage.setItem(PROMO_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(PROMO_EVENT));
  }
  return saveToServer('promoBar', clean);
}

export async function uploadDoctorImage(file: File): Promise<string | null> {
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/doctor-images', { method: 'POST', body: fd });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.url === 'string' ? data.url : null;
  } catch {
    return null;
  }
}

// ─── Live sync: poll the server so all open devices pick up admin changes ─────
export async function syncAllFromServer(): Promise<void> {
  await Promise.all([
    getTestPricesFromServer(),
    getHealthPackagesFromServer(),
    getDoctorsFromServer(),
    getAppSettingsFromServer(),
    getDaySettingsFromServer(),
    getDiscountsFromServer(),
    getSocialLinksFromServer(),
  ]);
}
