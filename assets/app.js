/* Kalimati — shared behaviour: speech, progress, nav, helpers */
(function () {
  const K = window.KAL || {};
  const store = {
    key: 'kalimati.v1',
    read() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
    write(o) { try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) {} },
    patch(p) { const o = this.read(); Object.assign(o, p); this.write(o); return o; }
  };

  /* ---- speech ---- */
  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    const want = (lang || 'ar-SA').toLowerCase();
    const ar = voices.filter(v => (v.lang || '').toLowerCase().startsWith('ar'));
    if (!ar.length) return null;
    return ar.find(v => v.lang.toLowerCase().replace('_', '-') === want)
        || ar.find(v => v.lang.toLowerCase().startsWith(want.slice(0, 2)) && v.lang.toLowerCase().includes(want.split('-')[1] || ''))
        || ar[0];
  }
  function speak(text, opts) {
    opts = opts || {};
    if (!window.speechSynthesis) { toast('This browser cannot speak. Try Chrome, Safari or Edge.'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang || 'ar-SA';
    u.rate = opts.rate || 0.85;
    u.pitch = 1;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
    return u;
  }
  function hasArabicVoice() { return !!pickVoice('ar-SA'); }


  /* ---- twemoji artwork (bundled, CC-BY 4.0) ---- */
  function emojiSrc(ch){
    const cps=[...ch].filter(c=>c.codePointAt(0)!==0xfe0f).map(c=>c.codePointAt(0).toString(16));
    return 'assets/emoji/'+cps.join('-')+'.svg';
  }
  function emojiBox(ch, cls){
    const c = cls || 'em';
    return '<span class="emwrap ' + c + '" aria-hidden="true"><span class="fb">' + ch + '</span>' +
           '<img src="' + emojiSrc(ch) + '" alt="" loading="lazy" onload="this.parentNode.classList.add(\'has-img\')"></span>';
  }

  /* ---- toast ---- */
  let toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(10px);background:#16202b;color:#fffdf8;padding:11px 18px;border-radius:999px;font-size:14px;z-index:99;opacity:0;transition:.25s;box-shadow:0 12px 30px -12px rgba(0,0,0,.5);max-width:90vw;text-align:center';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    requestAnimationFrame(() => { toastEl.style.opacity = '1'; toastEl.style.transform = 'translateX(-50%) translateY(0)'; });
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.opacity = '0'; toastEl.style.transform = 'translateX(-50%) translateY(10px)'; }, 2600);
  }

  /* ---- progress ---- */
  const TOTAL_WORDS = (K.words || []).length || 50;
  function learnedSet() { const d = store.read(); return new Set(d.learned || []); }
  function markLearned(ar, on) {
    const s = learnedSet();
    if (on === false) s.delete(ar); else s.add(ar);
    const d = store.patch({ learned: [...s] });
    d.learned = [...s];
    touchStreak();
    return d;
  }
  function touchStreak() {
    const d = store.read();
    const today = new Date().toISOString().slice(0, 10);
    const days = new Set(d.days || []);
    days.add(today);
    store.patch({ days: [...days] });
  }
  function streak() {
    const days = new Set(store.read().days || []);
    let n = 0; const d = new Date();
    for (;;) {
      const key = d.toISOString().slice(0, 10);
      if (days.has(key)) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
  }
  function renderProgress() {
    document.querySelectorAll('[data-progress]').forEach(el => {
      const n = learnedSet().size;
      el.querySelector('[data-count]') && (el.querySelector('[data-count]').textContent = n + ' / ' + TOTAL_WORDS);
      const m = el.querySelector('.meter i');
      if (m) m.style.width = Math.round(100 * n / TOTAL_WORDS) + '%';
    });
    document.querySelectorAll('[data-streak]').forEach(el => { el.textContent = streak(); });
  }

  /* ---- boot ---- */
  function boot() {
    document.querySelectorAll('nav.main a').forEach(a => {
      if (a.getAttribute('href') && location.pathname.endsWith(a.getAttribute('href'))) a.setAttribute('aria-current', 'page');
    });
    document.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        speak(btn.getAttribute('data-speak'), { lang: btn.getAttribute('data-lang') || 'ar-SA' });
      });
    });
    renderProgress();
  }
  document.addEventListener('DOMContentLoaded', boot);

  window.KALX = { speak, hasArabicVoice, emojiSrc, emojiBox, toast, store, markLearned, learnedSet, renderProgress, TOTAL_WORDS, streak };
})();
