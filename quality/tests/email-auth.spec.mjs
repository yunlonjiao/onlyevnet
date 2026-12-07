import {test, expect} from './fixtures.mjs';

test('email registration sends the organizer into the admin', async ({page}) => {
  await page.route('**/api/account/register-email', async (route) => {
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ok: true, token: 'email-test-token', user: {id: 'u-email', username: '邮箱主办方'}, recoveryCode: 'ABCD-EFGH', emailSent: true}),
    });
  });
  await page.goto('/admin/');
  await page.locator('[data-auth-page="register"]').click();
  await page.locator('[data-register-mode="email"]').click();
  await page.locator('#authEmailName').fill('邮箱主办方');
  await page.locator('#authEmailAddress').fill('organizer@example.com');
  await page.locator('#authEmailPassword').fill('test-password-01');
  await page.locator('#authEmailPassword2').fill('test-password-01');
  await page.locator('#authEmailRegisterForm button[type="submit"]').click();
  await expect(page.locator('#authRecoveryCodeResult')).toBeVisible({timeout: 10000});
  await expect(page.locator('#authRecoveryCodeValue')).toHaveText('ABCD-EFGH');
  await page.locator('#authEnterAdmin').click();
  await expect(page.locator('#adminShell')).toBeVisible({timeout: 10000});
  await expect(page.locator('#authCurrentUser')).toHaveText('邮箱主办方');
});

test('email recovery exposes the reset request flow', async ({page}) => {
  await page.route('**/api/account/request-reset', async (route) => {
    await route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({ok: true, emailSent: true})});
  });
  await page.goto('/admin/');
  await page.locator('#authForgotBtn').click();
  await page.locator('[data-recovery-mode="email"]').click();
  await page.locator('#authRecoveryEmail').fill('organizer@example.com');
  await page.locator('#authEmailRecoveryForm button[type="submit"]').click();
  await expect(page.locator('#authRecoveryEmailMessage')).toContainText('如果该邮箱已注册');
});
