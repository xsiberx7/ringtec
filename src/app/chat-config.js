// Public Supabase project configuration. Never place a service_role/secret key here.
export const CHAT_CONFIG = Object.freeze({
  supabaseUrl: '',
  supabasePublishableKey: ''
});

export function isChatConfigured() {
  try {
    const url = new URL(CHAT_CONFIG.supabaseUrl);
    return url.protocol === 'https:' &&
      /^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname) &&
      /^sb_publishable_[A-Za-z0-9_-]+$/.test(CHAT_CONFIG.supabasePublishableKey);
  } catch {
    return false;
  }
}
