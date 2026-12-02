import type { AppSettings, TimeSlot, DistanceZone } from '@/lib/bookingStore';

export const DEFAULT_TIME_SLOTS: TimeSlot[] = [
  { id: 'ts-1', label: '7:00 AM – 8:00 AM', visibleToPatients: true },
  { id: 'ts-2', label: '8:00 AM – 9:00 AM', visibleToPatients: true },
  { id: 'ts-3', label: '9:00 AM – 10:00 AM', visibleToPatients: false },
  { id: 'ts-4', label: '10:00 AM – 11:00 AM', visibleToPatients: false },
  { id: 'ts-5', label: '11:00 AM – 12:00 PM', visibleToPatients: false },
  { id: 'ts-6', label: '4:00 PM – 5:00 PM', visibleToPatients: false },
];

export const DEFAULT_DISTANCE_ZONES: DistanceZone[] = [
  { id: 'dz-1', label: '0–2 km', minKm: 0, maxKm: 2, charge: 50 },
  { id: 'dz-2', label: '2–5 km', minKm: 2, maxKm: 5, charge: 100 },
  { id: 'dz-3', label: '5–10 km', minKm: 5, maxKm: 10, charge: 150 },
  { id: 'dz-4', label: '10–12 km', minKm: 10, maxKm: 12, charge: 200 },
];

export const DEFAULT_SETTINGS: AppSettings = {
  defaultDailyLimit: 5,
  timeSlot: '7:00 AM – 9:00 AM',
  labOpenTime: '7:00 AM',
  labCloseTime: '9:00 AM',
  timeSlots: DEFAULT_TIME_SLOTS,
  distanceZones: DEFAULT_DISTANCE_ZONES,
  geoFenceRadius: 10,
};
