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
- **Nigerian voice** → a free Cloudflare Worker. GitHub Pages can't run server code,
  and the Azure key must never be in `app.js` (anyone could copy it from your live site
  and use up your quota). The Worker holds the key and sends back audio.
- **Forms** (contact, waitlist, feedback) → Formspree, as you already use.

## 1. Get your Azure Speech key

Free tier: 0.5 million characters of speech per month (roughly 200 pages of notes).

1. Create a free account at https://azure.microsoft.com/free
   (Azure asks for a card to verify you; if your naira card is declined, try a dollar card).
2. In the Azure portal, search **Speech service** → **Create**.
   - Pricing tier: **Free F0**
   - Region: **West Europe** (or another region close to Nigeria)
3. Open the resource → **Keys and Endpoint**. Copy **KEY 1** and the **Location/Region**
   (e.g. `westeurope`).

## 2. Create the Cloudflare Worker (no coding tools needed)

1. Sign up free at https://dash.cloudflare.com
2. Go to **Workers & Pages → Create → Create Worker**. Name it `accesslearn-tts` → **Deploy**.
3. Click **Edit code**, delete everything, paste the whole of `server/tts-worker.js`,
   then **Deploy**.
4. Go to the Worker's **Settings → Variables and Secrets** and add:
   | Name | Type | Value |
   |---|---|---|
   | `AZURE_SPEECH_KEY` | Secret | your KEY 1 |
   | `AZURE_SPEECH_REGION` | Text | e.g. `westeurope` |
   | `ALLOWED_ORIGINS` | Text | `https://YOURNAME.github.io,http://127.0.0.1:5500` |

   `ALLOWED_ORIGINS` is the list of sites allowed to use your voice: your GitHub Pages
   address (just `https://YOURNAME.github.io` — no repo name or slash at the end) plus
   VS Code Live Server for testing. Add your own domain here later if you buy one.
5. Copy the Worker's address (looks like `https://accesslearn-tts.YOURNAME.workers.dev`).
6. In `js/app.js`, near the top, replace the `TTS_URL` value with that address.

Now Ezinne and Abeo work both on Live Server and on your live site.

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
person could still call it directly. That's fine for now (the free tier simply stops
when it runs out). When we add student accounts and subscriptions, the Worker will
also check that the person is logged in.
