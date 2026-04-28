# Habit Tracker PWA — Stage 3

## Live URL
https://justech-tech.github.io/habit-tracker/

## GitHub Repo
https://github.com/JUSTECH-tech/habit-tracker

---

## Setup Instructions

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium
```

---

## Run Instructions

```bash
# Development server
npm run dev
# Opens at http://localhost:3000

# Production build
npm run build
npm start
```

---

## Test Instructions

```bash
# Unit tests (with coverage)
npm run test:unit

# Integration / component tests
npm run test:integration

# End-to-end tests (requires dev server running)
npm run test:e2e

# All tests
npm test
```

Coverage report is generated at `coverage/index.html` after running `npm run test:unit`.

---

## Local Persistence Structure

All data is stored in `localStorage` using these exact keys:

| Key | Shape | Purpose |
|---|---|---|
| `habit-tracker-users` | `User[]` JSON array | All registered users |
| `habit-tracker-session` | `Session \| null` JSON | Current logged-in session |
| `habit-tracker-habits` | `Habit[]` JSON array | All habits for all users |

### User shape
```ts
{ id: string; email: string; password: string; createdAt: string; }
```

### Session shape
```ts
{ userId: string; email: string; }
```

### Habit shape
```ts
{ id: string; userId: string; name: string; description: string; frequency: 'daily'; createdAt: string; completions: string[]; }
```

`completions` stores unique `YYYY-MM-DD` strings. Each user only sees their own habits — filtered by `userId`.

---

## PWA Support

- `public/manifest.json` — defines app name, icons, start URL, display mode, theme colour
- `public/sw.js` — service worker that caches the app shell on first load using a **network-first, cache-fallback** strategy
- `src/components/shared/ServiceWorkerRegister.tsx` — registers the SW on the client side via `useEffect`
- Icons at `public/icons/icon-192.png` and `public/icons/icon-512.png`

After the first visit, the app shell renders offline without crashing.

---

## Trade-offs and Limitations

- **No real auth** — passwords are stored as plaintext in localStorage (acceptable for this stage per spec)
- **No remote backend** — all data is local and resets if localStorage is cleared
- **Single device** — no sync between devices
- **Daily frequency only** — spec requires only `'daily'` for this stage
- **UUID generation** — uses the `uuid` package for deterministic unique IDs

---

## Test File Map

| File | Describe Block | What It Verifies |
|---|---|---|
| `tests/unit/slug.test.ts` | `getHabitSlug` | Slug conversion: lowercase, hyphenation, trimming, special char removal |
| `tests/unit/validators.test.ts` | `validateHabitName` | Empty input rejection, 60-char limit, trimmed valid output |
| `tests/unit/streaks.test.ts` | `calculateCurrentStreak` | Streak counting: empty, today missing, consecutive days, duplicates, gaps |
| `tests/unit/habits.test.ts` | `toggleHabitCompletion` | Add/remove completions, no mutation, no duplicates |
| `tests/integration/auth-flow.test.tsx` | `auth flow` | Signup creates session, duplicate email error, login stores session, invalid credentials error |
| `tests/integration/habit-form.test.tsx` | `habit form` | Validation error, create habit, edit preserves fields, delete confirmation, streak toggle |
| `tests/e2e/app.spec.ts` | `Habit Tracker app` | Full user journeys: splash, redirects, auth, CRUD, streak, persistence, logout, offline |

---

## How Implementation Maps to Technical Requirements

| Requirement | Implementation |
|---|---|
| Route `/` splash + redirect | `src/app/page.tsx` — shows SplashScreen, redirects after 1000ms |
| Route `/login` | `src/app/login/page.tsx` + `LoginForm.tsx` |
| Route `/signup` | `src/app/signup/page.tsx` + `SignupForm.tsx` |
| Route `/dashboard` (protected) | `src/app/dashboard/page.tsx` — checks session, redirects if none |
| localStorage persistence | `src/lib/storage.ts` — all CRUD via exact required keys |
| Type contracts | `src/types/auth.ts`, `src/types/habit.ts` |
| `getHabitSlug` | `src/lib/slug.ts` |
| `validateHabitName` | `src/lib/validators.ts` |
| `calculateCurrentStreak` | `src/lib/streaks.ts` |
| `toggleHabitCompletion` | `src/lib/habits.ts` |
| All data-testid values | Implemented in every component exactly as specified |
| PWA manifest + SW | `public/manifest.json`, `public/sw.js` |
| 80% lib coverage | Enforced via `vitest.config.ts` coverage thresholds |
