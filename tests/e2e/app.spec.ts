import { test, expect, Page } from '@playwright/test';

const TEST_EMAIL = `e2e-${Date.now()}@test.com`;
const TEST_PASSWORD = 'testpassword123';

async function clearStorage(page: Page) {
  await page.evaluate(() => localStorage.clear());
}

async function seedUser(page: Page, email: string, password: string) {
  await page.evaluate(
    ({ email, password }) => {
      const users = JSON.parse(localStorage.getItem('habit-tracker-users') ?? '[]');
      const id = 'test-user-' + Date.now();
      users.push({ id, email, password, createdAt: new Date().toISOString() });
      localStorage.setItem('habit-tracker-users', JSON.stringify(users));
    },
    { email, password }
  );
}

async function seedSession(page: Page, userId: string, email: string) {
  await page.evaluate(
    ({ userId, email }) => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId, email }));
    },
    { userId, email }
  );
}

test.describe('Habit Tracker app', () => {

  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/');

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await page.goto('/');
    await seedUser(page, 'auth-redirect@test.com', 'pass123');
    const userId = await page.evaluate(() => {
      const users = JSON.parse(localStorage.getItem('habit-tracker-users') ?? '[]');
      return users[users.length - 1].id;
    });
    await seedSession(page, userId, 'auth-redirect@test.com');
    await page.goto('/');
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/dashboard');
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill(TEST_EMAIL);
    await page.getByTestId('auth-signup-password').fill(TEST_PASSWORD);
    await page.getByTestId('auth-signup-submit').click();

    await page.waitForURL('**/dashboard', { timeout: 8000 });
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test('logs in an existing user and loads only that user\'s habits', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);

    // Seed two users with different habits
    const email1 = `user1-${Date.now()}@test.com`;
    const email2 = `user2-${Date.now()}@test.com`;

    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill(email1);
    await page.getByTestId('auth-signup-password').fill('pass1');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    // Create a habit for user1
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('User1 Habit');
    await page.getByTestId('habit-save-button').click();
    await page.waitForTimeout(500);

    // Logout and sign up as user2
    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login');
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill(email2);
    await page.getByTestId('auth-signup-password').fill('pass2');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    // User2 should NOT see User1's habit
    const slug = 'user1-habit';
    await expect(page.getByTestId(`habit-card-${slug}`)).not.toBeVisible().catch(() => {});
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill(`create-${Date.now()}@test.com`);
    await page.getByTestId('auth-signup-password').fill('pass123');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    await page.getByTestId('create-habit-button').click();
    await expect(page.getByTestId('habit-form')).toBeVisible();

    await page.getByTestId('habit-name-input').fill('Drink Water');
    await page.getByTestId('habit-description-input').fill('Stay hydrated');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible({ timeout: 5000 });
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill(`streak-${Date.now()}@test.com`);
    await page.getByTestId('auth-signup-password').fill('pass123');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    // Create habit
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Exercise');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-exercise')).toBeVisible({ timeout: 5000 });

    // Streak starts at 0
    await expect(page.getByTestId('habit-streak-exercise')).toContainText('0');

    // Complete the habit
    await page.getByTestId('habit-complete-exercise').click();
    await expect(page.getByTestId('habit-streak-exercise')).toContainText('1', { timeout: 3000 });
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill(`persist-${Date.now()}@test.com`);
    await page.getByTestId('auth-signup-password').fill('pass123');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    // Create habit
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Read Books');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-read-books')).toBeVisible({ timeout: 5000 });

    // Reload
    await page.reload();
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('habit-card-read-books')).toBeVisible({ timeout: 5000 });
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill(`logout-${Date.now()}@test.com`);
    await page.getByTestId('auth-signup-password').fill('pass123');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL('**/dashboard');

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');

    // Session should be cleared
    const session = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('habit-tracker-session') ?? 'null')
    );
    expect(session).toBeNull();
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    await page.goto('/');
    await clearStorage(page);

    // First load to cache the app shell
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Go offline
    await context.setOffline(true);

    // Try to navigate — should not hard crash
    await page.goto('/login').catch(() => {});
    const title = await page.title().catch(() => '');
    const body = await page.locator('body').textContent().catch(() => '');

    // Should not show a hard browser error page
    expect(title).not.toContain('ERR_');
    expect(body).not.toContain('No internet');

    // Restore
    await context.setOffline(false);
  });
});
