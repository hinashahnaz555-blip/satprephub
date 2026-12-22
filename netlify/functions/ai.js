// VocabVault AI proxy. Keys live ONLY in Netlify environment variables, never in the page.
// Providers: gemini, deepseek, qwen, claude (Anthropic), openai, groq, openrouter.
// "auto" tries every provider that has a key, in PROVIDER_ORDER. If one is out of free quota,
// busy, too slow or has a bad key, the next one answers automatically.

const PROVIDERS = {
  gemini:     { keys: ['GEMINI_API_KEY', 'GOOGLE_API_KEY'],            name: 'Gemini' },
  deepseek:   { keys: ['DEEPSEEK_API_KEY'],                            name: 'DeepSeek' },
  qwen:       { keys: ['DASHSCOPE_API_KEY', 'QWEN_API_KEY'],           name: 'Qwen' },
  claude:     { keys: ['ANTHROPIC_API_KEY', 'CLAUDE_API_KEY'],         name: 'Claude' },
  openai:     { keys: ['OPENAI_API_KEY'],                              name: 'OpenAI' },
  groq:       { keys: ['GROQ_API_KEY'],                                name: 'Groq' },
  openrouter: { keys: ['OPENROUTER_API_KEY'],                          name: 'OpenRouter' },
};
const DEFAULT_ORDER = 'gemini,claude,deepseek,qwen,openai,groq,openrouter';

const env = (k, d) => (process.env[k] && process.env[k].trim()) || d;
const keyOf = p => { for (const k of PROVIDERS[p].keys) { const v = env(k, ''); if (v) return v; } return ''; };
const configured = () => Object.keys(PROVIDERS).filter(p => keyOf(p));
const order = () => {
  const o = env('PROVIDER_ORDER', DEFAULT_ORDER).split(',').map(s => s.trim().toLowerCase()).filter(p => PROVIDERS[p]);
  // any configured provider that is missing from PROVIDER_ORDER goes to the end, so no key is wasted
  for (const p of Object.keys(PROVIDERS)) if (!o.includes(p)) o.push(p);
  return o;
};

// A model setting may hold several names separated by commas. They are tried one after the other,
// so a retired model name never blocks a provider.
const models = (name, defaults) => {
  const own = env(name, '').split(',').map(s => s.trim()).filter(Boolean);
  return [...own, ...defaults.filter(d => !own.includes(d))];
};
const MODELS = {
  gemini_lookup:  () => models('GEMINI_LOOKUP_MODEL',  ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite']),
  gemini_passage: () => models('GEMINI_PASSAGE_MODEL', ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-2.5-flash']),
  claude:     () => models('CLAUDE_MODEL',     ['claude-haiku-5-5', 'claude-haiku-4-5']),
  deepseek:   () => models('DEEPSEEK_MODEL',   ['deepseek-flash']),
  qwen:       () => models('QWEN_MODEL',       ['qwen-flash']),
  openai:     () => models('OPENAI_MODEL',     ['gpt-6-luna']),
  groq:       () => models('GROQ_MODEL',       ['llama-3.3-70b-versatile']),
  openrouter: () => models('OPENROUTER_MODEL', ['meta-llama/llama-3.3-70b-instruct:free']),
};
const COMPAT = {
  deepseek:   { url: () => 'https://api.deepseek.com/chat/completions' },
  qwen:       { url: () => env('QWEN_BASE_URL', 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1') + '/chat/completions' },
  openai:     { url: () => 'https://api.openai.com/v1/chat/completions' },
  groq:       { url: () => 'https://api.groq.com/openai/v1/chat/completions' },
  openrouter: { url: () => 'https://openrouter.ai/api/v1/chat/completions' },
};

const LOOKUP_SCHEMA_TEXT = `Return ONLY valid JSON (no markdown) with exactly these keys:
{"word": string (properly capitalized), "pos": string, "phonetic": string (IPA like "/ˈfiːzɪbəl/"),
 "examples": [ exactly 5 objects of the form {"en": string, "level": "easy"|"medium"|"hard"} ],
 "englishMeanings": [2 to 3 clear, precise English definitions],
 "urduMeanings": [1 or 2 short Urdu meanings in Nastaliq script, each with roman transliteration in parentheses, e.g. "ممکن (mumkin)"],
 "synonyms": [5 accurate synonyms], "antonyms": [5 accurate antonyms]}
Examples 1 and 2 are "easy": short, simple everyday sentences. Examples 3 and 4 are "medium": SAT-style sentences of 15 to 22 words. Example 5 is "hard": a longer academic sentence in the style of an SAT reading passage that still makes the meaning guessable from context. Never put labels or titles inside the sentence text itself.
Do NOT translate the example sentences into Urdu.`;

const lookupPrompt = word => `Provide a vocabulary research analysis for the English word "${word}" for an SAT and IELTS student. Use simple English.\n${LOOKUP_SCHEMA_TEXT}`;

const passagePrompt = (words, chapter, total, previous) => `Write Chapter ${chapter} of ${total} of one cohesive reading-revision story for SAT and IELTS students. Target about 22 sentences.
Target vocabulary words: ${words.join(', ')}.
Rules: use EVERY target word exactly once in this chapter, and use about 5 of them a second time, so each word appears roughly 5 times across the whole story. Use natural inflected forms where needed. Keep the context clear so the meaning can be guessed.
Wrap every use of a target word (and inflected forms) in <mark>word</mark>.
Output only HTML: one <h3>Chapter ${chapter}: short title</h3> followed by <p> paragraphs. No markdown, no code fences.
${previous ? `The previous chapter ended with: "${previous}". Continue the story naturally.` : 'Start the story.'}${chapter === total ? ' This is the final chapter, so bring the story to a satisfying end.' : ''}`;

// ---- helpers ----
async function timedFetch(url, opts, ms) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), Math.max(500, ms));
  try { return await fetch(url, { ...opts, signal: c.signal }); } finally { clearTimeout(t); }
}
async function readErr(r) {
  const j = await r.json().catch(() => ({}));
  const msg = (j.error && (j.error.message || j.error)) || j.message || ('HTTP ' + r.status);
  const e = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  e.status = r.status;
  return e;
}
// why did a provider fail? (so the next one can take over, and the page can say why)
const kindOf = e => {
  if (e && e.name === 'AbortError') return 'timeout';
  const s = e && e.status, m = String((e && e.message) || '').toLowerCase();
  if (s === 429 || /quota|rate.?limit|resource.?exhausted|exceeded|insufficient|credit|billing|too many/.test(m)) return 'quota';
  if (s === 401 || s === 403 || /api.?key|unauthori|permission|authenticat/.test(m)) return 'key';
  if (s >= 500 || s === 529 || /overload|unavailable|busy|capacity/.test(m)) return 'busy';
  return 'error';
};
const WHY = { quota: 'out of free quota or rate limited', key: 'API key not accepted', busy: 'busy or down', timeout: 'too slow', error: 'error' };
const modelProblem = e => e && (e.status === 404 || (e.status === 400 && /model|not found|not supported|does not exist/i.test(e.message || '')));

// ---- provider callers: each returns { text, model } ----
async function callGemini(task, prompt, ms) {
  const list = task === 'lookup' ? MODELS.gemini_lookup() : MODELS.gemini_passage();
  let last;
  for (const model of list) {
    const body = { contents: [{ parts: [{ text: prompt }] }] };
    if (task === 'lookup') body.generationConfig = { responseMimeType: 'application/json' };
    if (task === 'ping') body.generationConfig = { maxOutputTokens: 16 };
    const r = await timedFetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': keyOf('gemini') },
      body: JSON.stringify(body),
    }, ms);
    if (!r.ok) { last = await readErr(r); if (modelProblem(last)) continue; throw last; }
    const j = await r.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    if (!text) throw new Error('Empty response from Gemini');
    return { text, model };
  }
  throw last || new Error('No Gemini model worked');
}

async function callCompat(provider, task, prompt, ms) {
  let last;
  for (const model of MODELS[provider]()) {
    const body = { model, messages: [{ role: 'user', content: prompt }] };
    if (task === 'lookup' && provider !== 'openrouter') body.response_format = { type: 'json_object' };
    if (task === 'ping') body.max_tokens = 16;
    const r = await timedFetch(COMPAT[provider].url(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + keyOf(provider) },
      body: JSON.stringify(body),
    }, ms);
    if (!r.ok) { last = await readErr(r); if (modelProblem(last)) continue; throw last; }
    const j = await r.json();
    const text = j.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from ' + PROVIDERS[provider].name);
    return { text, model };
  }
  throw last || new Error('No ' + PROVIDERS[provider].name + ' model worked');
}

async function callClaude(task, prompt, ms) {
  let last;
  for (const model of MODELS.claude()) {
    const r = await timedFetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': keyOf('claude'), 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: task === 'ping' ? 16 : task === 'lookup' ? 2400 : 4000, messages: [{ role: 'user', content: prompt }] }),
    }, ms);
    if (!r.ok) { last = await readErr(r); if (modelProblem(last)) continue; throw last; }
    const j = await r.json();
    const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    if (!text) throw new Error('Empty response from Claude');
    return { text, model };
  }
  throw last || new Error('No Claude model worked');
}

const CALL = {
  gemini: (t, p, ms) => callGemini(t, p, ms),
  claude: (t, p, ms) => callClaude(t, p, ms),
  deepseek: (t, p, ms) => callCompat('deepseek', t, p, ms),
  qwen: (t, p, ms) => callCompat('qwen', t, p, ms),
  openai: (t, p, ms) => callCompat('openai', t, p, ms),
  groq: (t, p, ms) => callCompat('groq', t, p, ms),
  openrouter: (t, p, ms) => callCompat('openrouter', t, p, ms),
};

// ---- output cleaning ----
function parseLookup(text) {
  let s = text.replace(/```json|```/g, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < 0) throw new Error('No JSON in response');
  const o = JSON.parse(s.slice(a, b + 1));
  const arr = x => (Array.isArray(x) ? x.map(String).filter(Boolean) : []);
  const out = {
    word: String(o.word || '').trim(), pos: String(o.pos || '').trim(), phonetic: String(o.phonetic || '').trim(),
    examples: (Array.isArray(o.examples) ? o.examples : []).map((e, i) => { const dl = i < 2 ? 'easy' : (i < 4 ? 'medium' : 'hard'); const lv = (typeof e === 'object' && /^(easy|medium|hard)$/.test(String(e.level || ''))) ? String(e.level) : dl; return typeof e === 'string' ? { context: '', en: e, level: dl } : { context: '', en: String(e.en || ''), level: lv }; }).filter(e => e.en).slice(0, 5),
    englishMeanings: arr(o.englishMeanings).slice(0, 3),
    urduMeanings: arr(o.urduMeanings).slice(0, 2),
    synonyms: arr(o.synonyms).slice(0, 6), antonyms: arr(o.antonyms).slice(0, 6),
  };
  if (!out.word || !out.examples.length || !out.englishMeanings.length) throw new Error('Incomplete JSON');
  return out;
}
const cleanHtml = t => t.replace(/```html|```/g, '').trim();

const json = (code, obj) => ({ statusCode: code, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });

// one tiny real request per provider, so "Save & Test" can say working / key rejected / out of quota
async function checkAll(have, ms) {
  const checks = {};
  await Promise.all(have.map(async p => {
    try {
      const { model } = await CALL[p]('ping', 'Reply with the single word OK.', ms);
      checks[p] = 'working (' + model + ')';
    } catch (e) {
      const k = kindOf(e);
      checks[p] = k === 'key' ? 'REJECTED: the key was not accepted' : k === 'quota' ? 'key works, but ' + WHY.quota : k === 'timeout' ? 'did not answer in time' : k === 'busy' ? 'busy right now' : 'error: ' + String(e.message).slice(0, 120);
    }
  }));
  return checks;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  let req;
  try { req = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Bad request' }); }

  const pass = env('APP_PASSCODE', '');
  if (pass && req.passcode !== pass) return json(401, { error: 'Wrong or missing passcode. Enter it in Settings > AI Provider.' });
  if (req.task === 'ping') return json(200, { ok: true });

  const have = configured();
  const usable = order().filter(p => have.includes(p));
  if (req.task === 'status') {
    const out = { providers: have, order: usable };
    if (req.check && have.length) out.checks = await checkAll(have, 7000);
    return json(200, out);
  }
  if (!have.length) return json(500, { error: 'No API key is set on the server. Add GEMINI_API_KEY (and, as a backup, ANTHROPIC_API_KEY) in Netlify > Site configuration > Environment variables, then redeploy.' });

  let prompt;
  if (req.task === 'lookup') {
    const w = String(req.word || '').trim().slice(0, 60);
    if (!w) return json(400, { error: 'Missing word' });
    prompt = lookupPrompt(w);
  } else if (req.task === 'passage') {
    const words = (Array.isArray(req.words) ? req.words : []).map(x => String(x).slice(0, 40)).slice(0, 60);
    if (!words.length) return json(400, { error: 'Missing words' });
    const ch = Math.max(1, Math.min(+req.chapter || 1, 8)), total = Math.max(ch, Math.min(+req.total || 5, 8));
    prompt = passagePrompt(words, ch, total, String(req.previous || '').slice(-300));
  } else return json(400, { error: 'Unknown task' });

  // "auto" uses every provider that has a key. A provider picked by hand is used alone.
  const chosen = req.provider && req.provider !== 'auto' && PROVIDERS[req.provider] ? req.provider : null;
  if (req.provider && req.provider !== 'auto' && !PROVIDERS[req.provider]) return json(400, { error: `Unknown provider "${req.provider}".` });
  let tryList = chosen ? [chosen] : usable;
  if (chosen && !have.includes(chosen)) return json(400, { error: `Provider "${chosen}" has no key on the server. Configured: ${have.join(', ')}` });

  const started = Date.now(), BUDGET = +env('AI_BUDGET_MS', '9500') || 9500; // Netlify's default limit is 10 s
  const skipped = [];
  for (let i = 0; i < tryList.length; i++) {
    const p = tryList[i];
    const left = BUDGET - (Date.now() - started);
    if (left < 2000) break;
    // a short lookup must not use all the time on a slow provider, or there is no time left for the backup
    const last = i === tryList.length - 1;
    const slice = req.task === 'lookup' && !last ? Math.max(3500, Math.floor(left * 0.6)) : left;
    try {
      const { text, model } = await CALL[p](req.task, prompt, slice);
      const extra = skipped.length ? { skipped } : {};
      if (req.task === 'lookup') return json(200, { data: parseLookup(text), provider: p, model, ...extra });
      return json(200, { html: cleanHtml(text), provider: p, model, ...extra });
    } catch (e) {
      const kind = kindOf(e);
      skipped.push({ provider: p, name: PROVIDERS[p].name, kind, why: WHY[kind], message: String(e.message || '').slice(0, 160) });
    }
  }
  const msg = skipped.map(s => `${s.name}: ${s.why}${s.kind === 'error' ? ' (' + s.message + ')' : ''}`).join(' | ');
  return json(502, { error: msg || 'All providers failed', tried: skipped.map(s => s.provider), skipped });
};

// for the tests in this folder
exports._test = { kindOf, order, configured, MODELS };
