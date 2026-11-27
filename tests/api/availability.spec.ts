
import { test, expect } from '@playwright/test';
import { BookingApi } from '../../api/booking-api';
import { findAvailableRoom } from '../../helpers/availability-factory';
import { createBookingData, addDays } from '../../helpers/booking-factory';

test('BK-25: Занятый номер отсутствует в поиске на вложенные даты [BUG-009]', async ({ request }) => {
    const api = new BookingApi(request);

    // Подготавливаем собственные тестовые данные.
    const available = await findAvailableRoom(request, 3);

    const roomid = available.room.roomid;

    const booking = createBookingData({
        roomid,
        bookingdates: {
            checkin: available.checkin,
            checkout: available.checkout,
        },
    });

    // Создаём исходное бронирование.
    const bookingResponse = await api.createBooking(booking);

    expect(bookingResponse.status()).toBe(201);

    const bookingBody = await bookingResponse.json();

    expect(bookingBody.bookingid).toEqual(expect.any(Number));

    // Подтверждаем наличие брони в отчёте по номеру.
    const reportResponse = await request.get(
        `/ui-api/report/room/${roomid}`
    );

    expect(reportResponse.status()).toBe(200);

    const report = await reportResponse.json();

    const intervals = Array.isArray(report)
        ? report
        : report.value;

    expect(Array.isArray(intervals)).toBe(true);

    expect(intervals).toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                start: available.checkin,
                end: available.checkout,
            }),
        ])
    );

    // Контрольный поиск на полностью совпадающие даты.
    const exactResponse = await request.get('/ui-api/room', {
        params: {
            checkin: available.checkin,
            checkout: available.checkout,
        },
    });

    expect(exactResponse.status()).toBe(200);

    const exactBody = await exactResponse.json();

    expect(Array.isArray(exactBody.rooms)).toBe(true);

    expect(exactBody.rooms.map(
        (room: { roomid: number }) => room.roomid
    )).not.toContain(roomid);

    // Поиск на даты внутри существующей брони.
    const nestedResponse = await request.get('/ui-api/room', {
        params: {
            checkin: addDays(available.checkin, 1),
            checkout: addDays(available.checkin, 2),
        },
    });

    expect(nestedResponse.status()).toBe(200);

    const nestedBody = await nestedResponse.json();

    expect(Array.isArray(nestedBody.rooms)).toBe(true);

    const roomIds = nestedBody.rooms.map(
        (room: { roomid: number }) => room.roomid
    );

    // Известный дефект. Предусловия уже проверены.
    test.fail(
        true,
        'BUG-009: docs/bug-reports.md#bug-009'
    );

    // Проверяем ожидаемое, а не ошибочное поведение.
    expect(roomIds).not.toContain(roomid);
});
