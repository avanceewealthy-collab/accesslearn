/* =========================================================
   AccessLearn — Nigerian voice (Cloudflare Worker)
   Paste this whole file into a Cloudflare Worker.
   Your website (on GitHub Pages) sends a sentence here, and
   this sends back MP3 audio in a Nigerian voice from Azure.
   The Azure key is stored as a Worker secret — never in app.js.

   Worker settings → Variables and Secrets:
     AZURE_SPEECH_KEY     (Secret)  your Azure Speech key
     AZURE_SPEECH_REGION  (Text)    e.g. westeurope
     ALLOWED_ORIGINS      (Text)    sites allowed to use the voice, comma-separated, e.g.
                                    https://yourname.github.io,http://127.0.0.1:5500
   ========================================================= */

const VOICES = new Set(['en-NG-EzinneNeural', 'en-NG-AbeoNeural']);
const MAX_CHARS = 1000; // one sentence at a time

const escapeXml = (s) =>
  s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

function corsFor(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.length === 0 || allowed.includes(origin);
  return {
    ok,
    headers: {
      'Access-Control-Allow-Origin': ok ? (origin || '*') : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const { ok, headers } = corsFor(origin, env);
    const reply = (msg, status) => new Response(msg, { status, headers });

    if (request.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers });
    if (!ok) return reply('Forbidden', 403);
    if (request.method !== 'POST') return reply('AccessLearn voice service is running.', 405);

    if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) return reply('Voice service is not set up yet', 500);

    let body;
    try { body = await request.json(); } catch { return reply('Bad request', 400); }

    const text = String(body.text || '').trim();
    const voice = VOICES.has(body.voice) ? body.voice : 'en-NG-EzinneNeural';
    if (!text) return reply('No text', 400);
    if (text.length > MAX_CHARS) return reply('Text too long', 413);

    const ssml =
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-NG">` +
      `<voice name="${voice}">${escapeXml(text)}</voice></speak>`;

    const azure = await fetch(`https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'AccessLearn',
      },
      body: ssml,
    });

    if (!azure.ok) {
      console.error('Azure TTS error', azure.status, await azure.text());
      return reply('Voice service failed', 502);
    }

    return new Response(azure.body, {
      status: 200,
      headers: { ...headers, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' },
    });
  },
};
