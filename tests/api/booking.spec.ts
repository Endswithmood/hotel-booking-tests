
import { test, expect } from '@playwright/test';
import { BookingApi } from '../../api/booking-api';
import { createBookingData, addDays } from '../../helpers/booking-factory';

test.describe('Booking API', () => {

  test('Успешное создание бронирования', async ({ request }) => {
    const api = new BookingApi(request);
    const booking = createBookingData();

    const response = await api.createBooking(booking);

    expect(response.status()).toBe(201);

    const body = await response.json();

    expect(body).toMatchObject({
      roomid: booking.roomid,
      firstname: booking.firstname,
      lastname: booking.lastname,
      depositpaid: booking.depositpaid,
      bookingdates: booking.bookingdates,
    });

    expect(body.bookingid).toEqual(expect.any(Number));
  });

  test('Повторное бронирование на полностью совпадающие даты отклоняется', async ({ request }) => {
    const api = new BookingApi(request);
    const booking = createBookingData();

    const firstResponse = await api.createBooking(booking);
    expect(firstResponse.status()).toBe(201);

    const duplicateResponse = await api.createBooking(booking);

    expect(duplicateResponse.status()).toBe(409);

    const body = await duplicateResponse.json();
    expect(body.error).toBe('Failed to create booking');
  });

  test('Частичное пересечение дат не должно допускаться', async ({ request }) => {
    const api = new BookingApi(request);

    const booking = createBookingData();

    booking.bookingdates.checkout = addDays(
      booking.bookingdates.checkin,
      2
    );

    const firstResponse = await api.createBooking(booking);
    console.log('Первое бронирование:', firstResponse.status());
    expect(firstResponse.status()).toBe(201);

    const overlappingBooking = {
      ...booking,
      email: `overlap-${Date.now()}@example.com`,
      bookingdates: {
        checkin: addDays(booking.bookingdates.checkin, 1),
        checkout: addDays(booking.bookingdates.checkout, 1),
      },
    };

    const secondResponse = await api.createBooking(overlappingBooking);
    console.log('Пересекающееся бронирование:', secondResponse.status());
    console.log('Ответ API:', await secondResponse.text());

    expect(secondResponse.status()).toBe(409);
  });

  test('Бронирование с датой заезда в день предыдущего выезда допускается', async ({ request }) => {
    const api = new BookingApi(request);

    const booking = createBookingData();

    const firstResponse = await api.createBooking(booking);
    expect(firstResponse.status()).toBe(201);

    const nextBooking = {
      ...booking,
      email: `next-${Date.now()}@example.com`,
      bookingdates: {
        checkin: booking.bookingdates.checkout,
        checkout: addDays(booking.bookingdates.checkout, 1),
      },
    };

    const secondResponse = await api.createBooking(nextBooking);

    expect(secondResponse.status()).toBe(201);
  });

  test('Создание бронирования без имени отклоняется', async ({ request }) => {
    const api = new BookingApi(request);

    const booking = createBookingData({
      firstname: '',
    });

    const response = await api.createBooking(booking);

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.errors).toContain('Firstname should not be blank');
    expect(body.errors).toContain('size must be between 3 and 18');
  });

  test('Создание бронирования с именем длиннее 18 символов отклоняется', async ({ request }) => {
    const api = new BookingApi(request);

    const booking = createBookingData({
      firstname: 'ABCDEFGHIJKLMNOPQRS',
    });

    const response = await api.createBooking(booking);

    console.log('Статус с длинным именем:', response.status());
    console.log('Ответ API:', await response.text());

    expect(response.status()).toBe(400);
  });

});
