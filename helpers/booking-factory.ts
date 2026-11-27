
import { randomInt, randomUUID } from 'node:crypto';
import { BookingRequest } from '../api/booking-api';

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00.000Z`);

  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

export function createBookingData(
  overrides: Partial<BookingRequest> = {}
): BookingRequest {
  const suffix = randomUUID().slice(0, 8);

  const checkin = addDays(
    new Date().toISOString().slice(0, 10),
    randomInt(30, 365)
  );

  return {
    roomid: randomInt(1, 5),
    firstname: 'Automation',
    lastname: `Test${suffix}`,
    depositpaid: false,
    bookingdates: {
      checkin,
      checkout: addDays(checkin, 1),
    },
    email: `test-${suffix}@example.com`,
    phone: '12345678901',
    ...overrides,
  };
}
