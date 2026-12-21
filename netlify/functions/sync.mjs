// VocabVault cloud sync (optional). Stores one JSON document per profile name in Netlify Blobs.
// Needs APP_PASSCODE to be set in Netlify, so strangers cannot read or overwrite data.

const json = (status, obj) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'Bad request' }); }

  const pass = (process.env.APP_PASSCODE || '').trim();
  if (!pass) return json(403, { error: 'Cloud sync needs APP_PASSCODE to be set in Netlify first.' });
  if (body.passcode !== pass) return json(401, { error: 'Wrong or missing passcode.' });

  const profile = String(body.profile || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  if (!profile) return json(400, { error: 'Type a profile name (letters and numbers only).' });

  let getStore;
  try { ({ getStore } = await import('@netlify/blobs')); }
  catch (e) { return json(500, { error: 'Cloud storage is not installed. Upload package.json to the repo and redeploy.' }); }

  const store = getStore('vocabvault');
  // Optional personal PIN: it becomes part of the storage key, so knowing only a name is not enough.
  const pin = String(body.pin || '').slice(0, 40);
  let key = 'profile-' + profile;
  if (pin) {
    const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(profile + '|' + pin));
    key += '-' + [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
  }
  try {
    if (body.action === 'get') {
      const data = await store.get(key, { type: 'json' });
      return json(200, { found: !!data, data: data || null });
    }
    if (body.action === 'put') {
      const d = body.data;
      if (!d || typeof d !== 'object' || !Array.isArray(d.notebook)) return json(400, { error: 'Invalid data.' });
      const text = JSON.stringify(d);
      if (text.length > 4000000) return json(413, { error: 'Data is too large to sync.' });
      await store.set(key, text);
      return json(200, { ok: true, updatedAt: d.updatedAt || null });
    }
    return json(400, { error: 'Unknown action.' });
  } catch (e) {
    return json(500, { error: 'Cloud storage error: ' + (e && e.message ? e.message : e) });
  }
};
