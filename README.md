# AccessLearn

An accessible learning website for Nigerian university students.

## Project structure

```
index.html              the page
css/styles.css          all styling (incl. dyslexia mode)
js/app.js               all front-end features
fonts/                  put OpenDyslexic font files here
server/tts-worker.js    Nigerian voice service — runs on Cloudflare, NOT on GitHub Pages
```

## How it's hosted

- **Website** → GitHub Pages (free, no badge).
- **Nigerian voice** → YarnGPT (yarngpt.ai), a Nigerian text-to-speech service.
  It pays with Visa, Mastercard, **Verve** or bank transfer via Paystack, and also
  speaks Pidgin, Yoruba, Igbo and Hausa.
- **Voice server** → a free Cloudflare Worker. GitHub Pages can't run server code, and
  the YarnGPT key must never be in `app.js` (anyone could copy it from your live site
  and spend your credits). The Worker holds the key and sends back audio.
- **Forms** (contact, waitlist, feedback) → Formspree.

## 1. Get your YarnGPT API key

1. Sign up free at https://yarngpt.ai (use avanceewealthy@gmail.com).
2. Open your **Account** page → create an **API key**. It starts with `sk_live_`.
   The full key is shown **only once** — copy it into Notepad straight away.
3. Check **Plans & credits** to see how many credits you have. Top up with your
   Verve card or bank transfer when you need more.

Keep the key private: don't paste it in chat, WhatsApp, or any file in this project.

## 2. Create the Cloudflare Worker (no coding tools needed)

1. Sign up free at https://dash.cloudflare.com
2. Go to **Workers & Pages → Create → Create Worker**. Name it `accesslearn-tts` → **Deploy**.
3. Click **Edit code**, delete everything, paste the whole of `server/tts-worker.js`,
   then **Deploy**.
4. Go to the Worker's **Settings → Variables and Secrets** and add:
   | Name | Type | Value |
   |---|---|---|
   | `YARNGPT_API_KEY` | Secret | your `sk_live_…` key |
   | `ALLOWED_ORIGINS` | Text | `https://avanceewealthy-collab.github.io,http://127.0.0.1:5500` |
5. Copy the Worker's address (looks like `https://accesslearn-tts.YOURNAME.workers.dev`).
   Test it: open that address + `/voices` in your browser — you should see a list of voices.
   (If it says "Forbidden", that's fine — it means the protection works; the site itself
   will still be allowed.)
6. In `js/app.js`, near the top, replace the `TTS_URL` value with the Worker address
   (no slash at the end).

The Nigerian voices then appear at the top of the voice list on your site.

## 3. Put the site live on GitHub Pages

1. Push the project to a GitHub repo.
2. Repo → **Settings → Pages** → Source: **Deploy from a branch** → `main` / `(root)` → Save.
3. Your site appears at `https://YOURNAME.github.io/REPO-NAME/`.

## Diagrams in PDFs

Pages that contain pictures, drawn diagrams or scanned images are shown as a picture
of the original page under that page's text, with a spoken note
("Page 3 has a diagram or picture, shown below."). Students can tap the picture to
open it full size. The setting under the upload box lets them choose: only pages with
diagrams (default), every page, or text only.

## Security note

`ALLOWED_ORIGINS` stops other websites from using your voice service, but a determined
person could still call it directly. That's fine for now (YarnGPT simply stops when
credits run out, and the site falls back to a device voice). When we add student accounts and subscriptions, the Worker will
also check that the person is logged in.
