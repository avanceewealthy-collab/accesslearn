/* =========================================================
   AccessLearn — Feature 1 (Upload & Read Aloud)
                + Feature 2 (Dyslexia-Friendly Mode)
   Step 2 changes: Nigerian online voices, PDF diagrams.
   ========================================================= */
(() => {
  'use strict';

  /* Online Nigerian voices (YarnGPT) — served by server/tts-worker.js on Cloudflare.
     After you create the Worker, paste its address here (no slash at the end): */
  const TTS_URL = 'https://accesslearn-tts.avanceewealthy.workers.dev';
  const workerReady = !TTS_URL.includes('YOUR-SUBDOMAIN');

  // Filled in from the Worker when the page loads; this is the fallback
  let cloudVoices = [{ id: '', label: 'Nigerian voice (online)' }];

  // AI diagram explanations: free uses per day on each device (Premium will remove the limit)
  const FREE_AI_PER_DAY = 3;

  // Turns symbols into words for the voice (see js/readable.js)
  const speakable = window.makeSpeakable || ((t) => t);
  const isMathy = window.isMathySentence || (() => false);
  const mathSpoken = new Map();   // sentence -> how the AI says it (maths only)
  const mathPending = new Set();
  const spokenText = (i) => mathSpoken.get(sentences[i]) || speakable(sentences[i]);

  const $ = (id) => document.getElementById(id);
  const els = {
    dyslexiaToggle: $('dyslexiaToggle'),
    textSmaller: $('textSmaller'),
    textLarger: $('textLarger'),
    dropzone: $('dropzone'),
    fileInput: $('fileInput'),
    diagramMode: $('diagramMode'),
    fileStatus: $('fileStatus'),
    pasteInput: $('pasteInput'),
    usePaste: $('usePaste'),
    prevBtn: $('prevBtn'),
    playBtn: $('playBtn'),
    stopBtn: $('stopBtn'),
    nextBtn: $('nextBtn'),
    voiceSelect: $('voiceSelect'),
    rateInput: $('rateInput'),
    rateValue: $('rateValue'),
    voiceNote: $('voiceNote'),
    reader: $('reader'),
  };

  /* ---------- Saved settings (remembered on this device) ---------- */
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('al_' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('al_' + key, JSON.stringify(value)); } catch { /* storage blocked */ }
    },
  };

  /* =======================================================
     FEATURE 2: DYSLEXIA-FRIENDLY MODE + TEXT SIZE
     ======================================================= */
  function setDyslexia(on) {
    document.body.classList.toggle('dyslexia', on);
    els.dyslexiaToggle.setAttribute('aria-pressed', String(on));
    store.set('dyslexia', on);
  }
  setDyslexia(store.get('dyslexia', false));
  els.dyslexiaToggle.addEventListener('click', () =>
    setDyslexia(!document.body.classList.contains('dyslexia')));

  let textScale = store.get('textScale', 1);
  function applyScale() {
    document.documentElement.style.setProperty('--text-scale', textScale);
    store.set('textScale', textScale);
  }
  applyScale();
  els.textSmaller.addEventListener('click', () => {
    textScale = Math.max(0.85, +(textScale - 0.15).toFixed(2));
    applyScale();
  });
  els.textLarger.addEventListener('click', () => {
    textScale = Math.min(1.75, +(textScale + 0.15).toFixed(2));
    applyScale();
  });

  /* =======================================================
     FEATURE 1A: READING THE FILE (text + diagrams)
     ======================================================= */
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  let pdfDoc = null;               // the open PDF (kept so we can draw pages)
  let pageInfos = [];              // [{ number, text, hasGraphics }]
  const pageImages = new Map();    // page number -> picture URL
  const explanations = new Map();  // page number -> AI explanation text
  let lastPages = [];              // what the reader is currently showing

  els.diagramMode.value = store.get('diagramMode', 'auto');

  function setStatus(message, isError = false) {
    els.fileStatus.textContent = message;
    els.fileStatus.classList.toggle('is-error', isError);
  }

  function clearDocument() {
    pageImages.forEach((url) => URL.revokeObjectURL(url));
    pageImages.clear();
    explanations.clear();
    if (pdfDoc) { pdfDoc.destroy(); pdfDoc = null; }
    pageInfos = [];
  }

  async function readPdf(file) {
    const data = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data }).promise;

    // Drawing commands that mean "this page has a picture or diagram"
    const O = pdfjsLib.OPS;
    const imageOps = new Set(
      [O.paintImageXObject, O.paintInlineImageXObject, O.paintImageMaskXObject, O.paintImageXObjectRepeat]
        .filter((op) => op !== undefined));

    for (let n = 1; n <= pdfDoc.numPages; n++) {
      setStatus(`Reading page ${n} of ${pdfDoc.numPages}…`);
      const page = await pdfDoc.getPage(n);

      // 1. Text
      const content = await page.getTextContent();
      const text = itemsToText(content.items);

      // 2. Pictures (photos, scanned images) and drawn diagrams (lots of lines/shapes)
      const ops = await page.getOperatorList();
      let images = 0;
      let shapes = 0;
      for (const fn of ops.fnArray) {
        if (imageOps.has(fn)) images++;
        else if (fn === O.constructPath) shapes++;
      }
      pageInfos.push({ number: n, text, hasGraphics: images > 0 || shapes >= 15 });
    }
  }

  /* Rebuilds a page's text from the pieces pdf.js gives us.
     Small raised text becomes a superscript (x²), small lowered text a subscript (I₁),
     and spaces are only added where there is a real gap on the page. */
  const SUP_MAP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', x: 'ˣ', y: 'ʸ' };
  const SUB_MAP = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ', i: 'ᵢ', j: 'ⱼ', r: 'ᵣ', u: 'ᵤ', v: 'ᵥ' };
  function toScript(str, map, mark) {
    const s = str.trim();
    const chars = [...s];
    return chars.every((c) => map[c]) ? chars.map((c) => map[c]).join('') : `${mark}{${s}}`;
  }

  function itemsToText(items) {
    let out = '';
    let base = null;     // size and height of normal text on this line
    let lastEnd = null;  // where the previous piece ended (x)
    let lastSize = 0;
    for (const item of items) {
      const str = item.str || '';
      const tr = item.transform || [1, 0, 0, 1, 0, 0];
      const size = Math.hypot(tr[2], tr[3]) || item.height || 10;
      const x = tr[4];
      const y = tr[5];
      if (!str) {
        if (item.hasEOL) { out += '\n'; base = null; lastEnd = null; }
        continue;
      }

      let piece = str;
      let script = false;
      if (base && str.trim() && str.trim().length <= 8 && size < base.size * 0.88) {
        const dy = y - base.y;
        if (dy > base.size * 0.15 && dy < base.size * 0.9) { piece = toScript(str, SUP_MAP, '^'); script = true; }
        else if (dy < -base.size * 0.06 && dy > -base.size * 0.7) { piece = toScript(str, SUB_MAP, '_'); script = true; }
      }
      if (!script) base = { y, size };

      if (out && !/\s$/.test(out) && !/^\s/.test(piece) && !script) {
        const gap = lastEnd == null ? Infinity : x - lastEnd;
        const big = Math.max(lastSize, size);
        if (lastEnd == null || gap > big * 0.12 || gap < -big * 2) out += ' ';
      }
      out += piece;
      lastEnd = item.width ? x + item.width : null;
      lastSize = size;
      if (item.hasEOL) { out += '\n'; base = null; lastEnd = null; }
    }
    return out;
  }

  // Draws a PDF page as a picture (only when needed, then remembered)
  async function getPageImage(n) {
    if (pageImages.has(n)) return pageImages.get(n);
    const page = await pdfDoc.getPage(n);
    const viewport = page.getViewport({ scale: 1.6 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';            // white paper (otherwise JPEG turns black)
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    const url = URL.createObjectURL(blob);
    pageImages.set(n, url);
    return url;
  }

  // Decides which pages get a picture, then builds the reader
  async function buildReader() {
    const mode = els.diagramMode.value;
    const pages = [];
    for (const info of pageInfos) {
      let image = null;
      const noText = !info.text.trim();
      const wantImage = pdfDoc && (mode === 'all' || (mode === 'auto' && (info.hasGraphics || noText)));
      if (wantImage) {
        setStatus(`Preparing picture of page ${info.number}…`);
        image = await getPageImage(info.number);
      }
      pages.push({ ...info, image });
    }
    renderReader(pages);
    return pages.filter((p) => p.image).length;
  }

  async function handleFile(file) {
    if (!file) return;
    stopReading();
    clearDocument();
    try {
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        if (!window.pdfjsLib) throw new Error('The PDF reader could not load. Check your internet connection and try again.');
        await readPdf(file);
      } else if (file.type.startsWith('text/') || /\.txt$/i.test(file.name)) {
        pageInfos = [{ number: null, text: await file.text(), hasGraphics: false }];
      } else {
        throw new Error('Please choose a PDF or a .txt file.');
      }

      const pictures = await buildReader();
      if (!sentences.length && !pictures) throw new Error('No text or pictures found in this file.');

      const extra = pictures ? ` ${pictures} page${pictures > 1 ? 's' : ''} with diagrams or pictures shown.` : '';
      setStatus(`✓ Loaded "${file.name}".${extra} Press Play to listen.`);
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Something went wrong reading that file.', true);
    }
  }

  els.fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

  // Drag and drop
  ['dragenter', 'dragover'].forEach((type) =>
    els.dropzone.addEventListener(type, (e) => {
      e.preventDefault();
      els.dropzone.classList.add('is-dragging');
    }));
  ['dragleave', 'drop'].forEach((type) =>
    els.dropzone.addEventListener(type, (e) => {
      e.preventDefault();
      els.dropzone.classList.remove('is-dragging');
    }));
  els.dropzone.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));

  els.usePaste.addEventListener('click', async () => {
    const text = els.pasteInput.value;
    if (!text.trim()) { setStatus('Paste some text first.', true); return; }
    stopReading();
    clearDocument();
    pageInfos = [{ number: null, text, hasGraphics: false }];
    await buildReader();
    setStatus('✓ Text loaded. Press Play to listen.');
  });

  els.diagramMode.addEventListener('change', async () => {
    store.set('diagramMode', els.diagramMode.value);
    if (!pageInfos.length) return;
    stopReading();
    const pictures = await buildReader();
    setStatus(`✓ Updated. ${pictures} page picture${pictures === 1 ? '' : 's'} shown.`);
  });

  /* =======================================================
     FEATURE 1B: SHOWING THE TEXT AS CLICKABLE SENTENCES
     ======================================================= */
  let sentences = [];      // flat list of sentence strings
  let sentenceEls = [];    // matching <span> elements

  // Long chunks (e.g. bullet lists with no full stops) are split so the
  // voice doesn't cut out — some browsers stop speaking after ~15 seconds.
  function chunkLong(sentence, maxWords = 35) {
    const words = sentence.split(' ');
    if (words.length <= maxWords) return [sentence];
    const parts = [];
    for (let i = 0; i < words.length; i += maxWords) parts.push(words.slice(i, i + maxWords).join(' '));
    return parts;
  }

  // Full stops that do NOT end a sentence (Dr. Okafor, 3.5, e.g., U.S.A.)
  const DOT = '\u2024'; // placeholder, turned back into "." after splitting
  function protectDots(text) {
    return text
      .replace(/\.{2,}/g, (m) => DOT.repeat(m.length))          // ...... leaders and ellipses
      .replace(/(\d)\.(\d)/g, `$1${DOT}$2`)
      .replace(/\b(?:[A-Za-z]\.){2,}/g, (m) => m.replace(/\./g, DOT))
      .replace(/\b(Dr|Prof|Engr|Mr|Mrs|Ms|Dept|Univ|Govt|Assoc|Fig|Eq|No|vs|approx|cf|viz|al|pp|St|Mt|Jan|Feb|Aug|Sept|Oct|Nov|Dec)\.(?=\s)/g, `$1${DOT}`);
  }

  function splitIntoParagraphs(text) {
    return protectDots(text)
      .replace(/\r/g, '')
      .replace(/([a-z])-[ \t]*\n[ \t]*([a-z])/g, '$1$2')
      .replace(/[ \t]+/g, ' ')
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
      .filter(Boolean)
      .map((p) =>
        (p.match(/[^.!?]+[.!?]*["')\]]*\s*/g) || [p])
          .map((s) => s.trim().split(DOT).join('.'))
          .filter(Boolean)
          .flatMap((s) => chunkLong(s)));
  }

  function addSentence(parent, text, explainPage) {
    const span = document.createElement('span');
    span.className = 'sentence';
    if (explainPage) span.dataset.explainPage = explainPage;
    span.textContent = text + ' ';
    span.dataset.index = sentences.length;
    sentences.push(text);
    sentenceEls.push(span);
    parent.appendChild(span);
  }

  function renderReader(pages) {
    lastPages = pages;
    clearAudioCache();
    sentences = [];
    sentenceEls = [];
    els.reader.innerHTML = '';

    pages.forEach((pg) => {
      splitIntoParagraphs(pg.text).forEach((para) => {
        const p = document.createElement('p');
        para.forEach((s) => addSentence(p, s));
        els.reader.appendChild(p);
      });

      if (pg.image) {
        // A spoken note, so students who can't see the page know a diagram is there
        const note = document.createElement('p');
        note.className = 'figure-note';
        addSentence(note, pg.text.trim()
          ? `Page ${pg.number} has a diagram or picture, shown below.`
          : `Page ${pg.number} has no readable text. It may be a scanned page or a picture, shown below.`);
        if (!explanations.has(pg.number)) {
          addSentence(note, 'Press the Explain button under it to hear what it shows.');
        }
        els.reader.appendChild(note);

        const fig = document.createElement('figure');
        fig.className = 'page-figure';
        const link = document.createElement('a');
        link.href = pg.image;
        link.target = '_blank';
        link.rel = 'noopener';
        const img = document.createElement('img');
        img.src = pg.image;
        img.loading = 'lazy';
        img.alt = `Page ${pg.number} of the original PDF, including its diagrams or pictures.`;
        const cap = document.createElement('figcaption');
        cap.textContent = `Page ${pg.number} — tap to open full size`;
        link.appendChild(img);
        fig.append(link, cap);
        els.reader.appendChild(fig);

        if (explanations.has(pg.number)) {
          // The AI explanation, shown and read aloud like the rest of the note
          const box = document.createElement('div');
          box.className = 'ai-explain';
          const title = document.createElement('p');
          title.className = 'ai-explain-title';
          addSentence(title, `Explanation of the diagram on page ${pg.number}.`, pg.number);
          box.appendChild(title);
          splitIntoParagraphs(explanations.get(pg.number)).forEach((para) => {
            const p = document.createElement('p');
            para.forEach((s) => addSentence(p, s, pg.number));
            box.appendChild(p);
          });
          const tag = document.createElement('p');
          tag.className = 'ai-explain-note';
          tag.textContent = 'Explained by AI. It can make mistakes, so check important details with your lecturer.';
          box.appendChild(tag);
          els.reader.appendChild(box);
        } else if (pdfDoc) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn explain-btn';
          btn.dataset.explain = pg.number;
          btn.textContent = '✨ Explain this diagram';
          const msg = document.createElement('p');
          msg.className = 'explain-msg';
          msg.setAttribute('role', 'status');
          const wrap = document.createElement('div');
          wrap.className = 'explain-row';
          wrap.append(btn, msg);
          els.reader.appendChild(wrap);
        }
      }
    });

    if (!els.reader.children.length) {
      els.reader.innerHTML = '<p class="placeholder">Your note will appear here.</p>';
    }
    improveMaths();
    current = 0;
    updateButtons();
  }

  // Click a sentence to start reading from it
  els.reader.addEventListener('click', (e) => {
    const explainBtn = e.target.closest('.explain-btn');
    if (explainBtn) { explainPage(Number(explainBtn.dataset.explain), explainBtn); return; }
    const span = e.target.closest('.sentence');
    if (!span) return;
    playFrom(Number(span.dataset.index));
  });

  /* =======================================================
     FEATURE 3 (PREVIEW): AI EXPLAINS DIAGRAMS
     ======================================================= */
  const today = () => new Date().toISOString().slice(0, 10);
  function aiUsesToday() {
    const u = store.get('aiUses', null);
    return u && u.date === today() ? u.count : 0;
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function explainPage(n, btn) {
    const msg = btn.parentElement.querySelector('.explain-msg');
    const label = btn.textContent;

    if (!workerReady) { msg.textContent = 'The AI service is not connected yet.'; return; }
    const used = aiUsesToday();
    if (used >= FREE_AI_PER_DAY) {
      msg.textContent = `You've used your ${FREE_AI_PER_DAY} free diagram explanations for today. ` +
        'Come back tomorrow, or upgrade to Premium (coming soon) for unlimited explanations.';
      return;
    }

    btn.disabled = true;
    btn.textContent = '✨ Explaining… (a few seconds)';
    msg.textContent = '';
    try {
      const image = await getPageImage(n);
      const blob = await (await fetch(image)).blob();
      const res = await fetch(TTS_URL + '/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await blobToBase64(blob), mime: blob.type || 'image/jpeg' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.text) throw new Error(data.error || 'AI error ' + res.status);

      explanations.set(n, data.text);
      store.set('aiUses', { date: today(), count: used + 1 });

      // Show the explanation and read it out straight away
      stopReading();
      renderReader(lastPages);
      const first = sentenceEls.findIndex((el) => el.dataset.explainPage === String(n));
      if (first >= 0) playFrom(first);
      const left = FREE_AI_PER_DAY - used - 1;
      setStatus(`✓ Diagram on page ${n} explained. ${left} free explanation${left === 1 ? '' : 's'} left today.`);
    } catch (err) {
      console.warn(err);
      btn.disabled = false;
      btn.textContent = label;
      msg.textContent = err.message === 'BUSY'
        ? 'The AI is busy right now. Please try again in a minute.'
        : "Sorry, we couldn't explain this diagram right now. Check your internet and try again.";
    }
  }

  /* =======================================================
     FEATURE 1C: READ ALOUD
     Two kinds of voice:
       - "cloud:..."  online Nigerian voices from YarnGPT (best, needs internet)
       - "device:..." voices built into the student's phone/browser (free, offline)
     ======================================================= */
  const synth = window.speechSynthesis || null;
  const audio = new Audio();
  audio.preservesPitch = true;
  let deviceVoices = [];
  let current = 0;
  let isPlaying = false;
  let runId = 0;        // stops old speech from continuing after Stop/skip
  let audioRun = 0;     // which run the <audio> element belongs to
  const audioCache = new Map(); // "voice|sentence" -> Promise<audio URL>

  const isNigerian = (v) => /en[-_]NG/i.test(v.lang) || /nigeria/i.test(v.name);
  const voiceRank = (v) => (isNigerian(v) ? 0 : /en[-_]GB/i.test(v.lang) ? 1 : 2);
  const isCloud = () => els.voiceSelect.value.startsWith('cloud:');

  function loadVoices() {
    deviceVoices = synth
      ? synth.getVoices()
        .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
        .sort((a, b) => voiceRank(a) - voiceRank(b))
      : [];

    const firstCloud = 'cloud:' + cloudVoices[0].id;
    const previous = els.voiceSelect.value || store.get('voice', firstCloud);
    els.voiceSelect.innerHTML = '';

    const cloudGroup = document.createElement('optgroup');
    cloudGroup.label = 'Nigerian voices — best quality (needs internet)';
    cloudVoices.forEach((v) => cloudGroup.appendChild(new Option('🇳🇬 ' + v.label, 'cloud:' + v.id)));
    els.voiceSelect.appendChild(cloudGroup);

    if (deviceVoices.length) {
      const deviceGroup = document.createElement('optgroup');
      deviceGroup.label = 'Voices on this device (free, works offline)';
      deviceVoices.forEach((v) =>
        deviceGroup.appendChild(new Option(`${isNigerian(v) ? '🇳🇬 ' : ''}${v.name} (${v.lang})`, 'device:' + v.name)));
      els.voiceSelect.appendChild(deviceGroup);
    }

    const exists = [...els.voiceSelect.options].some((o) => o.value === previous);
    els.voiceSelect.value = exists ? previous : firstCloud;
    updateVoiceNote();
  }

  function updateVoiceNote(message) {
    if (message) { els.voiceNote.textContent = message; return; }
    if (isCloud()) {
      els.voiceNote.textContent = 'Online Nigerian voice. Needs internet and uses a little data.';
    } else if (deviceVoices.some(isNigerian)) {
      els.voiceNote.textContent = '✓ Device voice. Works offline.';
    } else {
      els.voiceNote.textContent = 'Device voice (works offline). For a Nigerian accent, choose a voice from the Nigerian list above.';
    }
  }

  // Ask the Worker which Nigerian voices YarnGPT offers right now
  async function loadCloudVoices() {
    if (!workerReady) return;
    try {
      const res = await fetch(TTS_URL + '/voices');
      if (!res.ok) throw new Error('voices ' + res.status);
      const data = await res.json();
      if (Array.isArray(data.voices) && data.voices.length) {
        cloudVoices = data.voices.map((v) => ({ id: v.id, label: v.label }));
        loadVoices();
      }
    } catch (err) {
      console.warn('Could not load Nigerian voices:', err);
    }
  }

  loadVoices();
  loadCloudVoices();
  if (synth) synth.addEventListener('voiceschanged', loadVoices);

  function highlight(i) {
    sentenceEls.forEach((el) => el.classList.remove('is-reading'));
    const el = sentenceEls[i];
    if (!el) return;
    el.classList.add('is-reading');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function silence() {
    if (synth) synth.cancel();
    audio.pause();
  }

  function speak(i) {
    const myRun = ++runId;
    silence();
    i = Math.max(0, i);
    if (i >= sentences.length) { finish(); return; }
    current = i;
    highlight(i);
    updateButtons();
    if (isCloud()) speakCloud(i, myRun);
    else speakDevice(i, myRun);
  }

  /* ----- Device voice (Web Speech API) ----- */
  function speakDevice(i, myRun) {
    if (!synth) {
      updateVoiceNote('This browser has no built-in voices. Please choose a Nigerian voice.');
      pauseReading();
      return;
    }
    const u = new SpeechSynthesisUtterance(spokenText(i));
    const name = els.voiceSelect.value.replace(/^device:/, '');
    const voice = deviceVoices.find((v) => v.name === name);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.rate = parseFloat(els.rateInput.value);
    u.onend = () => { if (isPlaying && myRun === runId) speak(i + 1); };
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      console.warn('Speech error:', e.error);
      if (isPlaying && myRun === runId) speak(i + 1);
    };
    synth.speak(u);
  }

  /* ----- Online Nigerian voice ----- */
  function fetchAudio(i) {
    const voice = els.voiceSelect.value.replace(/^cloud:/, '');
    const key = voice + '|' + i;
    if (!workerReady) {
      return Promise.reject(new Error('Worker address not added to app.js yet'));
    }
    if (!audioCache.has(key)) {
      const request = fetch(TTS_URL + '/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText(i), voice }),
      }).then(async (res) => {
        const type = res.headers.get('content-type') || '';
        if (res.status === 402) throw new Error('OUT_OF_CREDITS');
        if (!res.ok || !type.includes('audio')) throw new Error(`Voice service error (${res.status})`);
        return URL.createObjectURL(await res.blob());
      });
      request.catch(() => audioCache.delete(key)); // allow a retry later
      audioCache.set(key, request);
    }
    return audioCache.get(key);
  }

  async function speakCloud(i, myRun) {
    try {
      const url = await fetchAudio(i);
      if (myRun !== runId) return;              // student pressed something else meanwhile
      audioRun = myRun;
      audio.src = url;
      audio.playbackRate = parseFloat(els.rateInput.value);
      await audio.play();
      if (i + 1 < sentences.length) fetchAudio(i + 1).catch(() => {}); // get the next one ready
    } catch (err) {
      if (myRun !== runId) return;
      console.warn(err);
      // Fall back to a device voice so the student is never left in silence
      if (synth && deviceVoices.length) {
        els.voiceSelect.value = 'device:' + deviceVoices[0].name;
        updateVoiceNote(err.message === 'OUT_OF_CREDITS'
          ? 'The Nigerian voice has used up its credits for now, so a device voice is reading instead.'
          : 'The online Nigerian voice is not available right now (no internet, or not set up yet), so a device voice is reading instead.');
        speakDevice(i, myRun);
      } else {
        updateVoiceNote('The online Nigerian voice is not available right now. Check your internet connection.');
        pauseReading();
      }
    }
  }

  audio.addEventListener('ended', () => {
    if (isPlaying && audioRun === runId) speak(current + 1);
  });

  /* AI maths reading: sends only maths-heavy sentences, 40 at a time, in the background.
     If the AI isn't set up, busy or offline, the rules in readable.js are used instead. */
  let mathRun = 0;
  async function improveMaths() {
    if (!workerReady) return;
    const run = ++mathRun;
    const todo = [...new Set(sentences)]
      .filter((s) => s.length <= 600 && isMathy(s) && !mathSpoken.has(s) && !mathPending.has(s))
      .slice(0, 400);
    for (let b = 0; b < todo.length && run === mathRun; b += 40) {
      const batch = todo.slice(b, b + 40);
      batch.forEach((s) => mathPending.add(s));
      let res = null;
      try {
        for (let attempt = 0; attempt < 2; attempt++) {
          res = await fetch(TTS_URL + '/speakmath', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sentences: batch }),
          });
          if (res.status === 429 && attempt === 0) { await new Promise((r) => setTimeout(r, 20000)); continue; }
          break;
        }
        if (!res || !res.ok) return;                      // AI not available: keep using the rules
        const data = await res.json().catch(() => ({}));
        if (!Array.isArray(data.spoken) || data.spoken.length !== batch.length) return;
        batch.forEach((s, k) => {
          const said = String(data.spoken[k] || '').trim();
          if (said) mathSpoken.set(s, speakable(said));
        });
        sentences.forEach((s, i) => { if (batch.includes(s) && i !== current) dropAudio(i); });
      } catch (err) {
        console.warn('Maths reading AI unavailable:', err);
        return;
      } finally {
        batch.forEach((s) => mathPending.delete(s));
      }
    }
  }

  function dropAudio(i) {
    for (const key of [...audioCache.keys()]) {
      if (key.endsWith('|' + i)) {
        audioCache.get(key).then((url) => URL.revokeObjectURL(url)).catch(() => {});
        audioCache.delete(key);
      }
    }
  }

  function clearAudioCache() {
    audioCache.forEach((p) => p.then((url) => URL.revokeObjectURL(url)).catch(() => {}));
    audioCache.clear();
  }

  /* ----- Controls ----- */
  function playFrom(i) {
    if (!sentences.length) return;
    isPlaying = true;
    speak(Math.max(0, Math.min(i, sentences.length - 1)));
  }

  // "Pause" stops and remembers the sentence; Play restarts that sentence.
  // This works on every browser (speechSynthesis.pause() is unreliable on Android).
  function pauseReading() {
    isPlaying = false;
    runId++;
    silence();
    updateButtons();
  }

  function stopReading() {
    isPlaying = false;
    runId++;
    silence();
    current = 0;
    sentenceEls.forEach((el) => el.classList.remove('is-reading'));
    updateButtons();
  }

  function finish() {
    isPlaying = false;
    current = 0;
    sentenceEls.forEach((el) => el.classList.remove('is-reading'));
    updateButtons();
  }

  function updateButtons() {
    const hasText = sentences.length > 0;
    [els.playBtn, els.stopBtn, els.prevBtn, els.nextBtn].forEach((b) => { b.disabled = !hasText; });
    els.playBtn.textContent = isPlaying ? '❚❚ Pause' : '▶ Play';
  }

  els.playBtn.addEventListener('click', () => (isPlaying ? pauseReading() : playFrom(current)));
  els.stopBtn.addEventListener('click', stopReading);
  els.prevBtn.addEventListener('click', () => playFrom(current - 1));
  els.nextBtn.addEventListener('click', () => playFrom(current + 1));

  // Speed
  els.rateInput.value = store.get('rate', 1);
  const showRate = () => { els.rateValue.textContent = parseFloat(els.rateInput.value).toFixed(1) + '×'; };
  showRate();
  els.rateInput.addEventListener('input', () => {
    showRate();
    audio.playbackRate = parseFloat(els.rateInput.value); // online voice changes speed instantly
  });
  els.rateInput.addEventListener('change', () => {
    store.set('rate', parseFloat(els.rateInput.value));
    if (isPlaying && !isCloud()) speak(current); // device voice must restart the sentence
  });

  // Voice
  els.voiceSelect.addEventListener('change', () => {
    store.set('voice', els.voiceSelect.value);
    updateVoiceNote();
    if (isPlaying) speak(current);
  });

  window.addEventListener('beforeunload', silence);

  updateButtons();
})();
