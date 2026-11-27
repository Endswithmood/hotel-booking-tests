
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { findAvailableRoom } from '../../helpers/availability-factory';

test.describe('Booking UI', () => {
    test('Успешное бронирование комнаты через интерфейс', async ({ page, request }) => {
        const availableBooking = await findAvailableRoom(request);

        const suffix = randomUUID().slice(0, 8);

        const firstname = 'Automation';
        const lastname = `Test${suffix}`;
        const email = `booking-${suffix}@example.com`;
        const phone = '12345678901';

        await page.goto('/');

        // Заполняем даты поиска
        const dateInputs = page.locator('.dateWrapper input');

        await dateInputs.nth(0).fill(
            formatDate(availableBooking.checkin)
        );

        await dateInputs.nth(1).fill(
            formatDate(availableBooking.checkout)
        );

        await page.getByRole('button', { name: 'Check Availability' }).click();

        // Проверяем, что нужная комната появилась
        const roomCard = page.locator('.room-card').filter({
    has: page.locator(
        `a[href*="reservation/${availableBooking.room.roomid}?"]`
    ),
});

await expect(roomCard.getByRole('heading', {
    name: availableBooking.room.type,
    exact: true,
})).toBeVisible();

        await expect(roomCard).toBeVisible();

        const bookingLink = roomCard.getByRole('link', {
            name: 'Book now',
        });

        await expect(bookingLink).toHaveAttribute(
            'href',
            new RegExp(
                `reservation/${availableBooking.room.roomid}.*checkin=${availableBooking.checkin}.*checkout=${availableBooking.checkout}`
            )
        );

        await bookingLink.click();

        await expect(page).toHaveURL(
            new RegExp(`/reservation/${availableBooking.room.roomid}`)
        );

        // Открываем форму гостя
        await page.getByRole('button', { name: 'Reserve Now' }).click();

        await page.getByLabel('Firstname').fill(firstname);
        await page.getByLabel('Lastname').fill(lastname);
        await page.getByLabel('Email').fill(email);
        await page.getByLabel('Phone').fill(phone);

        // Отправляем бронирование
        await page.getByRole('button', { name: 'Reserve Now' }).click();

        await expect(
            page.getByRole('heading', { name: 'Booking Confirmed' })
        ).toBeVisible();

        await expect(
            page.getByText('Your booking has been confirmed for the following dates:')
        ).toBeVisible();

        await expect(
            page.getByText(
                `${availableBooking.checkin} - ${availableBooking.checkout}`
            )
        ).toBeVisible();
    });


    test('Бронирование с пустым именем отклоняется', async ({ page, request }) => {
        const availableBooking = await findAvailableRoom(request);

        await page.goto('/');

        const dateInputs = page.locator('.dateWrapper input');

        await dateInputs.nth(0).fill(formatDate(availableBooking.checkin));
        await dateInputs.nth(1).fill(formatDate(availableBooking.checkout));

        await page.getByRole('button', { name: 'Check Availability' }).click();

        const roomCard = page.locator('.room-card').filter({
    has: page.locator(
        `a[href*="reservation/${availableBooking.room.roomid}?"]`
    ),
});

await expect(roomCard.getByRole('heading', {
    name: availableBooking.room.type,
    exact: true,
})).toBeVisible();

        await expect(roomCard).toBeVisible();

        await roomCard.getByRole('link', { name: 'Book now' }).click();

        await expect(page).toHaveURL(
            new RegExp(`/reservation/${availableBooking.room.roomid}`)
        );

        // Открываем форму бронирования
        await page.getByRole('button', { name: 'Reserve Now' }).click();

        // Заполняем все поля, кроме Firstname
        await page.getByLabel('Lastname').fill('TestUser');
        await page.getByLabel('Email').fill(`negative-${randomUUID().slice(0, 8)}@example.com`);
        await page.getByLabel('Phone').fill('12345678901');

        // Пытаемся отправить форму
        await page.getByRole('button', { name: 'Reserve Now' }).click();

        // Проверяем ошибки валидации
        const errorMessage = page.locator('.alert.alert-danger[role="alert"]');

        await expect(errorMessage).toContainText('Firstname should not be blank');
        await expect(errorMessage).toContainText('size must be between 3 and 18');

        // Проверяем, что пользователь остался на странице бронирования
        await expect(
            page.getByRole('heading', { name: 'Book This Room' })
        ).toBeVisible();

        // Исправляем ошибку валидации.
await page.getByLabel('Firstname').fill('Automation');

await page.getByRole('button', {
    name: 'Reserve Now',
}).click();

// Проверяем успешное бронирование после исправления.
await expect(
    page.getByRole('heading', { name: 'Booking Confirmed' })
).toBeVisible();

await expect(
    page.getByText(
        `${availableBooking.checkin} - ${availableBooking.checkout}`
    )
).toBeVisible();


    });

});

function formatDate(date: string): string {
    const [year, month, day] = date.split('-');
    return `${day}/${month}/${year}`;
}
