// src/utils/time.utils.ts

import { NYC_TIMEZONE } from '@/context/AppContext';
import { addDays, addMinutes, format, getDay, set } from 'date-fns';
import { utcToZonedTime, zonedTimeToUtc } from 'date-fns-tz';

// --- MOCK DATA (Replaces API Calls) ---

// Represents standard weekly hours. 0=Sun, 1=Mon, etc.
const MOCK_STORE_TIMES = [
  // Monday to Friday: 9:00 AM - 5:00 PM
  { day_of_week: 1, start_time: '09:00:00', end_time: '17:00:00' },
  { day_of_week: 2, start_time: '09:00:00', end_time: '17:00:00' },
  { day_of_week: 3, start_time: '09:00:00', end_time: '17:00:00' },
  { day_of_week: 4, start_time: '09:00:00', end_time: '17:00:00' },
  { day_of_week: 5, start_time: '09:00:00', end_time: '17:00:00' },
  { day_of_week: 6, start_time: '10:00:00', end_time: '14:00:00' },
];

const MOCK_STORE_OVERRIDES = [
  { date: '2024-12-25', is_closed: true, open_time: '', close_time: '' },
  {
    date: '2024-11-29',
    is_closed: false,
    open_time: '08:00:00',
    close_time: '21:00:00',
  },
];

// Function to get the next store opening time
export const getNextStoreOpening = (timezone: string): Date | null => {
  const now = new Date();
  const zonedNow = utcToZonedTime(now, timezone);
  const dayOfWeek = getDay(zonedNow);

  // First check today's remaining hours
  const todayTimes = MOCK_STORE_TIMES.filter(
    (t) => t.day_of_week === dayOfWeek
  );
  for (const time of todayTimes) {
    const openTime = new Date(
      `${format(zonedNow, 'yyyy-MM-dd')}T${time.start_time}`
    );
    if (openTime > zonedNow) {
      return openTime;
    }
  }

  // Check next 7 days
  for (let i = 1; i <= 7; i++) {
    const checkDate = addDays(zonedNow, i);
    const checkDayOfWeek = getDay(checkDate);
    const times = MOCK_STORE_TIMES.filter(
      (t) => t.day_of_week === checkDayOfWeek
    );

    if (times.length > 0) {
      // Return the first opening time of the next open day
      return new Date(
        `${format(checkDate, 'yyyy-MM-dd')}T${times[0].start_time}`
      );
    }
  }

  return null;
};

export const generateNext30Days = (timezone: string): Date[] => {
  const days: Date[] = [];
  const today = utcToZonedTime(new Date(), timezone);
  for (let i = 0; i < 30; i++) {
    days.push(addDays(today, i));
  }
  return days;
};

export const generateTimeSlots = (date: Date, timezone: string): Date[] => {
  const slots: Date[] = [];
  let startOfDay = set(date, {
    hours: 0,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });
  startOfDay = zonedTimeToUtc(startOfDay, timezone);

  for (let i = 0; i < 96; i++) {
    const slotTime = addMinutes(startOfDay, i * 15);
    slots.push(utcToZonedTime(slotTime, timezone));
  }
  return slots;
};

export const isStoreOpenAt = (dateTime: Date): boolean => {
  const nycDateTime = utcToZonedTime(dateTime, NYC_TIMEZONE);
  const dateStr = format(nycDateTime, 'yyyy-MM-dd');

  const override = MOCK_STORE_OVERRIDES.find((o) => o.date === dateStr);
  if (override) {
    if (override.is_closed) return false;
    const open = zonedTimeToUtc(
      new Date(`${override.date}T${override.open_time}`),
      NYC_TIMEZONE
    );
    const close = zonedTimeToUtc(
      new Date(`${override.date}T${override.close_time}`),
      NYC_TIMEZONE
    );
    return dateTime >= open && dateTime < close;
  }

  const dayOfWeekJs = getDay(nycDateTime);
  const todaysTimes = MOCK_STORE_TIMES.filter(
    (t) => t.day_of_week === dayOfWeekJs
  );

  if (todaysTimes.length === 0) return false;

  return todaysTimes.some((interval) => {
    const open = zonedTimeToUtc(
      new Date(`${dateStr}T${interval.start_time}`),
      NYC_TIMEZONE
    );
    const close = zonedTimeToUtc(
      new Date(`${dateStr}T${interval.end_time}`),
      NYC_TIMEZONE
    );
    return dateTime >= open && dateTime < close;
  });
};

export const getGreeting = (timezone: string, localCity: string): string => {
  const nowInSelectedTimezone = utcToZonedTime(new Date(), NYC_TIMEZONE);
  const currentHour = nowInSelectedTimezone.getHours();

  const locationName = timezone === NYC_TIMEZONE ? 'NYC' : localCity;
  if (currentHour >= 5 && currentHour < 10)
    return `Good Morning, ${locationName}!`;
  if (currentHour >= 10 && currentHour < 12)
    return `Late Morning Vibes! ${locationName}`;
  if (currentHour >= 12 && currentHour < 17)
    return `Good Afternoon, ${locationName}!`;
  if (currentHour >= 17 && currentHour < 21)
    return `Good Evening, ${locationName}!`;
  // 9:00 PM - 4:59 AM is night time
  return `Night Owl in ${locationName}!`;
};
