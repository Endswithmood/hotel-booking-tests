
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { ContactApi } from '../../api/contact-api';

test.describe('Contact API', () => {

  test('Успешная отправка сообщения', async ({ request }) => {
    const api = new ContactApi(request);
    const suffix = randomUUID().slice(0, 8);

    const message = {
      name: 'Automation Test',
      email: `contact-${suffix}@example.com`,
      phone: '12345678901',
      subject: 'API testing',
      description: 'Test message from Playwright',
    };

    const response = await api.sendMessage(message);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toEqual({
      success: true,
    });
  });


  test('Отправка сообщения без имени отклоняется', async ({ request }) => {
    const api = new ContactApi(request);

    const response = await api.sendMessage({
      name: '',
      email: `contact-${randomUUID().slice(0, 8)}@example.com`,
      phone: '12345678901',
      subject: 'API testing',
      description: 'Test message from Playwright',
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body).toContain('Name may not be blank');
  });


});
