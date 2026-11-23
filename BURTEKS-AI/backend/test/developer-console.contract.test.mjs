import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from '../../../src/app/navigation.js';
import { renderScreen } from '../../../src/app/screens.js';

test('developer console is an explicit protected route and navigation entry', () => {
  assert.ok(NAV_ITEMS.some((item) => item.id === 'developer'));
  assert.equal(normalizeRoute('#developer'), 'developer');
  assert.match(renderNavigation('developer'), /Geliştirici/);
  const screen = renderScreen('developer');
  assert.match(screen, /developer-login-form/);
  assert.match(screen, /developer-workspace/);
  assert.match(screen, /veritabanında yeniden yetkilendirilir/);
  assert.match(screen, /OWNER/);
});

test('developer console client uses existing authenticated Supabase session and RPC-only privileged actions', async () => {
  const client = await readFile(new URL('../../../src/app/developer-console.js', import.meta.url), 'utf8');
  assert.match(client, /ChatService\.getSession/);
  assert.match(client, /developer_console_overview/);
  assert.match(client, /developer_list_users/);
  assert.match(client, /developer_set_user_ban/);
  assert.match(client, /developer_set_admin_role/);
  assert.match(client, /developer_list_reports/);
  assert.match(client, /developer_list_audit_log/);
  assert.doesNotMatch(client, /service_role|sb_secret_/i);
});

test('developer migration enforces server-side role checks, audit logging and least privilege', async () => {
  const sql = await readFile(new URL('../../../supabase/migrations/20261123000200_developer_admin_console.sql', import.meta.url), 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /security definer set search_path = ''/i);
  assert.match(sql, /developer_has_permission/);
  assert.match(sql, /role = 'OWNER'/);
  assert.match(sql, /developer_audit_log/);
  assert.match(sql, /revoke all on public\.developer_admins from anon, authenticated/i);
  assert.match(sql, /OWNER_EMAIL@example\.com/);
  assert.doesNotMatch(sql, /service_role|sb_secret_/i);
  assert.match(sql, /developer_set_user_ban/);
  assert.match(sql, /developer_remove_admin/);
  assert.match(sql, /developer_list_audit_log/);
});

test('developer panel preserves the educational-only factory scope', async () => {
  const screen = renderScreen('developer');
  assert.match(screen, /gerçek stok, sipariş, üretim, kalite, bakım veya personel operasyon kayıtları oluşturmaz/i);
});
