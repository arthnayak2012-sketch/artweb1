// ─── localStorage Keys ────────────────────────────────────────────────────────
// All keys used across the app to read/write data in localStorage.
// Import from here instead of hardcoding strings in individual files.

export const STORAGE_KEYS = {
  // Booking & lab data
  BOOKINGS: 'arth_bookings',
  DAY_SETTINGS: 'arth_day_settings',
  TEST_PRICES: 'arth_test_prices',
  APP_SETTINGS: 'arth_app_settings',
  HEALTH_PACKAGES: 'arth_health_packages',
  REPORTS: 'arth_reports',

  // Auth / patient data
  PATIENTS: 'arth_patients',
  PATIENT_PASSWORDS: 'arth_patient_passwords',
  PATIENT_SESSION: 'arth_patient_session',

  // Cart
  CART: 'arth_cart',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
