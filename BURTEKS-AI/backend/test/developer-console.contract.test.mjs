import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from '../../../src/app/navigation.js';
import { renderScreen } from '../../../src/app/screens.js';

test('developer console is a protected route and navigation entry', () => {
  assert.ok(NAV_ITEMS.some((item) => item.id === 'developer'));
  assert.equal(normalizeRoute('#developer'), 'developer');
  assert.match(renderNavigation('developer'), /Geliştirici/);
  const screen = renderScreen('developer');
  assert.match(screen, /developer-login-form/);
  assert.match(screen, /developer-workspace/);
  assert.match(screen, /developer-console/);
  assert.match(screen, /OWNER/);
  assert.match(screen, /gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtları oluşturmaz/i);
});

test('developer console isolates its auth session and uses permission-checked RPCs', async () => {
  const client = await readFile(new URL('../../../src/app/developer-console.js', import.meta.url), 'utf8');
  assert.match(client, /burteks-developer-auth-v1/);
  assert.match(client, /developer_current_access/);
  assert.match(client, /developer_console_overview/);
  assert.match(client, /developer_list_users/);
  assert.match(client, /developer_set_user_ban/);
  assert.match(client, /developer_set_admin_role/);
  assert.match(client, /developer_remove_admin/);
  assert.match(client, /developer_list_reports/);
  assert.match(client, /developer_list_audit_log/);
  assert.match(client, /developer-user-search/);
  assert.match(client, /developer-load-more-users/);
  assert.doesNotMatch(client, /service_role|sb_secret_/i);
  assert.doesNotMatch(client, /ChatService\.getSession/);
});

test('developer migration enforces database-side privilege checks and least privilege', async () => {
  const sql = await readFile(new URL('../../../supabase/migrations/20261124000100_developer_admin_console.sql', import.meta.url), 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /security definer set search_path = ''/i);
  assert.match(sql, /developer_has_permission/);
  assert.match(sql, /role = 'OWNER'/);
  assert.match(sql, /developer_audit_log/);
  assert.match(sql, /revoke all on public\.developer_admins from anon, authenticated/i);
  assert.match(sql, /OWNER_EMAIL@example\.com/);
  assert.match(sql, /developer_set_user_ban/);
  assert.match(sql, /developer_remove_admin/);
  assert.match(sql, /developer_list_audit_log/);
  assert.equal((sql.match(/as \$\$/g) || []).length, (sql.match(/^\$\$;/gm) || []).length);
  assert.doesNotMatch(sql, /as \$(?:\s*)(?:begin|declare)/);
  assert.doesNotMatch(sql, /service_role|sb_secret_/i);
});

test('developer console limits privileged sections by the assigned permissions', async () => {
  const client = await readFile(new URL('../../../src/app/developer-console.js', import.meta.url), 'utf8');
  assert.match(client, /developer-users-section/);
  assert.match(client, /developer-reports-section/);
  assert.match(client, /developer-audit-section/);
  assert.match(client, /activePermissions/);
});
