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
- **AI diagram explanations** → Google Gemini API (free tier, no card needed), called
  through the same Cloudflare Worker.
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


## 2b. Add AI diagram explanations (Google Gemini)

1. Go to https://aistudio.google.com and sign in with your Gmail.
2. Click **Get API key → Create API key**. Copy it into Notepad (keep it private).
3. In Cloudflare, open the Worker → **Edit code** → replace everything with the new
   `server/tts-worker.js` → **Deploy**.
4. Worker **Settings → Variables and Secrets → + Add**:
   `GEMINI_API_KEY` = your key, with **Secret ticked**. Deploy.

Each student gets **3 free diagram explanations per day** on their device
(change `FREE_AI_PER_DAY` near the top of `js/app.js`). When we add accounts and
Paystack, Premium students will get unlimited explanations.

Note: on Gemini's free tier, Google may use what you send to improve its products.
That's fine for lecture notes, but don't let students upload private documents for
explanation. Moving to Gemini's paid tier later removes this.

## How the site reads notes aloud

Three layers work together so notes sound the way a coursemate would read them:

1. **PDF reading** (`js/app.js`, `itemsToText`): rebuilds each page's text and recovers
   superscripts and subscripts from their position on the page (so x² isn't read as "x2"),
   fixes spacing and joins words split by a hyphen at the end of a line.
2. **Rules** (`js/readable.js`): free and instant. Turns symbols, maths, units, chemistry,
   money, dates, Roman numerals, titles, abbreviations and ~300 acronyms into words.
   The text on screen never changes.
3. **AI for maths** (Worker `/speakmath`, Gemini): in the background, sentences that
   look like maths are sent (40 at a time) to the AI, which writes them out exactly as a
   lecturer would say them. If the AI isn't set up, busy or offline, the rules are used.

To add an acronym, abbreviation or symbol, add a line to the matching list at the top of
`js/readable.js`. Then check nothing broke by running, in the VS Code terminal:

```
node tests/readable.test.js
```

You can add your own examples to `tests/readable.test.js` too.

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
