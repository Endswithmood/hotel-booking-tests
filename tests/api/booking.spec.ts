
import { test, expect, APIRequestContext } from '@playwright/test';
import { BookingApi } from '../../api/booking-api';
import { createBookingData, addDays } from '../../helpers/booking-factory';
import { findAvailableRoom } from '../../helpers/availability-factory';

async function prepareBooking(
    request: APIRequestContext,
    nights = 1
) {
    const available = await findAvailableRoom(request, nights);

    return createBookingData({
        roomid: available.room.roomid,
        bookingdates: {
            checkin: available.checkin,
            checkout: available.checkout,
        },
    });
}

test.describe('Booking API', () => {

    test('BK-02: Успешное создание бронирования', async ({ request }) => {
        const api = new BookingApi(request);
        const booking = await prepareBooking(request, 2);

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

    test('BK-07: Повторное бронирование на те же даты отклоняется', async ({ request }) => {
        const api = new BookingApi(request);
        const booking = await prepareBooking(request, 3);

        const firstResponse = await api.createBooking(booking);

        expect(firstResponse.status()).toBe(201);

        const duplicate = createBookingData({
            roomid: booking.roomid,
            bookingdates: booking.bookingdates,
        });

        const duplicateResponse = await api.createBooking(duplicate);

        expect(duplicateResponse.status()).toBe(409);

        const body = await duplicateResponse.json();

        expect(body.error).toBe('Failed to create booking');
        expect(body).not.toHaveProperty('bookingid');
    });

    test('BK-19: Заезд в день предыдущего выезда допускается', async ({ request }) => {
        const api = new BookingApi(request);

        // Подбираем свободный интервал сразу для обеих броней.
        const available = await findAvailableRoom(request, 2);

        const boundary = addDays(available.checkin, 1);

        const firstBooking = createBookingData({
            roomid: available.room.roomid,
            bookingdates: {
                checkin: available.checkin,
                checkout: boundary,
            },
        });

        const firstResponse = await api.createBooking(firstBooking);

        expect(firstResponse.status()).toBe(201);

        const nextBooking = createBookingData({
            roomid: available.room.roomid,
            bookingdates: {
                checkin: boundary,
                checkout: available.checkout,
            },
        });

        const secondResponse = await api.createBooking(nextBooking);

        expect(secondResponse.status()).toBe(201);

        const body = await secondResponse.json();

        expect(body.bookingid).toEqual(expect.any(Number));
        expect(body.bookingdates).toEqual(nextBooking.bookingdates);
    });

    test('BK-11: Создание бронирования с пустым именем отклоняется', async ({ request }) => {
        const api = new BookingApi(request);

        const booking = await prepareBooking(request);

        booking.firstname = '';

        const response = await api.createBooking(booking);

        expect(response.status()).toBe(400);

        const body = await response.json();

        expect(body.errors).toContain('Firstname should not be blank');
        expect(body.errors).toContain('size must be between 3 and 18');
        expect(body).not.toHaveProperty('bookingid');
    });

    test('BK-16: Бронирование с одинаковыми датами отклоняется', async ({ request }) => {
        const api = new BookingApi(request);

        const booking = await prepareBooking(request);

        booking.bookingdates.checkout = booking.bookingdates.checkin;

        const response = await api.createBooking(booking);

        expect([400, 409]).toContain(response.status());

        const body = await response.json();

        expect(body).not.toHaveProperty('bookingid');
    });

});
