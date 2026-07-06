import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { feature, severity, Severity } from 'allure-js-commons';

const authFile = path.join(__dirname, '..', '.auth', 'token.json');

function savedToken(): string {
  const raw = fs.readFileSync(authFile, 'utf-8');
  return JSON.parse(raw).access_token as string;
}

test.describe('Auth', () => {
  test('protected /auth/profile works with the saved token', async ({ request }) => {
    await feature('Authentication');
    await severity(Severity.CRITICAL);

    const res = await request.get('/auth/profile', {
      headers: { Authorization: `Bearer ${savedToken()}` },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ email: 'admin@orderzone.net', role: 'admin' });
  });

  test('protected /auth/profile without a token -> 401', async ({ request }) => {
    const res = await request.get('/auth/profile');
    expect(res.status()).toBe(401);
  });

  test('login with a wrong password -> 401', async ({ request }) => {
    const res = await request.post('/auth/login', {
      data: { email: 'admin@orderzone.net', password: 'wrong-password' },
    });
    expect(res.status()).toBe(401);
  });
});
