import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from '../src/app/navigation.js';
import { renderScreen } from '../src/app/screens.js';

test('advanced developer console is included in the mobile app route', () => {
  assert.ok(NAV_ITEMS.some((item) => item.id === 'developer'));
  assert.equal(normalizeRoute('#developer'), 'developer');
  assert.match(renderNavigation('developer'), /Geliştirici/);
  const html = renderScreen('developer');
  assert.match(html, /developer-login-form/);
  assert.match(html, /developer-workspace/);
  assert.match(html, /developer-console/);
  assert.match(html, /OWNER/);
  assert.match(html, /gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtları oluşturmaz/i);
});

test('developer auth is isolated and privileged actions use protected RPCs', async () => {
  const source = await readFile(new URL('../src/app/developer-console.js', import.meta.url), 'utf8');
  for (const token of [
    'burteks-developer-auth-v1', 'developer_current_access', 'developer_console_overview',
    'developer_list_users', 'developer_set_user_ban', 'developer_set_admin_role',
    'developer_remove_admin', 'developer_list_reports', 'developer_list_audit_log',
    'developer-user-search', 'developer-load-more-users'
  ]) assert.ok(source.includes(token), 'Missing developer console feature: ' + token);
  assert.doesNotMatch(source, /service_role|sb_secret_/i);
  assert.doesNotMatch(source, /ChatService\.getSession/);
  assert.match(source, /values.getAll\('permissions'\)/);
  assert.match(source, /developer-pending-report-stat/);
});

test('developer database migration is syntactically balanced and server-authorized', async () => {
  const sql = await readFile(new URL('../supabase/migrations/20261124000100_developer_admin_console.sql', import.meta.url), 'utf8');
  assert.equal((sql.match(/as \$\$/g) || []).length, (sql.match(/^\$\$;/gm) || []).length);
  assert.doesNotMatch(sql, /^as \$$|^\$;$/m);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /security definer set search_path = ''/i);
  assert.match(sql, /developer_has_permission/);
  assert.match(sql, /OWNER erişimi panelden değiştirilemez/);
  assert.match(sql, /pending_reports', case when public\.developer_has_permission\('moderation\.read'\)/);
  assert.match(sql, /p_limit is null or p_offset is null/);
  assert.match(sql, /OWNER_EMAIL@example\.com/);
  assert.match(sql, /revoke all on public\.developer_admins from anon, authenticated/i);
  assert.doesNotMatch(sql, /service_role|sb_secret_/i);
});

test('developer sections are permission scoped and the app remains education-only', async () => {
  const source = await readFile(new URL('../src/app/developer-console.js', import.meta.url), 'utf8');
  assert.match(source, /developer-users-section/);
  assert.match(source, /developer-reports-section/);
  assert.match(source, /developer-audit-section/);
  assert.match(source, /activePermissions/);
  const setup = await readFile(new URL('../docs/DEVELOPER_CONSOLE_SETUP.md', import.meta.url), 'utf8');
  assert.match(setup, /normal kullanıcı oturumundan ayrı/);
  assert.match(setup, /gerçek fabrika stok/);
});
