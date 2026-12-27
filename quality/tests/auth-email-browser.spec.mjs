import {test,expect} from './fixtures.mjs';
import {startHarness} from './cookie-harness.mjs';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';

test('AUTH-01 real browser: email registration notice, verify link, pending change and visible errors',async({page,context})=>{
  const env=createEnv();
  env.BASE_DOMAIN='onlyevent.localhost';env.EMAIL_DEV_MODE='1';env.COOKIE_SESSION_ONLY='1';
  const harness=await startHarness(env);env.PUBLIC_SITE_URL=harness.url;
  try{
    await page.goto(harness.url+'/admin/');
    await page.locator('[data-auth-page="register"]').click();
    await page.locator('[data-register-mode="email"]').click();
    await page.locator('#authEmailName').fill('邮箱验证主办方');
    await page.locator('#authEmailAddress').fill('verify-ui@example.com');
    await page.locator('#authEmailPassword').fill('qa-password-01');
    await page.locator('#authEmailPassword2').fill('qa-password-01');
    await page.locator('#authEmailRegisterForm button[type="submit"]').click();
    await expect(page.locator('#authRecoveryCodeResult')).toBeVisible();
    await expect(page.locator('#authRecoveryEmailNotice')).toContainText('账号已创建');
    await expect(page.locator('#authRecoveryEmailNotice')).toContainText('本地模拟模式');
    const verifyLink=await page.locator('#authRecoveryEmailNotice a').getAttribute('href');
    expect(verifyLink).toContain('/admin/?verify=');
    await page.locator('#authEnterAdmin').click();
    await expect(page.locator('#adminShell')).toBeVisible();
    await page.locator('[data-admin-page="settings"]').click();
    await expect(page.locator('#settingsEmailStatus')).toContainText('verify-ui@example.com（未验证）');
    await expect(page.locator('#settingsResendEmailBtn')).toBeVisible();
    let me=await page.evaluate(async()=> (await fetch('/api/me')).json());
    expect(me.user.emailVerified).toBe(false);

    await page.goto(verifyLink);
    await expect(page.locator('#authGlobalNotice')).toBeVisible();
    await expect(page.locator('#authGlobalNotice')).toContainText('邮箱已验证');
    await expect(page).not.toHaveURL(/verify=/);
    me=await page.evaluate(async()=> (await fetch('/api/me')).json());
    expect(me.user.emailVerified).toBe(true);
    await page.locator('[data-admin-page="settings"]').click();
    await expect(page.locator('#settingsEmailStatus')).toContainText('（已验证）');
    await expect(page.locator('#settingsResendEmailBtn')).toBeHidden();

    await page.locator('#settingsEmail').fill('pending-ui@example.com');
    await page.locator('#settingsEmailPassword').fill('qa-password-01');
    const responsePromise=page.waitForResponse(response=>response.url().endsWith('/api/account/email')&&response.request().method()==='POST');
    await page.locator('#recoveryEmailForm button[type="submit"]').click();
    const changed=await (await responsePromise).json();
    expect(changed.pendingEmail).toBe('pending-ui@example.com');
    expect(changed.devLink).toContain('/admin/?verify=');
    await expect(page.locator('#settingsEmailMessage')).toContainText('已保存待确认邮箱');
    await expect(page.locator('#settingsEmailStatus')).toContainText('新邮箱 pending-ui@example.com 待确认');
    await expect(page.locator('#settingsEmailStatus')).toContainText('当前邮箱：verify-ui@example.com（已验证）');
    me=await page.evaluate(async()=> (await fetch('/api/me')).json());
    expect(me.user.email).toBe('verify-ui@example.com');expect(me.user.pendingEmail).toBe('pending-ui@example.com');

    await page.goto(changed.devLink);
    await expect(page.locator('#authGlobalNotice')).toBeVisible();
    await expect(page.locator('#authGlobalNotice')).toContainText('新邮箱已验证并生效');
    me=await page.evaluate(async()=> (await fetch('/api/me')).json());
    expect(me.user.email).toBe('pending-ui@example.com');expect(me.user.emailVerified).toBe(true);expect(me.user.pendingEmail).toBe('');
    await page.locator('[data-admin-page="settings"]').click();
    await expect(page.locator('#settingsEmailStatus')).toContainText('当前邮箱：pending-ui@example.com（已验证）');

    await page.goto(harness.url+'/admin/?verify=not-a-real-token');
    await expect(page.locator('#authGlobalNotice')).toBeVisible();
    await expect(page.locator('#authGlobalNotice')).toContainText('验证链接无效或已过期');
    await expect(page.locator('#adminShell')).toBeVisible();
    expect((await context.cookies(harness.url)).some(cookie=>cookie.name==='__Host-onlyevent_session')).toBe(true);
  }finally{await harness.close()}
});
