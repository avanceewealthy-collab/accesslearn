/* =========================================================
   AccessLearn — Nigerian voice (Cloudflare Worker + YarnGPT)
   Paste this whole file into a Cloudflare Worker.

   Your website (GitHub Pages) asks this Worker for:
     GET  /voices  -> list of Nigerian voices
     POST /tts     -> MP3 audio of one sentence
   The YarnGPT key is stored as a Worker secret — never in app.js.

   Worker settings → Variables and Secrets:
     YARNGPT_API_KEY   (Secret)  your key from yarngpt.ai (starts with sk_live_)
     ALLOWED_ORIGINS   (Text)    sites allowed to use the voice, comma-separated:
                                 https://avanceewealthy-collab.github.io,http://127.0.0.1:5500
   ========================================================= */

const YARN = 'https://yarngpt.ai/api/v1';
const MAX_CHARS = 1000; // one sentence at a time

function corsFor(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.length === 0 || allowed.includes(origin);
  return {
    ok,
    headers: {
      'Access-Control-Allow-Origin': ok ? (origin || '*') : 'null',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  };
}

// YarnGPT's voice list format may change, so read it carefully
function normaliseVoices(data) {
  const list = Array.isArray(data) ? data : (data.voices || data.data || []);
  return list
    .map((v) => {
      if (typeof v === 'string') return { id: v, label: v, isDefault: false };
      const id = v.name || v.id || v.voice;
      if (!id) return null;
      const extras = [v.language, v.gender].filter(Boolean).join(', ');
      const nice = String(id).charAt(0).toUpperCase() + String(id).slice(1);
      return { id, label: extras ? `${nice} (${extras})` : nice, isDefault: !!v.default };
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const { ok, headers } = corsFor(origin, env);
    const json = (obj, status = 200, extra = {}) =>
      new Response(JSON.stringify(obj), { status, headers: { ...headers, 'Content-Type': 'application/json', ...extra } });

    if (request.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers });
    if (!ok) return json({ error: 'Forbidden' }, 403);
    if (!env.YARNGPT_API_KEY) return json({ error: 'Voice service is not set up yet' }, 500);

    const auth = { Authorization: `Bearer ${env.YARNGPT_API_KEY}` };

    /* ----- List voices ----- */
    if (url.pathname === '/voices' && request.method === 'GET') {
      const res = await fetch(`${YARN}/voices`, { headers: auth });
      if (!res.ok) {
        console.error('YarnGPT voices error', res.status, await res.text());
        return json({ error: 'Could not load voices' }, 502);
      }
      return json({ voices: normaliseVoices(await res.json()) }, 200, { 'Cache-Control': 'public, max-age=3600' });
    }

    /* ----- Speak one sentence ----- */
    if (url.pathname === '/tts' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }

      const text = String(body.text || '').trim();
      const voice = String(body.voice || '').trim();
      if (!text) return json({ error: 'No text' }, 400);
      if (text.length > MAX_CHARS) return json({ error: 'Text too long' }, 413);
      if (voice && !/^[A-Za-z0-9_-]{1,40}$/.test(voice)) return json({ error: 'Bad voice' }, 400);

      const payload = { text, output_format: 'mp3' };
      if (voice) payload.voice = voice;

      const res = await fetch(`${YARN}/streaming/conversation`, {
        method: 'POST',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const detail = await res.text();
        console.error('YarnGPT TTS error', res.status, detail);
        // 402 = out of credits; tell the website so it can explain
        return json({ error: res.status === 402 ? 'OUT_OF_CREDITS' : 'Voice service failed' }, res.status === 402 ? 402 : 502);
      }
      if (res.headers.get('content-length') === '0') return json({ error: 'Empty audio' }, 503);

      return new Response(res.body, {
        status: 200,
        headers: { ...headers, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' },
      });
    }

    return json({ error: 'Not found. Use GET /voices or POST /tts' }, 404);
  },
};
