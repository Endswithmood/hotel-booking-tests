
import { test, expect } from '@playwright/test';
import { findAvailableRoom } from '../../helpers/availability-factory';

test('Поиск свободной комнаты на случайные даты', async ({ request }) => {
    const result = await findAvailableRoom(request);

    expect(result.room.roomid).toBeGreaterThan(0);
    expect(result.room.type).toBeTruthy();
    expect(result.checkin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.checkout).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    console.log('Результат поиска:', result);
});
