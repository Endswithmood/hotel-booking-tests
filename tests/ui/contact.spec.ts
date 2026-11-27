
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('Успешная отправка контактной формы', async ({ page }) => {
    const suffix = randomUUID().slice(0, 8);

    const name = `Automation ${suffix}`;
    const email = `contact-${suffix}@example.com`;
    const phone = '12345678901';
    const subject = `Playwright test ${suffix}`;
    const message = 'Test message from automated UI testing';

    await page.goto('/');

    // Заполняем контактную форму
    await page.getByTestId('ContactName').fill(name);
    await page.getByTestId('ContactEmail').fill(email);
    await page.getByTestId('ContactPhone').fill(phone);
    await page.getByTestId('ContactSubject').fill(subject);
    await page.getByTestId('ContactDescription').fill(message);

    // Отправляем сообщение
    await page.getByRole('button', { name: 'Submit' }).click();

    // Проверяем подтверждение отправки
    await expect(
        page.getByRole('heading', {
            name: `Thanks for getting in touch ${name}!`,
        })
    ).toBeVisible();

    await expect(
        page.getByText("We'll get back to you about")
    ).toBeVisible();

    await expect(
        page.getByText(subject, { exact: true })
    ).toBeVisible();

    await expect(
        page.getByText('as soon as possible.')
    ).toBeVisible();
});
