import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const authFile = path.join(__dirname, '..', '.auth', 'token.json');

setup('authenticate and save token', async ({ request }) => {
  const res = await request.post('/auth/login', {
    data: { email: 'admin@orderzone.net', password: 'secret' },
  });
  expect(res.ok()).toBeTruthy();

  const body = await res.json();
  expect(body.access_token).toBeTruthy();

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(authFile, JSON.stringify({ access_token: body.access_token }));
});
