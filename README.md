# Lab 07 — API Testing: NestJS · Playwright · Allure

A NestJS REST API (**products** CRUD + **auth**) tested end-to-end with **Playwright's API client**
(no browser) and reported with **Allure**.

## Stack

- **NestJS 11** — the system under test (`src/`)
- **Playwright** — API test runner using the `request` fixture (`tests/`)
- **Allure** — reporting layer (`allure-playwright` + `allure-commandline`)

## The API under test

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/products` | list |
| GET | `/products/:id` | one (404 if missing) |
| POST | `/products` | create (201); body validated → 400 on bad input |
| PATCH | `/products/:id` | update |
| DELETE | `/products/:id` | remove |
| POST | `/auth/login` | `{email,password}` → `{access_token}` (401 if wrong) |
| GET | `/auth/profile` | **protected** — requires `Authorization: Bearer <token>` (401 without) |

A global `ValidationPipe` (`whitelist` + `forbidNonWhitelisted`) rejects invalid/unknown fields
with `400`.

## Run it

```bash
npm install

# run the whole suite (Playwright boots NestJS via webServer)
npm run test:api

# NOTE: if port 3000 is taken locally, pick another:
PORT=3100 npm run test:api

# build + open the Allure report
npm run report          # generate + open
# or: npm run report:serve
```

## Test coverage (lab exercises)

| # | Requirement | Where |
| --- | --- | --- |
| 1 | NestJS app + products resource on :3000 | `src/products/*`, `src/main.ts` |
| 2 | Playwright + allure-playwright + baseURL + webServer | `playwright.config.ts` |
| 3 | Full CRUD: create → read → update → delete → verify 404 | `tests/products.crud.spec.ts` |
| 4 | Negative tests: invalid body → 400, missing id → 404 | `tests/products.crud.spec.ts` |
| 5 | Auth: login **setup project** saves a token, reused on a protected route | `tests/auth.setup.ts`, `tests/auth.spec.ts` |
| 6 | Enriched test: `test.step`, severity, response attachment | `tests/products.crud.spec.ts` (allure-js-commons) |
| 7 | Allure report generated + screenshots | `screenshots/` |
| 8 | Bonus: GitHub Actions uploads the report | `.github/workflows/api-tests.yml` |

## Report screenshots

- `screenshots/01-overview.png` — 9/9 passed, environment info, feature grouping
- `screenshots/02-behaviors.png` — all tests grouped by Epic/Feature
- `screenshots/03-test-steps.png` — the CRUD test's steps + attachment, severity `critical`

## Notes

- Auth uses a hardcoded admin (`admin@orderzone.net` / `secret`) issuing a JWT via `@nestjs/jwt`.
- Tests are independent: each creates and removes its own data.
- The `setup` Playwright project runs first and writes `.auth/token.json`, reused by `auth.spec.ts`.
