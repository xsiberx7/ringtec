import { CHAT_CONFIG, isChatConfigured } from './chat-config.js';

let clientPromise;

async function getClient() {
  if (!isChatConfigured()) {
    throw new Error('Sohbet sunucusu henüz yapılandırılmadı. Yönetici Supabase proje URL ve publishable anahtarını eklemelidir.');
  }
  if (!clientPromise) {
    clientPromise = import('https://esm.sh/@supabase/supabase-js@2.91.0?bundle')
      .then(({ createClient }) => createClient(
        CHAT_CONFIG.supabaseUrl,
        CHAT_CONFIG.supabasePublishableKey,
        {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
          realtime: { params: { eventsPerSecond: 8 } }
        }
      ))
      .catch((error) => {
        clientPromise = null;
        throw new Error('Çevrim içi sohbet kitaplığı yüklenemedi: ' + (error?.message || 'bağlantı hatası'));
      });
  }
  return clientPromise;
}

export async function getSession() {
  const client = await getClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return { client, session: data.session };
}

export async function signUp({ email, password, username, displayName }) {
  const client = await getClient();
  return client.auth.signUp({
    email,
    password,
    options: { data: { username: username.toLowerCase(), display_name: displayName.trim() } }
  });
}

export async function signIn(email, password) {
  const client = await getClient();
  return client.auth.signInWithPassword({ email, password });
}

export async function signInWithGoogle() {
  const client = await getClient();
  const redirectTo = `${window.location.origin}${window.location.pathname}?oauth=google#chat`;
  return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
}

export async function signOut() {
  const client = await getClient();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function sendContactRequest(username) {
  const client = await getClient();
  const { data, error } = await client.rpc('send_contact_request', { p_username: username.toLowerCase() });
  if (error) throw error;
  return data;
}

export async function findProfile(username) {
  const client = await getClient();
  const { data, error } = await client.rpc('find_profile_by_username', { p_username: username.toLowerCase() });
  if (error) throw error;
  return Array.isArray(data) ? data[0] ?? null : data;
}

export async function getIncomingRequests(userId) {
  const client = await getClient();
  const { data, error } = await client.from('contact_requests')
    .select('id,sender_id,created_at')
    .eq('recipient_id', userId).eq('status', 'pending')
    .order('created_at', { ascending: false }).limit(30);
  if (error) throw error;
  if (!data.length) return [];
  const ids = [...new Set(data.map((row) => row.sender_id))];
  const { data: profiles, error: profileError } = await client.from('profiles')
    .select('id,username,display_name').in('id', ids);
  if (profileError) throw profileError;
  const byId = new Map(profiles.map((profile) => [profile.id, profile]));
  return data.map((row) => ({ ...row, sender: byId.get(row.sender_id) })).filter((row) => row.sender);
}

export async function acceptContactRequest(requestId) {
  const client = await getClient();
  const { data, error } = await client.rpc('accept_contact_request', { p_request_id: requestId });
  if (error) throw error;
  return data;
}

export async function declineContactRequest(requestId) {
  const client = await getClient();
  const { error } = await client.rpc('decline_contact_request', { p_request_id: requestId });
  if (error) throw error;
}

export async function getConversations(userId) {
  const client = await getClient();
  const { data: memberships, error } = await client.from('conversation_members')
    .select('conversation_id').eq('user_id', userId);
  if (error) throw error;
  const ids = memberships.map((row) => row.conversation_id);
  if (!ids.length) return [];
  const [{ data: conversations, error: conversationsError }, { data: members, error: membersError }] = await Promise.all([
    client.from('conversations').select('id,updated_at').in('id', ids).order('updated_at', { ascending: false }),
    client.from('conversation_members').select('conversation_id,user_id,profiles(id,username,display_name)').in('conversation_id', ids).neq('user_id', userId)
  ]);
  if (conversationsError) throw conversationsError;
  if (membersError) throw membersError;
  const peerByConversation = new Map(members.map((row) => [row.conversation_id, row.profiles]));
  return conversations.map((row) => ({ ...row, peer: peerByConversation.get(row.id) })).filter((row) => row.peer);
}

export async function getMessages(conversationId) {
  const client = await getClient();
  const { data, error } = await client.from('messages')
    .select('id,conversation_id,sender_id,body,created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true }).limit(100);
  if (error) throw error;
  return data;
}

export async function getMessage(messageId) {
  const client = await getClient();
  const { data, error } = await client.from('messages')
    .select('id,conversation_id,sender_id,body,created_at')
    .eq('id', messageId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function sendMessage(conversationId, senderId, body) {
  const client = await getClient();
  const { data, error } = await client.from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, body })
    .select('id').single();
  if (error) throw error;
  return data;
}

export async function subscribeToConversation(conversationId, onMessage, onStatus = () => {}) {
  const client = await getClient();
  await client.realtime.setAuth();
  const channel = client.channel('conversation:' + conversationId, { config: { private: true } })
    .on('broadcast', { event: 'new_message' }, async (payload) => {
      const messageId = payload.payload?.message_id;
      if (typeof messageId !== 'string') return;
      try {
        // The realtime event carries only an opaque ID; message text is fetched under current RLS rules.
        const message = await getMessage(messageId);
        if (message) onMessage(message);
      } catch {
        // A newly blocked participant must not receive message contents.
      }
    })
    .subscribe((status) => onStatus(status));
  return channel;
}

export async function removeConversationChannel(channel) {
  if (!channel) return;
  const client = await getClient();
  await client.removeChannel(channel);
}

export async function blockUser(userId) {
  const client = await getClient();
  const { error } = await client.rpc('block_user', { p_user_id: userId });
  if (error) throw error;
}

export async function reportMessage(messageId) {
  const client = await getClient();
  const { error } = await client.rpc('report_message', {
    p_message_id: messageId,
    p_reason: 'Uygunsuz veya güvenli olmayan içerik'
  });
  if (error) throw error;
}
