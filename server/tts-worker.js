/* =========================================================
   AccessLearn — server (Cloudflare Worker)
   Paste this whole file into your Cloudflare Worker.

   Your website (GitHub Pages) asks this Worker for:
     GET  /voices    -> list of Nigerian voices (YarnGPT)
     POST /tts       -> MP3 audio of one sentence (YarnGPT)
     POST /describe  -> AI explanation of a diagram (Google Gemini)
     POST /speakmath -> AI turns maths sentences into spoken words (Google Gemini)
   The keys are stored as Worker secrets — never in app.js.

   Worker settings → Variables and Secrets:
     YARNGPT_API_KEY   (Secret)  your key from yarngpt.ai (starts with sk_live_)
     GEMINI_API_KEY    (Secret)  your key from aistudio.google.com
     ALLOWED_ORIGINS   (Text)    sites allowed to use this, comma-separated:
                                 https://avanceewealthy-collab.github.io,http://127.0.0.1:5500
     GEMINI_MODEL      (Text, optional) defaults to gemini-flash-latest
   ========================================================= */

const YARN = 'https://yarngpt.ai/api/v1';
const MAX_CHARS = 1000; // one sentence at a time
const MAX_IMAGE_CHARS = 6_000_000; // about 4.5 MB picture

const DESCRIBE_PROMPT = `You are helping a Nigerian university student who is blind or has low vision.
This image is one page of their lecture notes. Explain the diagram(s), chart(s), table(s) or picture(s) on it so they understand it without seeing it.
- First say what kind of diagram it is and what it is about.
- Then describe its parts and labels, and how they connect (e.g. arrows, order, top to bottom).
- Read any formulas, equations or symbols in words (say "x squared", not "x²").
- End with one sentence on what the student should learn from it.
Use simple, clear English and short sentences. No markdown, no bullet symbols, no headings. Maximum 180 words.
If the page has no diagram or picture, say so in one sentence.`;

const SPEAKMATH_PROMPT = `You turn lines from Nigerian university lecture notes into the exact words a coursemate would say when reading them aloud to a blind classmate.
Rules:
- Keep every ordinary word exactly as written and in the same order. Do not explain, summarise, correct or add anything.
- Say every mathematical, scientific and chemical expression fully in words, the way a Nigerian lecturer reads it. Examples:
  "I = I′ + I″ + I‴" -> "I equals I prime plus I double prime plus I triple prime"
  "x²" -> "x squared"; "e^{-x}" -> "e to the power minus x"; "dy/dx" -> "d y by d x"
  "∫₀¹ x dx" -> "the integral from 0 to 1 of x d x"; "∑ᵢ xᵢ" -> "the sum over i of x i"
  "(a+b)/(c−d)" -> "a plus b, all over c minus d"; "√(x+1)" -> "the square root of x plus 1"
  "H₂SO₄(aq)" -> "H 2 S O 4 aqueous"; "Ca²⁺" -> "C A 2 plus"; "10 kΩ" -> "10 kilo-ohms"; "I₁" -> "I 1"
- A number in brackets at the end of an equation, like "(4.1)", is an equation number: say "equation 4.1".
- Text copied from PDFs can be jumbled: superscripts may appear as normal digits ("x2" may mean x squared) and fractions may be split. Use the context to read it the way the author meant.
- Spell acronyms letter by letter only where people say them that way (C G P A); otherwise say them as words.
- Output plain words only: no symbols, no markdown.
Return ONLY a JSON array of strings, the same length and order as the input array.`;

async function callGemini(env, parts, config) {
  const model = env.GEMINI_MODEL || 'gemini-flash-latest';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: config }),
  });
  if (!res.ok) {
    console.error('Gemini error', res.status, await res.text());
    return { ok: false, status: res.status };
  }
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
  if (!text) console.error('Gemini empty answer', JSON.stringify(data).slice(0, 500));
  return { ok: !!text, status: text ? 200 : 502, text };
}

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

    /* ----- Explain a diagram (Gemini) ----- */
    if (url.pathname === '/describe' && request.method === 'POST') {
      if (!env.GEMINI_API_KEY) return json({ error: 'AI is not set up yet' }, 500);

      let body;
      try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
      const image = String(body.image || '');
      const mime = ['image/jpeg', 'image/png'].includes(body.mime) ? body.mime : 'image/jpeg';
      if (!image) return json({ error: 'No image' }, 400);
      if (image.length > MAX_IMAGE_CHARS) return json({ error: 'Image too large' }, 413);

      const ai = await callGemini(env, [{ text: DESCRIBE_PROMPT }, { inline_data: { mime_type: mime, data: image } }], { temperature: 0.3 });
      if (!ai.ok) return json({ error: ai.status === 429 ? 'BUSY' : 'AI failed' }, ai.status === 429 ? 429 : 502);
      const text = ai.text
        .replace(/[*#_`]+/g, '')          // remove markdown symbols
        .replace(/^\s*[-•]\s+/gm, '')    // remove bullet dashes
        .replace(/\s*\n\s*/g, ' ')
        .trim();
      return json({ text });
    }

    /* ----- Read maths aloud (Gemini) ----- */
    if (url.pathname === '/speakmath' && request.method === 'POST') {
      if (!env.GEMINI_API_KEY) return json({ error: 'AI is not set up yet' }, 500);
      let body;
      try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
      const list = Array.isArray(body.sentences) ? body.sentences.slice(0, 40).map((x) => String(x).slice(0, 600)) : [];
      if (!list.length) return json({ error: 'No sentences' }, 400);

      const ai = await callGemini(env, [{ text: SPEAKMATH_PROMPT + '\n\nINPUT:\n' + JSON.stringify(list) }],
        { temperature: 0.1, responseMimeType: 'application/json' });
      if (!ai.ok) return json({ error: ai.status === 429 ? 'BUSY' : 'AI failed' }, ai.status === 429 ? 429 : 502);

      let spoken;
      try { spoken = JSON.parse(ai.text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { spoken = null; }
      if (!Array.isArray(spoken) || spoken.length !== list.length) return json({ error: 'AI answer was not usable' }, 502);
      return json({ spoken: spoken.map((x) => String(x).replace(/[*#_`]+/g, '').trim()) });
    }

    /* ----- Everything below uses YarnGPT ----- */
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

    return json({ error: 'Not found. Use GET /voices, POST /tts, POST /describe or POST /speakmath' }, 404);
  },
};
