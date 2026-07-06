import { test, expect } from '@playwright/test';
import { epic, feature, severity, Severity, step, attachment } from 'allure-js-commons';

test.describe('Products CRUD', () => {
  test('full lifecycle: create -> read -> update -> delete -> 404', async ({ request }) => {
    await epic('Catalog');
    await feature('Products');
    await severity(Severity.CRITICAL);

    const created = await step('POST /products creates a product (201)', async () => {
      const res = await request.post('/products', { data: { name: 'Keyboard', price: 49.9 } });
      await attachment('create response', await res.text(), 'application/json');
      expect(res.status()).toBe(201);
      return res.json();
    });
    expect(created).toMatchObject({ name: 'Keyboard', price: 49.9 });
    expect(created.id).toBeDefined();

    await step(`GET /products/${created.id} reads it back (200)`, async () => {
      const res = await request.get(`/products/${created.id}`);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('json');
      expect(await res.json()).toMatchObject({ id: created.id, name: 'Keyboard' });
    });

    await step(`PATCH /products/${created.id} updates the price (200)`, async () => {
      const res = await request.patch(`/products/${created.id}`, { data: { price: 39.5 } });
      expect(res.status()).toBe(200);
      expect((await res.json()).price).toBe(39.5);
    });

    await step(`DELETE /products/${created.id} removes it (200)`, async () => {
      const res = await request.delete(`/products/${created.id}`);
      expect(res.status()).toBe(200);
    });

    await step(`GET /products/${created.id} is now gone (404)`, async () => {
      const res = await request.get(`/products/${created.id}`);
      expect(res.status()).toBe(404);
    });
  });

  test('GET /products returns an array', async ({ request }) => {
    const res = await request.get('/products');
    expect(res.ok()).toBeTruthy();
    expect(Array.isArray(await res.json())).toBe(true);
  });
});

test.describe('Products - unhappy paths', () => {
  test('POST with invalid body -> 400', async ({ request }) => {
    const res = await request.post('/products', { data: { name: '' } });
    expect(res.status()).toBe(400);
  });

  test('POST with an unknown field -> 400 (whitelist rejects it)', async ({ request }) => {
    const res = await request.post('/products', {
      data: { name: 'Widget', price: 5, injected: true },
    });
    expect(res.status()).toBe(400);
  });

  test('GET a missing id -> 404', async ({ request }) => {
    const res = await request.get('/products/999999');
    expect(res.status()).toBe(404);
  });
});
