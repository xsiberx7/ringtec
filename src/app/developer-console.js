import * as ChatService from './chat-service.js';

let boundRoot = null;
let activeClient = null;
let activeSession = null;
let activeRole = null;

export function renderDeveloperConsole() {
  if (typeof document !== 'undefined') {
    queueMicrotask(() => {
      const root = document.querySelector('#developer-console');
      if (root && root !== boundRoot) {
        boundRoot = root;
        void bindConsole(root);
      }
    });
  }
  return `
    <section class="page-heading compact">
      <p class="eyebrow">SYSTEM OWNER · DEVELOPER ACCESS</p>
      <h1>Geliştirici <span>Yönetim Paneli</span></h1>
      <p class="lead">Sistem erişimi, kullanıcı rolleri, güvenlik bildirimleri ve denetim işlemleri. Tüm ayrıcalıklı işlemler veritabanında yeniden yetkilendirilir.</p>
    </section>
    <section class="panel developer-security-notice">
      <strong>Güvenlik sınırı</strong>
      <p>Bu ekran tek başına yetki vermez. Geliştirici rolü bulunmayan hesaplar veritabanı tarafından reddedilir. İlk sistem sahibi, kurulum yönergesindeki güvenli ilk-yönetici adımıyla tanımlanır.</p>
    </section>
    <p id="developer-status" class="result-panel" role="status" aria-live="polite">Geliştirici erişimi kontrol ediliyor…</p>
    <section id="developer-login" class="panel" hidden>
      <h2>Geliştirici hesabıyla giriş</h2>
      <form id="developer-login-form" class="knowledge-form">
        <label class="field-label">E-posta
          <input class="control" type="email" name="email" maxlength="254" autocomplete="username" required>
        </label>
        <label class="field-label">Şifre
          <input class="control" type="password" name="password" minlength="12" maxlength="128" autocomplete="current-password" required>
        </label>
        <button class="primary-button" type="submit">Güvenli giriş</button>
      </form>
      <p class="field-help">Bu panelde herkese açık kayıt formu yoktur. Önce normal hesap oluşturulmalı ve sistem sahibi tarafından yetki atanmalıdır.</p>
    </section>
    <section id="developer-workspace" class="developer-workspace" hidden>
      <div class="panel developer-account-bar">
        <div><strong id="developer-account-label">Geliştirici hesabı</strong><p id="developer-role-label" class="field-help"></p></div>
        <button id="developer-refresh" class="secondary-button" type="button">Yenile</button>
        <button id="developer-signout" class="secondary-button" type="button">Çıkış</button>
      </div>
      <section class="developer-stats" aria-label="Sistem özeti">
        <article class="panel"><span>Kayıtlı hesap</span><strong id="developer-total-users">—</strong></article>
        <article class="panel"><span>Etkin hesap</span><strong id="developer-active-users">—</strong></article>
        <article class="panel"><span>Etkin yönetici</span><strong id="developer-admin-count">—</strong></article>
        <article class="panel"><span>Bekleyen bildirim</span><strong id="developer-pending-reports">—</strong></article>
      </section>
      <section class="panel">
        <div class="developer-section-heading"><div><h2>Kullanıcı yönetimi</h2><p>Hesapları inceleyin; gerekli durumda erişimi askıya alın veya yeniden etkinleştirin.</p></div><button id="developer-load-users" class="secondary-button" type="button">Hesapları yükle</button></div>
        <div id="developer-users" class="developer-list" aria-live="polite">Kullanıcı listesi henüz yüklenmedi.</div>
      </section>
      <section class="panel">
        <h2>Yönetici rolü ve yetkileri</h2>
        <p>Yalnızca OWNER rolü yeni geliştirici/yönetici atayabilir. OWNER yetkisi bu formdan verilemez veya kaldırılamaz.</p>
        <form id="developer-role-form" class="knowledge-form">
          <label class="field-label">Hedef kullanıcı UUID
            <input class="control" name="userId" minlength="36" maxlength="36" required placeholder="Supabase auth user UUID">
          </label>
          <label class="field-label">Rol
            <select class="control" name="role"><option value="DEVELOPER">DEVELOPER</option><option value="ADMIN">ADMIN</option></select>
          </label>
          <label class="field-label">İzinler (virgülle ayırın)
            <input class="control" name="permissions" maxlength="180" value="system.read,users.read,users.manage,moderation.read">
          </label>
          <button class="primary-button" type="submit">Yetki ata / güncelle</button>
        </form>
      </section>
      <section class="panel">
        <div class="developer-section-heading"><div><h2>Denetim kayıtları</h2><p>Yetki ve hesap işlemlerinin son kayıtları.</p></div><button id="developer-load-audit" class="secondary-button" type="button">Kayıtları yükle</button></div>
        <div id="developer-audit" class="developer-list" aria-live="polite">Denetim kayıtları henüz yüklenmedi.</div>
      </section>
      <section class="panel">
        <div class="developer-section-heading"><div><h2>Güvenlik bildirimleri</h2><p>Mesaj içerikleri bu listede gösterilmez; yalnızca bildirim metaverisi görünür.</p></div><button id="developer-load-reports" class="secondary-button" type="button">Bildirimleri yükle</button></div>
        <div id="developer-reports" class="developer-list" aria-live="polite">Bildirim listesi henüz yüklenmedi.</div>
      </section>
      <section class="notice"><strong>Teknik içerik ve fabrika kapsamı</strong><p>Teknik bilgi taslakları ve akademi ilerlemesi mevcut cihaz/uygulama kapsamındadır. Bu panel gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtları oluşturmaz.</p></section>
    </section>
  `;
}

function setStatus(root, message, isError = false) {
  const status = root.querySelector('#developer-status');
  if (!status) return;
  status.textContent = message;
  status.classList.toggle('developer-error', isError);
}

function showWorkspace(root, enabled) {
  root.querySelector('#developer-login').hidden = enabled;
  root.querySelector('#developer-workspace').hidden = !enabled;
}

function makeButton(label, action, className = 'secondary-button') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}

async function loadDashboard(root) {
  if (!activeClient || !activeSession) return;
  const { data, error } = await activeClient.rpc('developer_console_overview');
  if (error) throw error;
  root.querySelector('#developer-total-users').textContent = String(data.total_users ?? 0);
  root.querySelector('#developer-active-users').textContent = String(data.active_users ?? 0);
  root.querySelector('#developer-admin-count').textContent = String(data.admin_count ?? 0);
  root.querySelector('#developer-pending-reports').textContent = String(data.pending_reports ?? 0);
  const access = await activeClient.rpc('developer_current_access');
  if (access.error) throw access.error;
  activeRole = access.data.role;
  root.querySelector('#developer-role-label').textContent =
    activeRole + ' · ' + (access.data.permissions || []).join(', ');
  root.querySelector('#developer-role-form').hidden = activeRole !== 'OWNER';
  await Promise.all([loadUsers(root), loadReports(root), loadAudit(root)]);
}

async function loadUsers(root) {
  const { data, error } = await activeClient.rpc('developer_list_users', { p_limit: 50, p_offset: 0 });
  if (error) throw error;
  const target = root.querySelector('#developer-users');
  target.replaceChildren();
  if (!data.length) { target.textContent = 'Kullanıcı bulunamadı.'; return; }
  for (const user of data) {
    const row = document.createElement('article');
    row.className = 'developer-list-row';
    const details = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = user.email || user.user_id;
    const meta = document.createElement('p');
    meta.textContent = user.user_id + ' · ' + (user.admin_role || 'Kullanıcı') +
      ' · ' + (user.banned_until && new Date(user.banned_until) > new Date() ? 'Askıda' : 'Etkin');
    details.append(title, meta);
    row.append(details);
    if (user.admin_role && activeRole === 'OWNER' && user.admin_role !== 'OWNER') {
      row.append(makeButton('Yönetici erişimini kaldır', async () => {
        if (!window.confirm('Bu hesabın geliştirici/yönetici erişimi kaldırılsın mı?')) return;
        try {
          const result = await activeClient.rpc('developer_remove_admin', { p_user_id: user.user_id });
          if (result.error) throw result.error;
          setStatus(root, 'Yönetici erişimi kaldırıldı.');
          await loadDashboard(root);
        } catch (error) { setStatus(root, error.message || 'Yönetici erişimi kaldırılamadı.', true); }
      }));
    }
    if (!user.admin_role && user.user_id !== activeSession.user.id) {
      const suspended = Boolean(user.banned_until && new Date(user.banned_until) > new Date());
      row.append(makeButton(suspended ? 'Yeniden etkinleştir' : 'Askıya al', async () => {
        if (!window.confirm((suspended ? 'Hesap yeniden etkinleştirilsin mi?' : 'Hesap askıya alınsın mı?'))) return;
        try {
          const result = await activeClient.rpc('developer_set_user_ban', {
            p_user_id: user.user_id, p_banned: !suspended
          });
          if (result.error) throw result.error;
          setStatus(root, 'Kullanıcı hesabı güncellendi.');
          await loadUsers(root);
          await loadDashboardCounts(root);
        } catch (error) { setStatus(root, error.message || 'Kullanıcı güncellenemedi.', true); }
      }));
    }
    target.append(row);
  }
}

async function loadDashboardCounts(root) {
  const { data, error } = await activeClient.rpc('developer_console_overview');
  if (error) throw error;
  root.querySelector('#developer-total-users').textContent = String(data.total_users ?? 0);
  root.querySelector('#developer-active-users').textContent = String(data.active_users ?? 0);
  root.querySelector('#developer-admin-count').textContent = String(data.admin_count ?? 0);
  root.querySelector('#developer-pending-reports').textContent = String(data.pending_reports ?? 0);
}

async function loadReports(root) {
  const target = root.querySelector('#developer-reports');
  const { data, error } = await activeClient.rpc('developer_list_reports', { p_limit: 50 });
  if (error) {
    if (error.code === '42501') { target.textContent = 'Bu hesapta bildirim görüntüleme izni bulunmuyor.'; return; }
    throw error;
  }
  target.replaceChildren();
  if (!data.length) { target.textContent = 'Bekleyen bildirim yok.'; return; }
  for (const report of data) {
    const row = document.createElement('article');
    row.className = 'developer-list-row';
    const details = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = report.reason;
    const meta = document.createElement('p');
    meta.textContent = report.report_id + ' · ' + report.status + ' · ' +
      new Date(report.created_at).toLocaleString('tr-TR');
    details.append(title, meta);
    row.append(details);
    if (report.status === 'pending') {
      row.append(makeButton('İncelendi', async () => {
        try {
          const result = await activeClient.rpc('developer_update_report', {
            p_report_id: report.report_id, p_status: 'reviewed'
          });
          if (result.error) throw result.error;
          setStatus(root, 'Bildirim inceleme durumu güncellendi.');
          await loadReports(root);
          await loadDashboardCounts(root);
        } catch (error) { setStatus(root, error.message || 'Bildirim güncellenemedi.', true); }
      }));
      row.append(makeButton('Çözüldü', async () => {
        try {
          const result = await activeClient.rpc('developer_update_report', {
            p_report_id: report.report_id, p_status: 'resolved'
          });
          if (result.error) throw result.error;
          setStatus(root, 'Bildirim çözüldü olarak işaretlendi.');
          await loadReports(root);
          await loadDashboardCounts(root);
        } catch (error) { setStatus(root, error.message || 'Bildirim güncellenemedi.', true); }
      }));
    }
    target.append(row);
  }
}

async function loadAudit(root) {
  const target = root.querySelector('#developer-audit');
  const { data, error } = await activeClient.rpc('developer_list_audit_log', { p_limit: 50 });
  if (error) throw error;
  target.replaceChildren();
  if (!data.length) { target.textContent = 'Henüz denetim kaydı yok.'; return; }
  for (const item of data) {
    const row = document.createElement('article');
    row.className = 'developer-list-row';
    const details = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = item.action;
    const meta = document.createElement('p');
    meta.textContent = (item.actor_email || 'Sistem') + ' · ' +
      (item.target_email || 'Hedef yok') + ' · ' +
      new Date(item.created_at).toLocaleString('tr-TR');
    details.append(title, meta);
    row.append(details);
    target.append(row);
  }
}

async function initializeAccess(root) {
  try {
    const result = await ChatService.getSession();
    activeClient = result.client;
    activeSession = result.session;
    if (!activeSession) {
      showWorkspace(root, false);
      setStatus(root, 'Geliştirici paneli için yetkili hesabınızla giriş yapın.');
      return;
    }
    const { error } = await activeClient.rpc('developer_console_overview');
    if (error) {
      showWorkspace(root, false);
      root.querySelector('#developer-login').hidden = true;
      setStatus(root, 'Bu hesapta geliştirici paneli yetkisi bulunmuyor. Erişim veritabanı tarafından reddedildi.', true);
      return;
    }
    showWorkspace(root, true);
    root.querySelector('#developer-account-label').textContent = activeSession.user.email || 'Geliştirici hesabı';
    await loadDashboard(root);
    setStatus(root, 'Geliştirici paneli güvenli bağlantıyla hazır.');
  } catch (error) {
    showWorkspace(root, false);
    if (!activeClient) root.querySelector('#developer-login').hidden = true;
    setStatus(root, error.message || 'Geliştirici erişimi doğrulanamadı.', true);
  }
}

async function bindConsole(root) {
  root.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();
    if (form.id === 'developer-login-form') {
      const values = new FormData(form);
      const email = String(values.get('email') || '').trim();
      const password = String(values.get('password') || '');
      try {
        const { data, error } = await activeClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        activeSession = data.session;
        await initializeAccess(root);
      } catch (error) { setStatus(root, error.message || 'Giriş başarısız.', true); }
    } else if (form.id === 'developer-role-form') {
      const values = new FormData(form);
      const userId = String(values.get('userId') || '').trim();
      const role = String(values.get('role') || '');
      const permissions = String(values.get('permissions') || '').split(',').map((value) => value.trim()).filter(Boolean);
      if (!/^[0-9a-f-]{36}$/i.test(userId)) { setStatus(root, 'Kullanıcı UUID biçimi geçersiz.', true); return; }
      try {
        const { error } = await activeClient.rpc('developer_set_admin_role', {
          p_user_id: userId, p_role: role, p_permissions: permissions
        });
        if (error) throw error;
        form.reset();
        setStatus(root, 'Yönetici rolü ve izinleri kaydedildi.');
        await loadDashboard(root);
      } catch (error) { setStatus(root, error.message || 'Yetki atanamadı.', true); }
    }
  });

  root.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    try {
      if (button.id === 'developer-refresh') {
        await loadDashboard(root);
        setStatus(root, 'Panel bilgileri yenilendi.');
      } else if (button.id === 'developer-load-users') {
        await loadUsers(root);
      } else if (button.id === 'developer-load-reports') {
        await loadReports(root);
      } else if (button.id === 'developer-load-audit') {
        await loadAudit(root);
      } else if (button.id === 'developer-signout') {
        await ChatService.signOut();
        activeClient = null; activeSession = null;
        showWorkspace(root, false);
        setStatus(root, 'Geliştirici oturumu kapatıldı.');
      }
    } catch (error) { setStatus(root, error.message || 'İşlem tamamlanamadı.', true); }
  });

  await initializeAccess(root);
}
