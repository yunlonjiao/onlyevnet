/* Organizer accounts: auth screens, session checks and post-login sync. */
export function createAuth({
  readSession,
  login,
  register,
  registerEmail,
  requestEmailReset,
  resetEmailPassword,
  verifyEmail,
  recover,
  logout,
  fetchAccount,
  restoreCloudProjects,
  syncCloudTrash
}) {
  const $ = selector => document.querySelector(selector);
  let lastCloudRefresh = 0;

  function setMessage(id, text, type = '') {
    const element = $('#' + id);
    if (!element) return;
    element.textContent = text || '';
    element.className = 'auth-message' + (type ? ' ' + type : '');
  }

  function normalizeName(value) {
    return String(value || '').trim().replace(/\s+/g, ' ');
  }

  function networkMessage(err) {
    return err?.status ? err.message : '无法连接账号服务，请检查网络后重试。';
  }

  function showAdmin(session) {
    $('#authShell').hidden = true;
    $('#adminShell').hidden = false;
    $('#authAccountActions').hidden = false;
    $('#authCurrentUser').textContent = session?.username || '主办方';
    const feedbackButton = $('#feedbackInboxBtn');
    if (feedbackButton) feedbackButton.hidden = String(session?.username || '').toLowerCase() !== 'admin';
    document.body.classList.add('auth-signed-in');
  }

  function showGate() {
    $('#authShell').hidden = false;
    $('#adminShell').hidden = true;
    $('#authAccountActions').hidden = true;
    document.body.classList.remove('auth-signed-in');
  }

  function showPage(page) {
    document.querySelectorAll('[data-auth-page]').forEach(button => button.classList.toggle('active', button.dataset.authPage === page));
    document.querySelectorAll('[data-auth-panel]').forEach(panel => {
      const active = panel.dataset.authPanel === page;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    $('#authRecoveryCodeResult').hidden = true;
    if (page !== 'recovery') {
      $('#authEmailResetForm').hidden = true;
      $('#authEmailRecoveryForm').hidden = false;
      $('#authDemoMail').hidden = true;
    }
    ['authLoginMessage', 'authQuickMessage', 'authEmailMessage', 'authRecoveryMessage', 'authRecoveryEmailMessage', 'authEmailResetMessage']
      .forEach(id => setMessage(id, ''));
  }

  function setRegisterMode(mode) {
    document.querySelectorAll('[data-register-mode]').forEach(button => button.classList.toggle('active', button.dataset.registerMode === mode));
    document.querySelectorAll('[data-register-panel]').forEach(panel => { panel.hidden = panel.dataset.registerPanel !== mode; });
  }

  function setRecoveryMode(mode) {
    document.querySelectorAll('[data-recovery-mode]').forEach(button => button.classList.toggle('active', button.dataset.recoveryMode === mode));
    document.querySelectorAll('[data-recovery-panel]').forEach(panel => { panel.hidden = panel.dataset.recoveryPanel !== mode; });
    $('#authEmailResetForm').hidden = true;
  }

  let resetToken = '';

  function showDemoMail(link, label) {
    const box = $('#authDemoMail');
    if (!box) return;
    box.hidden = false;
    const button = $('#authOpenDemoReset');
    if (button) {
      button.textContent = label + '链接 →';
      button.onclick = () => window.open(link, '_blank', 'noopener');
    }
  }

  function showEmailReset(token) {
    resetToken = String(token || '');
    showPage('recovery');
    setRecoveryMode('email');
    $('#authEmailRecoveryForm').hidden = true;
    $('#authEmailResetForm').hidden = false;
    $('#authResetEmailLabel').textContent = '邮箱账号';
  }

  async function afterLogin(session) {
    showAdmin(session);
    restoreCloudProjects();
    syncCloudTrash();
  }

  function bind() {
    document.querySelectorAll('[data-auth-page]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.authPage)));
    document.querySelectorAll('[data-register-mode]').forEach(button => button.addEventListener('click', () => setRegisterMode(button.dataset.registerMode)));
    document.querySelectorAll('[data-recovery-mode]').forEach(button => button.addEventListener('click', () => setRecoveryMode(button.dataset.recoveryMode)));
    $('#authForgotBtn')?.addEventListener('click', () => { showPage('recovery'); setRecoveryMode('code'); });
    $('#authRecoveryBack')?.addEventListener('click', () => showPage('login'));

    $('#authLoginForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authLoginMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const session = await login({username: normalizeName($('#authLoginAccount').value), password: $('#authLoginPassword').value});
        afterLogin(session);
      } catch (err) {
        setMessage('authLoginMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    $('#authQuickRegisterForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authQuickMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const password = $('#authQuickPassword').value;
        const confirm = $('#authQuickPassword2').value;
        if (password !== confirm) throw Object.assign(new Error('两次输入的密码不一致。'), {status: 400});
        const {recoveryCode} = await register({username: normalizeName($('#authQuickName').value), password});
        $('#authRecoveryCodeValue').textContent = recoveryCode;
        document.querySelectorAll('[data-auth-panel]').forEach(panel => { panel.hidden = true; });
        $('#authRecoveryCodeResult').hidden = false;
      } catch (err) {
        setMessage('authQuickMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    $('#authEmailRegisterForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authEmailMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const password = $('#authEmailPassword').value;
        const confirm = $('#authEmailPassword2').value;
        if (password.length < 6) throw Object.assign(new Error('密码至少 6 位。'), {status: 400});
        if (password !== confirm) throw Object.assign(new Error('两次输入的密码不一致。'), {status: 400});
        const result = await registerEmail({username: normalizeName($('#authEmailName').value), email: $('#authEmailAddress').value.trim(), password});
        if (result.devLink) {
          setMessage('authEmailMessage', '开发模式：验证链接已生成。', 'ok');
          showDemoMail(result.devLink, '验证邮箱');
        } else if (result.emailSent) {
          setMessage('authEmailMessage', '注册成功，验证邮件已发送；不验证也可使用。', 'ok');
        } else {
          setMessage('authEmailMessage', '注册成功，但验证邮件未发送；请现在保存找回码。', 'error');
        }
        if (result.recoveryCode) {
          $('#authRecoveryCodeValue').textContent = result.recoveryCode;
          document.querySelectorAll('[data-auth-panel]').forEach(panel => { panel.hidden = true; });
          $('#authRecoveryCodeResult').hidden = false;
        } else {
          afterLogin(result.session);
        }
      } catch (err) {
        setMessage('authEmailMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    $('#authCopyRecoveryCode')?.addEventListener('click', async () => {
      const code = $('#authRecoveryCodeValue').textContent;
      try {
        await navigator.clipboard.writeText(code);
        $('#authCopyRecoveryCode').textContent = '已复制';
      } catch {
        prompt('复制找回码', code);
      }
    });

    $('#authEnterAdmin')?.addEventListener('click', () => {
      const session = readSession();
      if (!session) return;
      showAdmin(session);
      restoreCloudProjects();
    });

    $('#authCodeRecoveryForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authRecoveryMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const password = $('#authRecoveryPassword').value;
        const confirm = $('#authRecoveryPassword2').value;
        if (password.length < 6) throw Object.assign(new Error('新密码至少需要 6 个字符。'), {status: 400});
        if (password !== confirm) throw Object.assign(new Error('两次输入的新密码不一致。'), {status: 400});
        await recover({username: normalizeName($('#authRecoveryName').value), recoveryCode: $('#authRecoveryCode').value.trim(), newPassword: password});
        setMessage('authRecoveryMessage', '密码已重设，请使用新密码登录。', 'ok');
        setTimeout(() => showPage('login'), 900);
      } catch (err) {
        setMessage('authRecoveryMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    $('#authEmailRecoveryForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authRecoveryEmailMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const result = await requestEmailReset({email: $('#authRecoveryEmail').value.trim()});
        setMessage('authRecoveryEmailMessage', '如果该邮箱已注册并通过验证，重置邮件会发送。', 'ok');
        if (result.devLink) showDemoMail(result.devLink, '重置密码');
      } catch (err) {
        setMessage('authRecoveryEmailMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    $('#authEmailResetForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      setMessage('authEmailResetMessage', '');
      const button = event.submitter;
      button.disabled = true;
      try {
        const password = $('#authEmailResetPassword').value;
        const confirm = $('#authEmailResetPassword2').value;
        if (password.length < 6) throw Object.assign(new Error('新密码至少 6 位。'), {status: 400});
        if (password !== confirm) throw Object.assign(new Error('两次输入的新密码不一致。'), {status: 400});
        await resetEmailPassword({token: resetToken, newPassword: password});
        setMessage('authEmailResetMessage', '密码已重设，请使用新密码登录。', 'ok');
        history.replaceState({}, '', location.pathname);
        setTimeout(() => showPage('login'), 900);
      } catch (err) {
        setMessage('authEmailResetMessage', networkMessage(err), 'error');
      } finally {
        button.disabled = false;
      }
    });

    const params = new URLSearchParams(location.search);
    const reset = params.get('reset');
    const verify = params.get('verify');
    if (reset) showEmailReset(reset);
    if (verify) {
      verifyEmail({token: verify}).then(() => {
        showPage('login');
        setMessage('authLoginMessage', '邮箱已验证，请登录。', 'ok');
      }).catch(err => setMessage('authLoginMessage', networkMessage(err), 'error'));
      history.replaceState({}, '', location.pathname);
    }

    $('#authLogoutBtn')?.addEventListener('click', async () => {
      await logout().catch(() => {});
      showGate();
      showPage('login');
      $('#authLoginPassword').value = '';
    });
  }

  function refreshCloud() {
    if (!readSession()) return;
    const now = Date.now();
    if (now - lastCloudRefresh < 3000) return;
    lastCloudRefresh = now;
    restoreCloudProjects();
    syncCloudTrash();
  }

  function syncView() {
    const session = readSession();
    if (session) showAdmin(session);
    else {
      showGate();
      showPage('login');
    }
  }

  async function verifySession() {
    if (!readSession()) return;
    try {
      await fetchAccount();
    } catch (err) {
      if (err?.status === 401) {
        syncView();
        return;
      }
    }
    restoreCloudProjects();
  }

  function boot() {
    bind();
    syncView();
    verifySession();
    window.addEventListener('pageshow', () => { syncView(); refreshCloud(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        syncView();
        refreshCloud();
      }
    });
  }

  return {boot, setMessage, networkMessage, showAdmin, showGate, showPage};
}
