  <script>
  (() => {
    "use strict";
    // ---- language: Korean / English (settings → 언어 / Language; saved separately so it applies before anything else) ----
    const LANG = (() => { try { const v = localStorage.getItem("starlightLang"); if (v === "ko" || v === "en") return v; } catch (_) {} return /^ko/i.test(navigator.language || "") ? "ko" : "en"; })();
    const I18N = window.I18N_EN || {}, EN = I18N.ui || {};
    const L = (s, ...v) => {
      if (Array.isArray(s) && s.raw) {
        let key = s[0]; for (let i = 1; i < s.length; i++) key += "{" + (i - 1) + "}" + s[i];
        const t = LANG === "en" && EN[key] != null ? EN[key] : key;
        return t.replace(/\{(\d+)\}/g, (_, i) => v[+i]);
      }
      return LANG === "en" && EN[s] != null ? EN[s] : s;
    };
    document.documentElement.lang = LANG;
    const KIND_EN = I18N.kinds || {}, LANG_EN = I18N.langs || {}, CARD_EN = I18N.cardDesc || {}, FACT_EN = I18N.facts || {};
    const kindL = (k) => LANG === "en" ? (KIND_EN[k] || k) : k;
    // card display: Korean-named cards show their romanized/English name in English mode
    const cardName = (c) => LANG === "en" && /[가-힣]/.test(c[0]) ? (c[1] || c[0]) : c[0];
    const cardAlt = (c) => LANG === "en" ? "" : (c[1] && c[1] !== c[0] ? c[1] : "");
    if (LANG === "en") {
      // static page text: text nodes and a few attributes
      const tr = (t) => { const k = t.replace(/\s+/g, " ").trim(); return k && EN[k] != null ? t.replace(k, EN[k]) : t; };
      const walk = (n) => {
        if (n.nodeType === 3) { if (/[가-힣]/.test(n.nodeValue)) n.nodeValue = tr(n.nodeValue); return; }
        if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
        for (const a of ["aria-label", "title", "placeholder", "content"]) { const v = n.getAttribute(a); if (v && /[가-힣]/.test(v)) n.setAttribute(a, tr(v)); }
        for (const c of n.childNodes) walk(c);
      };
      walk(document.head); walk(document.body);
      document.title = "Starlight Odyssey";
      document.querySelectorAll("[lang-ko-only]").forEach(e => e.remove());
    }
    // =====================================================
    // 0. ICONS
    // =====================================================
    const I = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
    const ICONS = {
      trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5"/><path d="M12 14v3M8.5 20h7M9.5 17h5v3h-5z"/></svg>`,
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/></svg>`,
      history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.5 9.5 9H5l3.6 3-1.4 5.5L12 14.6l4.8 2.9-1.4-5.5L19 9h-4.5z" stroke-linejoin="round"/><path d="M4 21h16"/></svg>`,
      pass2: `<svg viewBox="0 0 24 24" fill="currentColor"><path opacity=".5" d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z"/><path d="M12 8.1l1.2 2.4 2.6.4-1.9 1.85.45 2.6L12 14.1l-2.35 1.25.45-2.6-1.9-1.85 2.6-.4z"/></svg>`,
      gift2: `<svg viewBox="0 0 24 24" fill="currentColor"><path opacity=".5" d="M4.5 11.5h15V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z"/><path d="M3 9A1.5 1.5 0 0 1 4.5 7.5h15A1.5 1.5 0 0 1 21 9v2.5H3zM11 7.5h2v13h-2zM12 7.5c-1.2-2.7-4.7-3.7-5.4-1.7-.4 1.3 2 1.7 5.4 1.7zm0 0c1.2-2.7 4.7-3.7 5.4-1.7.4 1.3-2 1.7-5.4 1.7z"/></svg>`,
      bag2: `<svg viewBox="0 0 24 24" fill="currentColor"><path opacity=".5" d="M5.1 8h13.8l-.95 11.3a1.5 1.5 0 0 1-1.5 1.4H7.55a1.5 1.5 0 0 1-1.5-1.4z"/><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/><circle cx="9" cy="10.6" r="1.1"/><circle cx="15" cy="10.6" r="1.1"/></svg>`,
      ticket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M15 6v12" stroke-dasharray="2 2"/><path d="M8 12.2l1.4 1.4L11.8 10"/></svg>`,
      bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>`,
      user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.2-4 4.2-6 7.5-6s6.3 2 7.5 6"/></svg>`,
      anti: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none"/><path d="M7.6 4.2a9 9 0 0 0 0 15.6M16.4 4.2a9 9 0 0 1 0 15.6"/></svg>`,
      heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5s-7.8-4.6-9.3-9.6C1.6 7.2 4 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4 20 4 22.4 7.2 21.3 10.9c-1.5 5-9.3 9.6-9.3 9.6z"/></svg>`,
      chip: I(`<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.6"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"/>`),
      energy: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path transform="rotate(${i * 45} 12 12)" d="M12 ${i % 2 ? 3.6 : 2.2}V4.6"/>`).join("")}</g></svg>`,
      gear: I(`<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>`),
      map: I(`<path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>`),
      atlas: I(`<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3.4"/><path d="M12 3.5v17"/>`),
      ship: I(`<path d="M12 2.5c3 2.6 4.3 6.4 4.3 10.4L18.5 16l-2.4 2.2H7.9L5.5 16l2.2-3.1c0-4 1.3-7.8 4.3-10.4z"/><circle cx="12" cy="10" r="1.8"/><path d="M10 18.2l-.6 3.3M14 18.2l.6 3.3"/>`),
      gift: I(`<rect x="3.5" y="8.5" width="17" height="12" rx="1.5"/><path d="M2.5 8.5h19v-1a1 1 0 0 0-1-1h-17a1 1 0 0 0-1 1zM12 6.5v14"/><path d="M12 6.5C10 3 6.5 3.3 7 5.3c.3 1.2 2.6 1.2 5 1.2zM12 6.5c2-3.5 5.5-3.2 5-1.2-.3 1.2-2.6 1.2-5 1.2z"/>`),
      back: I(`<path d="M15 5l-7 7 7 7"/>`),
      up: I(`<path d="M6 15l6-6 6 6"/>`),
      down: I(`<path d="M6 9l6 6 6-6"/>`),
      close: I(`<path d="M6 6l12 12M18 6L6 18"/>`),
      hammer: I(`<path d="M14.5 4.5l5 5-2.3 2.3-5-5z"/><path d="M12.2 6.8l-2.6-2.6 2-2 3 1.2M14.8 10.8L5 20.6a1.6 1.6 0 0 1-2.3-2.3l9.8-9.8"/>`),
      drone: I(`<rect x="9.5" y="9.5" width="5" height="5" rx="1.5"/><path d="M9.5 9.5 6 6M14.5 9.5 18 6M14.5 14.5 18 18M9.5 14.5 6 18"/><ellipse cx="6" cy="6" rx="3" ry="1"/><ellipse cx="18" cy="6" rx="3" ry="1"/><ellipse cx="18" cy="18" rx="3" ry="1"/><ellipse cx="6" cy="18" rx="3" ry="1"/>`),
      swap: I(`<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M8.5 15.5C11 10 13 8.5 15.5 8M15.5 8l-.5-3M15.5 8l-3 .8M15.5 8.5C13 14 11 15.5 8.5 16M8.5 16l.5 3M8.5 16l3-.8"/>`),
      meteor: I(`<circle cx="8.5" cy="15.5" r="5"/><path d="M12 12 20 4M13.5 15.5 21 8M8.5 10.5 16 3"/><path d="M6.5 14.5h.01M10 17.5h.01"/>`),
      flip: I(`<path d="M12 3v7M8.5 6.5 12 3l3.5 3.5M12 21v-7M8.5 17.5 12 21l3.5-3.5M4 12h16"/>`),
      shuffle: I(`<path d="M16 3h5v5M21 3l-7.5 7.5M4 20l6.5-6.5M16 21h5v-5M21 21l-5.5-5.5M4 4l4.5 4.5"/>`),
      hint: I(`<path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.6V16h6v-.1c0-.6.3-1.2.8-1.6A6.5 6.5 0 0 0 12 2.5z"/>`),
      laser: I(`<path d="M2.5 12h19M6 8l-3.5 4L6 16M18 8l3.5 4L18 16"/>`),
      plus: I(`<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M7.5 12h9"/>`),
      hole: I(`<circle cx="12" cy="12" r="3.6" fill="currentColor"/><path d="M12 3a9 9 0 0 1 9 9M12 21a9 9 0 0 1-9-9M19 5.5a10 10 0 0 0-14 0M5 18.5a10 10 0 0 0 14 0" opacity=".6"/>`),
      engine: I(`<path d="M5 12h9l3-4h3v8h-3l-3-4"/><path d="M2 9.5l3 2.5-3 2.5"/>`),
      hull: I(`<path d="M12 2.8l7.5 3v6.1c0 4.4-3.1 8-7.5 9.3-4.4-1.3-7.5-4.9-7.5-9.3V5.8z"/>`),
      cargo: I(`<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M3 11.5h18M9 7V4h6v3"/>`),
      check: I(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
      lock: I(`<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>`),
      zin: I(`<path d="M12 5v14M5 12h14"/>`),
      zout: I(`<path d="M5 12h14"/>`),
      play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>`,
      pause: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>`,
      rew: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.5 6.5v11L3.5 12zM20.5 6.5v11L12.5 12z"/></svg>`,
      ff: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 6.5v11l8-5.5zM3.5 6.5v11l8-5.5z"/></svg>`,
      ruler: I(`<path d="M3.5 15.5l12-12 5 5-12 12z"/><path d="M7 12l2 2M9.5 9.5l1.5 1.5M12 7l2 2M14.5 4.5l1.5 1.5"/>`),
      cube: I(`<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>`),
      compass: I(`<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>`),
      fuel: I(`<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M8 7h4"/>`),
      scan: I(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>`),
      rocket: I(`<path d="M12 2.5c3 2.6 4.3 6.4 4.3 10.4L18.5 16l-2.4 2.2H7.9L5.5 16l2.2-3.1c0-4 1.3-7.8 4.3-10.4z"/><path d="M10 21.5h4"/>`),
      star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2l-6 3.3 1.3-6.7-5-4.6 6.8-.8z"/></svg>`,
      // home v8 (design H2): thin-line instruments, drawn for this game
      omap: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none"/><ellipse cx="16" cy="16" rx="7" ry="5" transform="rotate(-18 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="9" transform="rotate(-18 16 16)" stroke-dasharray="2 2.4"/><circle cx="27.6" cy="12.2" r="2.2" fill="currentColor" stroke="none"/></svg>`,
      opuzzle: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M16 4l5 5-5 5-5-5z"/><path d="M9 11l5 5-5 5-5-5z"/><path d="M23 11l5 5-5 5-5-5z" fill="currentColor"/><path d="M16 18l5 5-5 5-5-5z"/></svg>`,
      oreward: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 25 Q14 18 21 11" stroke-dasharray="1.6 2.6"/><path d="M22 4.5l1.6 4.9 4.9 1.6-4.9 1.6L22 17.5l-1.6-4.9-4.9-1.6 4.9-1.6z" fill="currentColor" stroke="none"/></svg>`,
      osupply: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M10 26h12l-2-13h-8z"/><path d="M12 13a4 4 0 0 1 8 0"/><circle cx="16" cy="19" r="2"/><path d="M16 9V4M12.5 5.5L16 4l3.5 1.5"/></svg>`,
      orank: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 24V17h6v7M11 24V11h6v13M18 24V14h6v10"/><path d="M14 3.2l1 2.6 2.7.2-2.1 1.7.7 2.7-2.3-1.5-2.3 1.5.7-2.7-2.1-1.7 2.7-.2z" fill="currentColor" stroke="none"/></svg>`,
      odex: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="14" cy="14" r="9"/><ellipse cx="14" cy="14" rx="4" ry="9"/><path d="M5 14h18"/></svg>`,
      ohome: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 21h22"/><path d="M7 21a7 7 0 0 1 14 0"/><path d="M14 4v4M6 9l2.4 2.4M22 9l-2.4 2.4"/></svg>`,
      oshop: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 3c3.5 3 5 7 5 11l-2 6h-6l-2-6c0-4 1.5-8 5-11z"/><circle cx="14" cy="12" r="2"/><path d="M9 16l-3 4 3 1M19 16l3 4-3 1M12 23l2 2 2-2"/></svg>`,
      ohist: `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 4h12M8 24h12M9 4c0 6 10 6 10 10s-10 4-10 10M19 4c0 6-10 6-10 10s10 4 10 10"/></svg>`,
    };
    // the five puzzle tools are small pictures (data/pieces.js); wrapped in an svg so that every place that sizes an icon keeps working
    const PICS = window.PIECES || {};
    for (const [k, p] of [["hammer", "i_hammer"], ["flip", "i_flip"], ["meteor", "i_meteor"], ["drone", "i_drone"], ["swap", "i_swap"]])
      if (PICS[p]) ICONS[k] = `<svg class="pic" viewBox="0 0 24 24" overflow="visible"><image href="${PICS[p]}" x="${k === "flip" || k === "swap" ? -1.5 : -3}" y="${k === "flip" || k === "swap" ? -1.5 : -3}" width="${k === "flip" || k === "swap" ? 27 : 30}" height="${k === "flip" || k === "swap" ? 27 : 30}"/></svg>`;
    function fillIcons(root = document) {
      root.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = ICONS[el.dataset.icon] || ""; });
    }
    const STAR_SVG = (on) => `<svg viewBox="0 0 64 64" class="${on ? "s-on" : ""}"><path d="M32 5l7.8 16.6 18.2 2.2-13.4 12.4 3.5 18L32 45.3 15.9 54.2l3.5-18L6 23.8l18.2-2.2z" fill="${on ? "#F0D394" : "rgba(242,234,214,0.12)"}" stroke="${on ? "#9C7A3C" : "rgba(242,234,214,0.18)"}" stroke-width="2" stroke-linejoin="round"/></svg>`;

    // =====================================================
    // 1. GEMS
    // =====================================================
    const GRID = 8;
    // while the owner is trying things out, everything can be open (trial over since 2026-12-25; "?open" still shows it). It runs on a second save (a copy of the real one, opened up), so the real
    // voyage is never touched: set OPEN_TRIAL to false and the game is back exactly where it was. "?locked" shows the normal game at any time.
    const OPEN_TRIAL = false, ALL_OPEN = /[?&]open\b/.test(location.search) || (OPEN_TRIAL && !/[?&](locked|debug)\b/.test(location.search));
    const REAL_KEY = "starlightOdysseySave_v5", SAVE_KEY = ALL_OPEN ? REAL_KEY + "_open" : REAL_KEY;
    if (!ALL_OPEN && !OPEN_TRIAL) try { localStorage.removeItem(REAL_KEY + "_open"); } catch (_) {}   // the trial copy has done its work
    if (ALL_OPEN) try { if (!localStorage.getItem(SAVE_KEY) && localStorage.getItem(REAL_KEY)) localStorage.setItem(SAVE_KEY, localStorage.getItem(REAL_KEY)); } catch (_) {}
    const GAME_VERSION = "6.0";
    const OLD_SAVE_KEY = "starlightOdysseySave_v4";

    const GEMS = [
      { id: 0, name: L("태양"),   color: "#F2C45A", light: "#FFF3C9", dark: "#A8701C", shape: "star" },
      { id: 1, name: L("혜성"), color: "#8CC8F0", light: "#E3F5FF", dark: "#1F5E95", shape: "diamond" },
      { id: 2, name: L("붉은 행성"), color: "#D8683F", light: "#FFE1DC", dark: "#97302E", shape: "orb" },
      { id: 3, name: L("은하"), color: "#A88BE8", light: "#F0E8FF", dark: "#5A3BA0", shape: "hex" },
      { id: 4, name: L("고리 행성"), color: "#6FC4A2", light: "#DDFBEF", dark: "#1D7B5A", shape: "drop" },
      { id: 5, name: L("초승달"), color: "#D9DEEA", light: "#FFFFFF", dark: "#7A849E", shape: "moon" }
    ];

    // =====================================================
    // 2. CELESTIAL BODIES (one per 10-level chapter)
    // cat: planet | moon | small | star | deep
    // =====================================================
    const B = (o) => o;
    const STYLE_BODIES = [
      B({ id: "earth", name: L("지구"), en: "Earth", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("출발지"), p1: "#7CC6F2", p2: "#2A63C9", p3: "#3FAE6A", a1: "#5CA8F0", a2: "#3352B8", ambient: "stars", render: "earth",
        fact: L("푸른 바다와 흰 구름, 생명이 숨 쉬는 인류의 고향에서 은하 대항해를 시작합니다."),
        more: L("지구 표면의 약 71%는 바다로 덮여 있고, 태양계에서 액체 상태의 물이 표면에 안정적으로 있는 유일한 행성입니다.") }),
      B({ id: "moon", name: L("달"), en: "Moon", cat: "moon", catLabel: L("위성"), parent: L("지구"), dist: "384,400 km", p1: "#EEF1F6", p2: "#9AA3B5", p3: "#4D5568", a1: "#B9C2D6", a2: "#5560A8", ambient: "stars", render: "moon",
        fact: L("은빛 크레이터와 고요의 바다가 펼쳐진 지구의 유일한 자연 위성입니다."),
        more: L("1969년 아폴로 11호가 처음 착륙했고, 달은 해마다 지구에서 약 3.8cm씩 멀어지고 있습니다.") }),
      B({ id: "sun", name: L("태양"), en: "The Sun", cat: "star", catLabel: L("항성"), parent: L("태양계 중심"), dist: L("1억 5천만 km"), p1: "#FFF4C2", p2: "#F6B53C", p3: "#E0661C", a1: "#F6B53C", a2: "#E07A26", ambient: "embers", render: "star",
        fact: L("태양계 모든 행성과 혜성을 중력으로 붙들고 있는 우리의 별, 태양입니다."),
        more: L("태양은 태양계 전체 질량의 약 99.86%를 차지하며, 햇빛이 지구까지 오는 데 약 8분 20초가 걸립니다.") }),
      B({ id: "mercury", name: L("수성"), en: "Mercury", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("7,700만 km"), p1: "#DCD8D2", p2: "#958F87", p3: "#4F4A45", a1: "#D7A956", a2: "#6B6A78", ambient: "embers", render: "crater",
        fact: L("태양에 가장 가까운 암석 행성. 낮과 밤의 극심한 온도 차가 특징입니다."),
        more: L("대기가 거의 없어 낮에는 약 430°C, 밤에는 약 영하 180°C까지 떨어집니다.") }),
      B({ id: "venus", name: L("금성"), en: "Venus", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("4,100만 km"), p1: "#FBE6A8", p2: "#E2A94B", p3: "#9C6326", a1: "#E8B45A", a2: "#C9702E", ambient: "dust", render: "venus",
        fact: L("두꺼운 황금빛 이산화탄소 구름이 행성 전체를 감싸는 찬란한 샛별입니다."),
        more: L("온실효과 때문에 표면 온도가 약 465°C로 수성보다 뜨겁고, 다른 행성과 반대 방향으로 자전합니다.") }),
      B({ id: "mars", name: L("화성"), en: "Mars", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("7,800만 km"), p1: "#F2B080", p2: "#C95A2E", p3: "#7E2E1A", a1: "#E07A45", a2: "#8E2E2A", ambient: "dust", render: "mars",
        fact: L("산화철로 물든 붉은 사막과 푸른 노을, 올림푸스 화산이 솟아 있는 행성입니다."),
        more: L("올림푸스 화산은 높이가 약 22km로 태양계에서 가장 높은 화산이며, 여러 탐사 로버가 지금도 표면을 달리고 있습니다.") }),
      B({ id: "phobos", name: L("포보스"), en: "Phobos", cat: "moon", catLabel: L("위성"), parent: L("화성"), dist: L("화성에서 9,376 km"), p1: "#D2CCC6", p2: "#7F7770", p3: "#433D39", a1: "#D98050", a2: "#57534E", ambient: "dust", render: "rocky",
        fact: L("화성 하늘을 하루에 두 번이나 빠르게 가로지르는 울퉁불퉁한 안쪽 위성입니다."),
        more: L("포보스는 화성에 조금씩 가까워지고 있어, 수천만 년 뒤에는 부서져 고리가 되거나 화성에 떨어질 것으로 예상됩니다.") }),
      B({ id: "deimos", name: L("데이모스"), en: "Deimos", cat: "moon", catLabel: L("위성"), parent: L("화성"), dist: L("화성에서 23,460 km"), p1: "#E3DED8", p2: "#A49C93", p3: "#5A534C", a1: "#E0936A", a2: "#5E62A8", ambient: "stars", render: "rocky",
        fact: L("고운 우주 먼지가 표면을 부드럽게 덮고 있는 화성의 바깥쪽 작은 위성입니다."),
        more: L("지름이 약 12km밖에 되지 않아, 데이모스 위에서는 가볍게 뛰기만 해도 우주로 날아갈 수 있습니다.") }),
      B({ id: "bennu", name: L("베누"), en: "101955 Bennu", cat: "small", catLabel: L("소행성"), parent: L("근지구 소행성"), dist: L("지구 근처 궤도"), p1: "#B8B0A6", p2: "#5F5850", p3: "#2C2724", a1: "#A29484", a2: "#4D5170", ambient: "dust", render: "rocky",
        fact: L("자갈과 바위가 느슨하게 뭉친 '돌무더기' 소행성으로, 태양계 초기 물질을 간직하고 있습니다."),
        more: L("NASA의 오시리스-렉스 탐사선이 표본을 채취해 2023년 지구로 가져왔습니다.") }),
      B({ id: "ryugu", name: L("류구"), en: "162173 Ryugu", cat: "small", catLabel: L("소행성"), parent: L("근지구 소행성"), dist: L("지구 근처 궤도"), p1: "#A8A29A", p2: "#57524C", p3: "#26231F", a1: "#8C8578", a2: "#3E4A7A", ambient: "dust", render: "egg",
        fact: L("주판알처럼 적도가 불룩한 검은 소행성으로, 물과 유기물의 흔적을 품고 있습니다."),
        more: L("일본의 하야부사2 탐사선이 표면에 충돌체를 쏘아 만든 구멍 근처에서 표본을 채취해 2020년 지구로 돌아왔습니다.") }),
      B({ id: "vesta", name: L("베스타"), en: "4 Vesta", cat: "small", catLabel: L("소행성"), parent: L("소행성대"), dist: "2.36 AU", p1: "#D9D2C6", p2: "#8E8577", p3: "#4A443C", a1: "#BFAE92", a2: "#5A5FA0", ambient: "dust", render: "crater",
        fact: L("소행성대에서 두 번째로 큰 천체로, 남극에 지름 500km의 거대한 충돌구가 있습니다."),
        more: L("NASA의 돈(Dawn) 탐사선이 2011년부터 약 1년간 베스타 궤도를 돌며 지도를 만들었습니다.") }),
      B({ id: "ceres", name: L("세레스"), en: "Ceres", cat: "small", catLabel: L("왜소행성"), parent: L("소행성대"), dist: "2.77 AU", p1: "#D3CFCB", p2: "#78736E", p3: "#403C38", a1: "#9AA3B5", a2: "#5560A8", ambient: "dust", render: "rocky",
        fact: L("화성과 목성 사이 소행성대에서 가장 큰 천체이자 물 얼음이 숨은 왜소행성입니다."),
        more: L("오카토르 충돌구의 하얗게 빛나는 점들은 땅속 소금물이 올라와 남긴 탄산염 소금입니다.") }),
      B({ id: "jupiter", name: L("목성"), en: "Jupiter", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("6억 2,800만 km"), p1: "#F6E2B4", p2: "#D19A5A", p3: "#8E5A2E", a1: "#E0A456", a2: "#A86A32", ambient: "wind", render: "jupiter",
        fact: L("태양계 최대 거대 가스 행성. 지구보다 큰 붉은 폭풍 대적점이 수백 년째 회전합니다."),
        more: L("목성의 질량은 나머지 행성을 모두 합친 것의 2.5배가 넘고, 지금까지 확인된 위성이 90개가 넘습니다.") }),
      B({ id: "io", name: L("이오"), en: "Io", cat: "moon", catLabel: L("위성"), parent: L("목성"), dist: L("목성에서 421,700 km"), p1: "#FBEB9A", p2: "#E0B734", p3: "#C2412E", a1: "#EBC23E", a2: "#C2412E", ambient: "embers", render: "io",
        fact: L("400개가 넘는 활화산이 유황을 뿜어내는, 태양계에서 화산 활동이 가장 활발한 천체입니다."),
        more: L("목성과 이웃 위성들의 중력이 이오를 끊임없이 주물러, 그 마찰열이 내부를 녹입니다.") }),
      B({ id: "europa", name: L("유로파"), en: "Europa", cat: "moon", catLabel: L("위성"), parent: L("목성"), dist: L("목성에서 671,100 km"), p1: "#F3FBFC", p2: "#9FD5DE", p3: "#3F7F95", a1: "#7FD4D8", a2: "#4A78C8", ambient: "frost", render: "europa",
        fact: L("얼음 껍질 아래 지구보다 많은 액체 바다가 출렁이는 대표적인 외계 생명 후보지입니다."),
        more: L("NASA의 유로파 클리퍼 탐사선이 2024년 발사되어 얼음 아래 바다를 조사하러 가고 있습니다.") }),
      B({ id: "ganymede", name: L("가니메데"), en: "Ganymede", cat: "moon", catLabel: L("위성"), parent: L("목성"), dist: L("목성에서 1,070,000 km"), p1: "#DCDFE6", p2: "#8F949F", p3: "#4A4E58", a1: "#7FB6E0", a2: "#5560A8", ambient: "stars", render: "crater",
        fact: L("수성보다 큰 태양계 최대 위성. 위성 중 유일하게 자체 자기장과 오로라를 지닙니다."),
        more: L("유럽우주국의 주스(JUICE) 탐사선이 2030년대 초 도착해 가니메데 궤도를 돌 예정입니다.") }),
      B({ id: "callisto", name: L("칼리스토"), en: "Callisto", cat: "moon", catLabel: L("위성"), parent: L("목성"), dist: L("목성에서 1,882,700 km"), p1: "#C9CCD3", p2: "#6C7080", p3: "#2A2E3A", a1: "#7A8096", a2: "#4E54A8", ambient: "stars", render: "moon",
        fact: L("40억 년의 충돌 크레이터가 빼곡히 새겨진 목성 외곽의 고대 얼음 위성입니다."),
        more: L("표면이 거의 바뀌지 않아 태양계에서 크레이터가 가장 촘촘한 천체 중 하나입니다.") }),
      B({ id: "saturn", name: L("토성"), en: "Saturn", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("12억 7,500만 km"), p1: "#F7E7BE", p2: "#D9B56A", p3: "#9C7838", ring: "#EBD7A4", a1: "#E8C46E", a2: "#7A5FC0", ambient: "stars", render: "saturn",
        fact: L("지름 28만 km의 얼음 고리가 찬란하게 빛나는 태양계의 보석 같은 가스 행성입니다."),
        more: L("토성의 평균 밀도는 물보다 낮아서, 거대한 욕조가 있다면 물에 뜰 수 있습니다.") }),
      B({ id: "mimas", name: L("미마스"), en: "Mimas", cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 185,520 km"), p1: "#EEF0F3", p2: "#A9AFBA", p3: "#5E6472", a1: "#B9C2D6", a2: "#6B5FC0", ambient: "frost", render: "mimas",
        fact: L("지름의 3분의 1에 달하는 거대한 허셜 크레이터가 있는 작은 얼음 위성입니다."),
        more: L("허셜 크레이터는 지름이 약 130km로, 충돌이 조금만 더 컸다면 미마스가 산산조각 났을 것입니다.") }),
      B({ id: "enceladus", name: L("엔셀라두스"), en: "Enceladus", cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 237,948 km"), p1: "#FFFFFF", p2: "#C3E3F2", p3: "#5AA6D0", a1: "#8FD0EE", a2: "#4A78C8", ambient: "frost", render: "enceladus",
        fact: L("남극 얼음 균열에서 우주 공간으로 수증기 간헐천을 뿜어내는 순백의 위성입니다."),
        more: L("카시니 탐사선이 이 물기둥 속을 직접 날아가며 소금과 유기 분자를 검출했습니다.") }),
      B({ id: "titan", name: L("타이탄"), en: "Titan", cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 1,221,870 km"), p1: "#F6D2A4", p2: "#D9893E", p3: "#8C4A1E", a1: "#E59A4E", a2: "#A8521E", ambient: "dust", render: "titan",
        fact: L("짙은 주황색 질소 대기 아래 액체 메탄의 강과 호수가 흐르는 신비의 위성입니다."),
        more: L("2005년 하위헌스 탐사선이 착륙해, 지구 밖 태양계 바깥쪽 천체 표면에서 처음으로 사진을 보내왔습니다.") }),
      B({ id: "iapetus", name: L("이아페투스"), en: "Iapetus", cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 3,560,820 km"), p1: "#F1EDE6", p2: "#9A9083", p3: "#2E2620", a1: "#C9B896", a2: "#5A5FA0", ambient: "stars", render: "twotone",
        fact: L("한쪽 반구는 눈처럼 하얗고 다른 쪽은 숯처럼 검은, 두 얼굴을 가진 위성입니다."),
        more: L("적도를 따라 높이 최대 20km에 달하는 산맥이 이어져 있어 호두처럼 보입니다.") }),
      B({ id: "uranus", name: L("천왕성"), en: "Uranus", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("27억 2,000만 km"), p1: "#D8F4F4", p2: "#7FCFD6", p3: "#3A8E9E", ring: "#B8E6EA", a1: "#7FD4D8", a2: "#3C7EB8", ambient: "frost", render: "uranus",
        fact: L("자전축이 98도 기울어 옆으로 누운 채 공전하는 청록빛 얼음 거인 행성입니다."),
        more: L("옆으로 누워 돌기 때문에 극지방은 약 42년 동안 낮, 42년 동안 밤이 이어집니다.") }),
      B({ id: "miranda", name: L("미란다"), en: "Miranda", cat: "moon", catLabel: L("위성"), parent: L("천왕성"), dist: L("천왕성에서 129,900 km"), p1: "#E6F0F6", p2: "#9DB4C4", p3: "#3E4E5E", a1: "#8FB8D6", a2: "#4E5A78", ambient: "frost", render: "europa",
        fact: L("높이 20km의 태양계 최고 절벽 '베로나 루페스'가 솟아 있는 극적인 위성입니다."),
        more: L("조각보처럼 서로 다른 지형이 이어 붙은 모습이라, 한때 산산조각 났다가 다시 뭉쳤다는 가설도 있습니다.") }),
      B({ id: "titania", name: L("티타니아"), en: "Titania", cat: "moon", catLabel: L("위성"), parent: L("천왕성"), dist: L("천왕성에서 435,910 km"), p1: "#DCD8D6", p2: "#8F8784", p3: "#45403E", a1: "#9AB8C8", a2: "#5A5FA0", ambient: "frost", render: "crater",
        fact: L("천왕성에서 가장 큰 위성으로, 거대한 협곡이 얼음 표면을 가로지릅니다."),
        more: L("천왕성 위성들의 이름은 셰익스피어와 포프의 작품 속 인물에서 따왔고, 티타니아는 『한여름 밤의 꿈』의 요정 여왕입니다.") }),
      B({ id: "neptune", name: L("해왕성"), en: "Neptune", cat: "planet", catLabel: L("행성"), parent: L("태양계"), dist: L("43억 5,000만 km"), p1: "#9FC4F2", p2: "#3B6FD0", p3: "#1C3480", ring: "#7FA6E0", a1: "#4E86E0", a2: "#4A4FB8", ambient: "wind", render: "neptune",
        fact: L("시속 2,000km가 넘는 폭풍이 휘몰아치는 깊은 코발트블루 빛 얼음 거인입니다."),
        more: L("망원경으로 찾기 전에 천왕성 궤도의 흔들림을 계산해 위치를 먼저 예측한, 수학으로 발견된 행성입니다.") }),
      B({ id: "triton", name: L("트리톤"), en: "Triton", cat: "moon", catLabel: L("위성"), parent: L("해왕성"), dist: L("해왕성에서 354,800 km"), p1: "#F6D6E4", p2: "#9EB8E6", p3: "#4A70C0", a1: "#E8A0C0", a2: "#3E66C8", ambient: "frost", render: "moon",
        fact: L("해왕성과 반대 방향으로 역행 공전하며 영하 235도의 질소 간헐천을 뿜는 위성입니다."),
        more: L("역행 공전을 하기 때문에 원래는 카이퍼대 천체였다가 해왕성에 붙잡힌 것으로 여겨집니다.") }),
      B({ id: "pluto", name: L("명왕성과 카론"), en: "Pluto & Charon", cat: "small", catLabel: L("왜소행성"), parent: L("카이퍼대"), dist: L("59억 km"), p1: "#F4E2BC", p2: "#BC8A55", p3: "#6E4524", a1: "#D9A060", a2: "#4E4AA8", ambient: "frost", render: "pluto",
        fact: L("하트 모양 질소 빙하가 펼쳐진 왜소행성과 동반 위성 카론이 이중 행성처럼 돕니다."),
        more: L("2015년 뉴허라이즌스 탐사선이 9년 넘게 날아가 명왕성을 처음으로 가까이서 촬영했습니다.") }),
      B({ id: "haumea", name: L("하우메아"), en: "Haumea", cat: "small", catLabel: L("왜소행성"), parent: L("카이퍼대"), dist: L("약 50 AU"), p1: "#F4F6F9", p2: "#B5BECD", p3: "#5C6578", a1: "#B9C8DE", a2: "#5A5FA0", ambient: "frost", render: "egg",
        fact: L("약 4시간마다 한 바퀴씩 팽이처럼 도는 바람에 럭비공 모양으로 늘어난 왜소행성입니다."),
        more: L("2017년 관측에서 하우메아 주변에 고리가 있다는 사실이 밝혀졌습니다.") }),
      B({ id: "makemake", name: L("마케마케"), en: "Makemake", cat: "small", catLabel: L("왜소행성"), parent: L("카이퍼대"), dist: L("약 53 AU"), p1: "#F2C8A8", p2: "#B86E4A", p3: "#5E2E1E", a1: "#D88A60", a2: "#4E4AA8", ambient: "frost", render: "rocky",
        fact: L("붉은빛 메탄 얼음으로 덮인, 카이퍼대에서 손꼽히게 밝은 왜소행성입니다."),
        more: L("2005년 부활절 무렵 발견되어 이스터섬 라파누이 신화의 창조신 이름이 붙었습니다.") }),
      B({ id: "eris", name: L("에리스"), en: "Eris", cat: "small", catLabel: L("왜소행성"), parent: L("산란 원반"), dist: L("약 96 AU"), p1: "#FAFBFD", p2: "#C8CED9", p3: "#6C7486", a1: "#C8D2E6", a2: "#4E54A8", ambient: "frost", render: "moon",
        fact: L("명왕성과 크기가 거의 같은 왜소행성으로, 태양계 밖 가장자리를 느리게 돕니다."),
        more: L("에리스의 발견이 계기가 되어 2006년 행성의 정의가 새로 정해지고 명왕성은 왜소행성이 되었습니다.") }),
      B({ id: "sedna", name: L("세드나"), en: "Sedna", cat: "small", catLabel: L("소천체"), parent: L("태양계 외곽"), dist: L("약 84 AU"), p1: "#F0A890", p2: "#B04A34", p3: "#5A1E18", a1: "#D86A50", a2: "#4A3E98", ambient: "stars", render: "rocky",
        fact: L("태양을 한 바퀴 도는 데 1만 년이 넘게 걸리는, 길쭉한 궤도의 붉은 천체입니다."),
        more: L("가장 멀리 갈 때는 태양에서 900 AU 넘게 떨어져, 그곳에서 보면 태양도 밝은 별 하나에 불과합니다.") }),
      B({ id: "halley", name: L("핼리 혜성"), en: "1P/Halley", cat: "small", catLabel: L("혜성"), parent: L("태양계"), dist: L("76년 주기 궤도"), p1: "#E6FAFF", p2: "#7FC6E8", p3: "#6A6FD0", a1: "#7FC6E8", a2: "#9A7FE0", ambient: "meteor", render: "comet",
        fact: L("약 76년마다 태양계 안쪽으로 돌아와 푸른 이온 꼬리를 펼치는 가장 유명한 혜성입니다."),
        more: L("마지막으로 1986년에 지구에 다가왔고, 다음에는 2061년에 다시 볼 수 있습니다.") }),
      B({ id: "67p", name: L("추류모프-게라시멘코"), en: "67P/Churyumov–Gerasimenko", cat: "small", catLabel: L("혜성"), parent: L("목성족 혜성"), dist: L("6.4년 주기 궤도"), p1: "#B6B2AE", p2: "#5E5A57", p3: "#24211F", a1: "#8FB0D0", a2: "#5A5FA0", ambient: "meteor", render: "duck",
        fact: L("고무 오리처럼 두 덩어리가 붙어 있는 모양의 혜성으로, 우주선이 처음 궤도를 돈 혜성입니다."),
        more: L("유럽우주국의 로제타가 2014년 도착했고, 착륙선 필레가 혜성 표면에 처음으로 내려앉았습니다.") }),
      B({ id: "oumuamua", name: L("오무아무아"), en: "1I/ʻOumuamua", cat: "small", catLabel: L("성간 천체"), parent: L("태양계 밖에서 온 손님"), dist: L("태양계를 통과 중"), p1: "#E8B898", p2: "#A86648", p3: "#4E2A1E", a1: "#C88060", a2: "#3E4A8A", ambient: "meteor", render: "cigar",
        fact: L("2017년 발견된, 다른 별에서 날아와 태양계를 스쳐 지나간 최초의 성간 천체입니다."),
        more: L("이름은 하와이어로 '먼 곳에서 처음 온 메신저'라는 뜻이며, 길쭉한 모양으로 추정됩니다.") }),
      B({ id: "proxima-star", name: L("프록시마 센타우리"), en: "Proxima Centauri", cat: "star", catLabel: L("항성"), parent: L("센타우루스자리"), dist: L("4.24 광년"), p1: "#FFD3C6", p2: "#E2484E", p3: "#5A0E20", a1: "#F07A80", a2: "#6E3EB8", ambient: "embers", render: "star",
        fact: L("태양계에서 가장 가까운 이웃 항성. 작고 붉은 빛을 내는 적색왜성입니다."),
        more: L("가장 가까운 별이지만 너무 어두워서 맨눈으로는 보이지 않습니다.") }),
      B({ id: "proxima", name: L("프록시마 b"), en: "Proxima b", cat: "planet", catLabel: L("외계 행성"), parent: L("프록시마 센타우리"), dist: L("4.24 광년"), p1: "#F6B0A8", p2: "#C24A4E", p3: "#4E1420", a1: "#E07A80", a2: "#6E3EB8", ambient: "embers", render: "exoplanet",
        fact: L("가장 가까운 별을 도는 외계 행성으로, 물이 액체로 있을 수 있는 거리에서 공전합니다."),
        more: L("11일 남짓이면 별을 한 바퀴 돌 만큼 가깝게 붙어 공전합니다.") }),
      B({ id: "sirius", name: L("시리우스"), en: "Sirius", cat: "star", catLabel: L("항성"), parent: L("큰개자리"), dist: L("8.6 광년"), p1: "#F2F8FF", p2: "#8AB8F2", p3: "#3058C0", a1: "#9AC8F2", a2: "#5A60C8", ambient: "stars", render: "star",
        fact: L("밤하늘에서 가장 밝게 보이는 별로, 작은 백색왜성 동반성을 거느리고 있습니다."),
        more: L("고대 이집트에서는 시리우스가 새벽에 다시 보이기 시작할 때를 나일강 범람의 신호로 삼았습니다.") }),
      B({ id: "vega", name: L("베가"), en: "Vega", cat: "star", catLabel: L("항성"), parent: L("거문고자리"), dist: L("25 광년"), p1: "#F4F8FF", p2: "#A8C4F6", p3: "#4A6ACC", a1: "#B4CCF6", a2: "#5A60C8", ambient: "stars", render: "star",
        fact: L("여름밤 머리 위에서 빛나는 직녀성으로, 별 밝기 등급의 기준이 되어 온 별입니다."),
        more: L("지구 자전축이 천천히 돌기 때문에 약 1만 2천 년 뒤에는 베가가 북극성 자리에 옵니다.") }),
      B({ id: "trappist", name: L("트라피스트-1"), en: "TRAPPIST-1", cat: "star", catLabel: L("행성계"), parent: L("물병자리"), dist: L("약 40 광년"), p1: "#FFC6A8", p2: "#D85A3A", p3: "#5A1A12", a1: "#E8805A", a2: "#5A4AB8", ambient: "embers", render: "system",
        fact: L("작은 적색왜성 주위를 지구만 한 행성 7개가 촘촘히 돌고 있는 행성계입니다."),
        more: L("행성들이 너무 가까이 붙어 있어서, 한 행성의 하늘에서는 이웃 행성이 달보다 크게 보일 수 있습니다.") }),
      B({ id: "51peg", name: L("페가수스자리 51 b"), en: "51 Pegasi b", cat: "planet", catLabel: L("외계 행성"), parent: L("페가수스자리"), dist: L("약 50 광년"), p1: "#FFE0A8", p2: "#E08A3A", p3: "#7A2E12", a1: "#F0A050", a2: "#8A3E8A", ambient: "embers", render: "exoplanet",
        fact: L("1995년 발견된, 태양 같은 별을 도는 최초의 외계 행성입니다."),
        more: L("별에 바짝 붙어 4일마다 한 바퀴 도는 '뜨거운 목성'으로, 발견자들은 2019년 노벨 물리학상을 받았습니다.") }),
      B({ id: "pleiades", name: L("플레이아데스 성단"), en: "Pleiades M45", cat: "deep", catLabel: L("성단"), parent: L("황소자리"), dist: L("약 444 광년"), p1: "#E6F0FF", p2: "#7FA6F2", p3: "#3A4FC0", a1: "#8FB6F6", a2: "#4A5AC8", ambient: "stars", render: "cluster",
        fact: L("푸른 별들이 한데 모인 젊은 산개성단으로, 우리말로는 좀생이별이라 불렀습니다."),
        more: L("맨눈으로 6~7개의 별이 보여 여러 문화권에서 '일곱 자매'로 불렸지만, 실제로는 별이 1,000개가 넘습니다.") }),
      B({ id: "betelgeuse", name: L("베텔게우스"), en: "Betelgeuse", cat: "star", catLabel: L("항성"), parent: L("오리온자리"), dist: L("약 550 광년"), p1: "#FFD0A0", p2: "#E2602E", p3: "#6A1A10", a1: "#F08040", a2: "#9A3A3A", ambient: "embers", render: "star",
        fact: L("오리온의 어깨에서 빛나는 붉은 초거성으로, 언젠가 초신성으로 폭발할 별입니다."),
        more: L("태양 자리에 놓으면 목성 궤도 근처까지 삼킬 만큼 거대하며, 2019~2020년에 갑자기 어두워져 화제가 되었습니다.") }),
      B({ id: "orion", name: L("오리온 대성운"), en: "Orion Nebula M42", cat: "deep", catLabel: L("성운"), parent: L("우리은하"), dist: L("약 1,344 광년"), p1: "#F6B0D2", p2: "#A86FE0", p3: "#3FB8D0", a1: "#E88AB8", a2: "#5A60C8", ambient: "nebula", render: "nebula",
        fact: L("수천 개의 아기 별과 새 행성계가 탄생하고 있는 가장 가까운 거대 별 탄생 지역입니다."),
        more: L("오리온자리 칼 부분에 있어, 어두운 곳에서는 맨눈으로도 뿌연 얼룩처럼 보입니다.") }),
      B({ id: "horsehead", name: L("말머리 성운"), en: "Horsehead Nebula", cat: "deep", catLabel: L("성운"), parent: L("오리온자리"), dist: L("약 1,375 광년"), p1: "#F2A0A8", p2: "#C24A6A", p3: "#1A1030", a1: "#E07A90", a2: "#5A3EA0", ambient: "nebula", render: "horsehead",
        fact: L("붉게 빛나는 가스를 배경으로 말 머리 모양의 검은 먼지 구름이 떠 있는 암흑 성운입니다."),
        more: L("빛을 내는 것이 아니라 뒤쪽 빛을 가려서 보이는 성운으로, 짙은 먼지 속에서 새 별이 자라고 있습니다.") }),
      B({ id: "ring", name: L("고리 성운"), en: "Ring Nebula M57", cat: "deep", catLabel: L("행성상 성운"), parent: L("거문고자리"), dist: L("약 2,500 광년"), p1: "#9FE6D8", p2: "#5A9AE0", p3: "#E0705A", a1: "#7FD4C8", a2: "#C85A5A", ambient: "nebula", render: "ringneb",
        fact: L("태양 같은 별이 생을 마치며 벗어 던진 가스 껍질이 둥근 고리처럼 빛나는 성운입니다."),
        more: L("약 50억 년 뒤 태양도 이와 비슷한 행성상 성운을 남기고 백색왜성이 될 것입니다.") }),
      B({ id: "crab", name: L("게 성운"), en: "Crab Nebula M1", cat: "deep", catLabel: L("초신성 잔해"), parent: L("황소자리"), dist: L("약 6,500 광년"), p1: "#F6C88A", p2: "#5AA0E0", p3: "#C24A3A", a1: "#E8A060", a2: "#4A78C8", ambient: "nebula", render: "nebula",
        fact: L("1054년 동아시아 천문학자들이 기록한 초신성 폭발이 남긴 잔해입니다."),
        more: L("한가운데에는 1초에 약 30번 회전하는 중성자별, 펄서가 숨어 있습니다.") }),
      B({ id: "pillars", name: L("창조의 기둥"), en: "Eagle Nebula M16", cat: "deep", catLabel: L("성운"), parent: L("뱀자리"), dist: L("약 6,500 광년"), p1: "#F6DE96", p2: "#3FA89A", p3: "#203A7A", a1: "#E0B656", a2: "#2A8A80", ambient: "nebula", render: "pillars",
        fact: L("독수리 성운 속에서 수 광년 높이로 솟아오른 황금빛 가스와 먼지 기둥입니다."),
        more: L("1995년 허블 우주망원경의 사진으로 유명해졌고, 2022년 제임스 웹 우주망원경이 다시 촬영했습니다.") }),
      B({ id: "omegacen", name: L("오메가 센타우리"), en: "Omega Centauri", cat: "deep", catLabel: L("구상성단"), parent: L("우리은하 헤일로"), dist: L("약 17,000 광년"), p1: "#FFF0C8", p2: "#E8C070", p3: "#8A6A3A", a1: "#E8C070", a2: "#6A5AC0", ambient: "stars", render: "cluster",
        fact: L("약 1,000만 개의 별이 공처럼 빽빽하게 모인, 우리은하에서 가장 큰 구상성단입니다."),
        more: L("너무 크고 별 종류가 다양해서, 원래는 우리은하에 흡수된 작은 은하의 중심부였다고 여겨집니다.") }),
      B({ id: "cygx1", name: L("백조자리 X-1"), en: "Cygnus X-1", cat: "deep", catLabel: L("블랙홀"), parent: L("백조자리"), dist: L("약 7,200 광년"), p1: "#C8E6FF", p2: "#5A8AE0", p3: "#1A2A6A", ring: "#9AC8F6", a1: "#7AAAF0", a2: "#4A3EA8", ambient: "embers", render: "blackhole",
        fact: L("푸른 초거성의 가스를 빨아들이며 강한 X선을 내는, 처음으로 널리 인정된 블랙홀입니다."),
        more: L("스티븐 호킹은 이것이 블랙홀이 아니라는 데 내기를 걸었다가 1990년에 졌다고 인정했습니다.") }),
      B({ id: "sgrA", name: L("궁수자리 A*"), en: "Sagittarius A*", cat: "deep", catLabel: L("블랙홀"), parent: L("우리은하 중심"), dist: L("약 26,670 광년"), p1: "#FBEB9A", p2: "#F08A3A", p3: "#6A2A10", ring: "#F6B870", a1: "#F08A3A", a2: "#6A3AC8", ambient: "embers", render: "blackhole",
        fact: L("우리은하 한가운데에 자리 잡은, 태양 질량의 약 400만 배인 초대질량 블랙홀입니다."),
        more: L("2022년 사건지평선 망원경 연구팀이 이 블랙홀의 그림자를 처음으로 사진에 담아 공개했습니다.") }),
      B({ id: "lmc", name: L("대마젤란은하"), en: "Large Magellanic Cloud", cat: "deep", catLabel: L("은하"), parent: L("국부은하군"), dist: L("약 16만 광년"), p1: "#E0E8FF", p2: "#8A9AE0", p3: "#E0708A", a1: "#9AAAF0", a2: "#C86A9A", ambient: "nebula", render: "irregular",
        fact: L("남반구 하늘에서 맨눈으로 보이는, 우리은하 주위를 도는 위성 은하입니다."),
        more: L("1987년 이곳에서 터진 초신성 SN 1987A는 망원경 발명 이후 가장 가까이에서 관측된 초신성입니다.") }),
      B({ id: "andromeda", name: L("안드로메다은하"), en: "Andromeda M31", cat: "deep", catLabel: L("은하"), parent: L("국부은하군"), dist: L("약 250만 광년"), p1: "#E8E0FF", p2: "#9A86E8", p3: "#3FA8D0", ring: "#C8BAF2", a1: "#A88AE8", a2: "#3FA8D0", ambient: "nebula", render: "spiral",
        fact: L("약 1조 개의 별이 소용돌이치는, 우리은하에서 가장 가까운 큰 나선 은하입니다."),
        more: L("안드로메다는 우리은하 쪽으로 다가오고 있어, 수십억 년 뒤 두 은하가 합쳐질 것으로 예상됩니다.") }),
      B({ id: "m33", name: L("삼각형자리 은하"), en: "Triangulum M33", cat: "deep", catLabel: L("은하"), parent: L("국부은하군"), dist: L("약 273만 광년"), p1: "#D8E8FF", p2: "#7A9AE8", p3: "#E07AA0", ring: "#B0C8F6", a1: "#8AAAF0", a2: "#C87AA0", ambient: "nebula", render: "spiral",
        fact: L("국부은하군에서 세 번째로 큰 은하로, 성긴 나선팔에 별 탄생 지역이 흩어져 있습니다."),
        more: L("아주 어둡고 맑은 하늘에서는 맨눈으로 보이는, 가장 먼 천체 중 하나로 꼽힙니다.") }),
      B({ id: "whirlpool", name: L("소용돌이 은하"), en: "Whirlpool M51", cat: "deep", catLabel: L("은하"), parent: L("사냥개자리"), dist: L("약 3,100만 광년"), p1: "#C8E6FF", p2: "#6A7AE0", p3: "#E06AA0", ring: "#A0C0F6", a1: "#7AA8F0", a2: "#E06AA0", ambient: "nebula", render: "spiral",
        fact: L("또렷한 나선팔 끝으로 동반 은하를 끌어당기며 춤추는, 가장 유명한 나선 은하입니다."),
        more: L("1845년 로스 경이 거대 망원경으로 나선 구조를 처음 스케치한 은하입니다.") }),
      B({ id: "sombrero", name: L("솜브레로 은하"), en: "Sombrero M104", cat: "deep", catLabel: L("은하"), parent: L("처녀자리"), dist: L("약 2,930만 광년"), p1: "#FBEFCF", p2: "#E2B256", p3: "#4A4FB0", ring: "#EAD39A", a1: "#E8C46E", a2: "#5A60C8", ambient: "stars", render: "sombrero",
        fact: L("눈부신 은하핵과 짙은 먼지 띠가 챙 넓은 모자 같은 실루엣을 그리는 은하입니다."),
        more: L("은하 중심에는 태양 질량의 수억 배에 이르는 거대 블랙홀이 있는 것으로 추정됩니다.") }),
      B({ id: "antennae", name: L("더듬이 은하"), en: "Antennae Galaxies", cat: "deep", catLabel: L("충돌 은하"), parent: L("까마귀자리"), dist: L("약 4,500만 광년"), p1: "#FFE0C8", p2: "#E08AB0", p3: "#5A70E0", a1: "#F0A0B8", a2: "#6A7AE0", ambient: "nebula", render: "antennae",
        fact: L("두 은하가 충돌하며 곤충 더듬이 같은 긴 별의 꼬리를 뻗어 낸 모습입니다."),
        more: L("충돌로 가스가 압축되면서 새로운 별이 폭발적으로 태어나고 있습니다.") }),
      B({ id: "m87", name: L("M87 블랙홀"), en: "M87*", cat: "deep", catLabel: L("블랙홀"), parent: L("처녀자리 은하단"), dist: L("약 5,500만 광년"), p1: "#FFE6A0", p2: "#F08A2E", p3: "#5A1A08", ring: "#F6B060", a1: "#F0A040", a2: "#8A3A2A", ambient: "embers", render: "blackhole",
        fact: L("2019년 인류가 처음으로 사진을 찍은 블랙홀로, 태양 질량의 65억 배에 이릅니다."),
        more: L("전 세계 전파망원경을 하나로 묶어 지구 크기의 가상 망원경을 만든 사건지평선 망원경이 촬영했습니다.") }),
      // Chapter 1000 (final) — special-cased in getChapterBody
      B({ id: "cmb", name: L("우주 배경 복사"), en: "Cosmic Microwave Background", cat: "deep", catLabel: L("우주의 끝"), parent: L("관측 가능한 우주"), dist: L("약 138억 년 전의 빛"), p1: "#F6C890", p2: "#C86A4A", p3: "#3A4AA8", a1: "#E8A070", a2: "#5A60C8", ambient: "nebula", render: "cmb",
        fact: L("우주가 태어나고 약 38만 년 뒤 처음 퍼져 나간 빛, 우리가 볼 수 있는 우주의 가장자리입니다."),
        more: L("1965년 펜지어스와 윌슨이 안테나 잡음을 없애려다 우연히 발견했고, 두 사람은 노벨상을 받았습니다.") })
    ];
    // ---------- colour helpers ----------
    function hexToHsl(hex) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0; const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h /= 6;
      }
      return [h * 360, s, l];
    }
    function hslToHex(h, s, l) {
      h = ((h % 360) + 360) % 360 / 360;
      const f = (n) => {
        const k = (n + h * 12) % 12;
        const a = s * Math.min(l, 1 - l);
        const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(c * 255).toString(16).padStart(2, "0");
      };
      return "#" + f(0) + f(8) + f(4);
    }
    function shiftHue(hex, deg) { const [h, s, l] = hexToHsl(hex); return hslToHex(h + deg, s, l); }

    function mulberry32(seed) {
      let a = seed >>> 0;
      return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }


    // =====================================================
    // 2. UNIVERSE (data/universe.js) + visual styles
    // =====================================================
    const U = window.UNIVERSE || { zones: [], dests: [], starPos: {} };
    // ---- card rarity (2 legend · 1 famous · 0 common) and collection-set tags, from the original wording (before translation) ----
    const SET_DEFS = [
      { id: "korea", name: L("우주에 새긴 한국"), test: (c) => c[4] === 1, reward: { tp: 500, skin: "taegeuk", title: L("우주의 한국인") } },
      { id: "apollo", name: L("달 착륙의 흔적"), test: (c, d) => d.id === "moon" && (c[2] === "Astronaut-named features" || c[2] === "착륙 지점" || /Apollo|아폴로/.test(c[3] || "")), reward: { tp: 400, title: L("월면 보행자") } },
      { id: "nobel", name: L("노벨상의 크레이터"), test: (c) => /Nobel|노벨/.test(c[3] || ""), reward: { tp: 800, title: L("노벨상 순례자") } },
      { id: "shakespeare", name: L("셰익스피어의 무대"), test: (c) => /Shakespeare|셰익스피어|『/.test(c[3] || ""), reward: { tp: 300, skin: "midsummer" } },
      { id: "crew", name: L("하늘에 남은 이름"), test: (c) => /Challenger|Columbia/.test(c[3] || ""), reward: { tp: 300, title: L("기억하는 자") } },
      { id: "rocket", name: L("로켓의 선구자들"), test: (c) => /rocket/i.test(c[3] || ""), reward: { tp: 400, perk: "warp3" } },
      { id: "painters", name: L("화가의 행성"), test: (c) => /painter|화가/.test(c[3] || ""), reward: { tp: 600, skin: "palette" } },
      { id: "composers", name: L("작곡가의 행성"), test: (c) => /composer|작곡가/.test(c[3] || ""), reward: { tp: 500, title: L("우주의 지휘자") } },
      { id: "poets", name: L("시인의 하늘"), test: (c) => /\bpoet|시인/.test(c[3] || ""), reward: { tp: 700, title: L("별을 노래하는 자") } },
      { id: "explorers", name: L("탐험가의 이름"), test: (c) => /explorer|탐험가/.test(c[3] || ""), reward: { tp: 300, title: L("개척자") } },
      { id: "goddess", name: L("금성의 여신들"), test: (c, d) => d.id === "venus" && /goddess|여신/.test(c[3] || ""), reward: { tp: 1500, title: L("여신의 기록자") } },
      { id: "moonastro", name: L("달의 천문학자들"), test: (c, d) => d.id === "moon" && /astronomer|천문학자/.test(c[3] || ""), reward: { tp: 1200, title: L("달의 사서") } },
      { id: "galilean", name: L("갈릴레이 위성"), dests: ["io", "europa", "ganymede", "callisto"], mode: "visit", reward: { tp: 300 } },
      { id: "planets", name: L("여덟 행성"), dests: ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"], mode: "visit", reward: { tp: 400, title: L("행성 순례자") } },
      { id: "icy", name: L("얼음 아래 바다"), dests: ["europa", "enceladus", "ganymede", "titan", "triton"], mode: "visit", reward: { tp: 400 } },
      { id: "spring", name: L("봄의 별자리"), dests: ["con-Leo", "con-Vir", "con-Boo", "con-UMa"], mode: "complete", reward: { tp: 250, skin: "spring" } },
      { id: "summer", name: L("여름의 별자리"), dests: ["con-Lyr", "con-Cyg", "con-Aql", "con-Sco"], mode: "complete", reward: { tp: 250, skin: "summer" } },
      { id: "autumn", name: L("가을의 별자리"), dests: ["con-Peg", "con-And", "con-Cas", "con-PsA"], mode: "complete", reward: { tp: 250, skin: "autumn" } },
      { id: "winter", name: L("겨울의 별자리"), dests: ["con-Ori", "con-Tau", "con-Gem", "con-CMa"], mode: "complete", reward: { tp: 250, skin: "winter" } },
      { id: "dwarfs", name: L("왜소행성 가족"), dests: ["ceres", "pluto", "haumea", "makemake", "eris"], mode: "visit", reward: { tp: 500, title: L("변방의 항해사") } }
    ];
    for (const d of U.dests) for (const c of d.cards) {
      const t = c[3] || "", koDesc = /[가-힣]/.test(t) && !t.includes(" — ");
      c.r = (c[4] === 1 || c[2] === "착륙 지점" || /Challenger|Columbia/.test(t) || (koDesc && /착륙/.test(t))) ? 2 : (koDesc || c[2] === "Astronaut-named features") ? 1 : 0;
      for (const sd of SET_DEFS) if (sd.test && sd.test(c, d)) (c.s || (c.s = [])).push(sd.id);
    }
    if (LANG === "ko" && window.CARD_DESC_KO) {
      // English source descriptions (USGS · MPC · IAU) translated where a rule covers them; the rest stay in English
      const KO = window.CARD_DESC_KO;
      for (const d of U.dests) for (const c of d.cards) {
        const t = c[3]; if (!t) continue;
        if (!/[가-힣]/.test(t)) { if (KO[t]) c[3] = KO[t]; continue; }
        const i = t.indexOf(" — "); if (i < 0) continue;
        const rest = t.slice(i + 3); if (KO[rest]) c[3] = t.slice(0, i + 3) + KO[rest];
      }
    }
    if (LANG === "en") {
      for (const z of U.zones) { z.name = L(z.name); z.engine = L(z.engine); z.desc = L(z.desc); }
      for (const d of U.dests) {
        d.nameKo = d.name; d.name = d.en || d.name;
        d.catLabel = L(d.catLabel); d.parent = L(d.parent); d.dist = L(d.dist);
        if (FACT_EN[d.id]) d.fact = FACT_EN[d.id]; else if (d.fact && /[가-힣]/.test(d.fact)) delete d.fact;
        for (const c of d.cards) {
          const t = c[3]; if (!t || !/[가-힣]/.test(t)) continue;
          if (CARD_EN[t]) { c[3] = CARD_EN[t]; continue; }
          const m = t.match(/^(.+?)에서 온 이름(?: — (.*))?$/);
          if (m) { const lg = LANG_EN[m[1]] || m[1]; c[3] = m[2] ? `From ${lg} — ${m[2]}` : `A name from ${lg}`; }
        }
      }
    }
    const STYLE_MAP = Object.fromEntries(STYLE_BODIES.map(b => [b.id, b]));
    // ---- places added later than data/universe.js. At the end of the list, so that no place changes its number ----
    const NEW_PLACES = new Set(["ltt9779", "mycn18", "cartwheel", "hd189733", "kelt9", "k218", "k2141", "pso318", "wasp12", "veil", "bubble", "rspup", "blackeye"]);
    {
      const c = (n, en, type, text, rare) => { const a = [LANG === "en" ? en.split(" · ")[0] : n, en, type, text]; a.r = rare; return a; };   // r: 2 legend, 1 famous, 0 common
      const add = (zone, id, name, en, o, cards) => { U.dests.push({ id, zone, name: LANG === "en" ? en : name, nameKo: name, en, ...o, cards }); const z = U.zones.find(x => x.id === zone); if (z) z.count++; };
      add("z7", "ltt9779", "거울 행성", "Mirror planet LTT 9779 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("조각가자리"), dist: L("약 264광년"), num: 264, style: "51peg", ra: 358.67, dec: -37.63, range: 1, p1: "#EAF2FF", p2: "#9FB8E0", p3: "#8A6A52",
        fact: L("금속이 섞인 구름이 별빛의 약 80%를 되비춰요. 지금까지 알려진 가장 큰 '거울'이라고 불리는 행성이에요."), more: L("별에 너무 가까워 한 바퀴를 19시간 만에 돌아요. 이렇게 뜨거운 곳에 해왕성만 한 행성이 남아 있는 것은 아주 드문 일이에요.") }, [
        c("쿠안코아", "Cuancoá · LTT 9779 b", L("외계 행성"), L("콜롬비아 우와족 말로 '샛별'. 2022년 이름 공모로 붙은 정식 이름"), 1),
        c("우우바", "Uúba · LTT 9779", L("별"), L("콜롬비아 우와족 말로 '별', '씨앗', '눈'을 뜻하는 이름"), 0),
        c("금속 구름", "Metal clouds", L("구름"), L("유리 성분과 티타늄이 섞인 것으로 보이는 구름. 별빛을 거울처럼 되비춤"), 0),
        c("해왕성 사막", "Neptunian desert", L("우주 용어"), L("별 가까이에 해왕성만 한 행성이 거의 없는 구간. 이 행성은 그 드문 예외"), 0),
        c("비추", "Bichu", L("상상의 생물"), L("거울 구름 속에 사는 유리 나방. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "mycn18", "모래시계 성운", "Engraved Hourglass Nebula", { cat: "deep", catLabel: L("행성상 성운"), parent: L("파리자리"), dist: L("약 8,000광년"), num: 8000, style: "ring", l: 307.5, range: 1, p1: "#FFC27A", p2: "#E0603A", p3: "#3FA89A",
        fact: L("죽어 가는 별이 내뿜은 가스가 모래시계 모양으로 퍼진 젊은 성운이에요."), more: L("느리게 퍼지는 구름이 허리 쪽에서 더 짙어서, 나중에 불어온 빠른 바람이 위아래로 밀려난 것으로 짐작해요. 가운데 별이 한쪽으로 치우쳐 있는 까닭은 아직 몰라요.") }, [
        c("모래시계 성운", "MyCn 18", L("행성상 성운"), L("하버드 천문대의 애니 점프 캐넌과 마거릿 메이올이 찾은 성운"), 1),
        c("새겨진 고리", "Etched rings", L("성운 무늬"), L("모래시계 벽에 새긴 듯 겹겹이 난 둥근 무늬. 허블 사진에서 또렷하게 보임"), 0),
        c("성운의 눈", "The eye", L("성운 중심"), L("좁은 목에 있는 밝은 타원. 사람의 눈을 닮음"), 0),
        c("또르", "Toru", L("상상의 생물"), L("모래시계 속을 구르는 투명한 씨앗. 이 게임이 지어낸 생물"), 1)]);
      add("z13", "cartwheel", "수레바퀴 은하", "Cartwheel Galaxy", { cat: "deep", catLabel: L("고리 은하"), parent: L("조각가자리"), dist: L("약 5억 광년"), num: 500000000, style: "whirlpool", ra: 9.42, dec: -33.72, range: 1, p1: "#CFE0FF", p2: "#6A8AE8", p3: "#FFB066", ring: "#A9C6FF",
        fact: L("작은 은하가 한가운데를 뚫고 지나간 뒤, 연못의 물결처럼 고리가 퍼지고 있는 은하예요."), more: L("바깥 고리는 약 4억 4천만 년 동안 퍼져 왔고, 고리가 가스를 밀어 누르는 곳에서 새 별이 태어나요.") }, [
        c("수레바퀴 은하", "ESO 350-40", L("고리 은하"), L("1941년 프리츠 츠비키가 찾은 은하"), 1),
        c("바깥 고리", "Outer ring", L("은하 고리"), L("충돌 물결이 지나가며 새 별이 태어나는 곳"), 0),
        c("안쪽 고리", "Inner ring", L("은하 고리"), L("늙은 별과 뜨거운 먼지가 모인 밝은 고리"), 0),
        c("바큇살", "Spokes", L("은하 구조"), L("두 고리 사이를 잇는 먼지와 별의 줄기. 이름이 여기에서 나옴"), 0),
        c("파도리", "Padori", L("상상의 생물"), L("충돌 물결을 타는 얇은 날개 생물. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "hd189733", "유리 비 행성", "Glass rain planet HD 189733 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("작은여우자리"), dist: L("약 64광년"), num: 64, style: "51peg", ra: 300.18, dec: 22.71, range: 1, p1: "#4E9BFF", p2: "#123E9E", p3: "#EAF6FF",
        fact: L("짙푸른 행성이에요. 바람이 한 시간에 약 8,700km까지 불고, 녹은 유리가 비처럼 옆으로 쏟아질지 몰라요."), more: L("푸른빛은 바다가 아니라, 구름 속 유리 알갱이가 푸른빛을 흩어 놓기 때문으로 짐작해요. 별에 바짝 붙어 이틀 조금 넘는 시간에 한 바퀴를 돌아요.") }, [
        c("HD 189733 b", "HD 189733 b", L("외계 행성"), L("2005년에 찾은 뜨거운 목성. 별 앞을 지나는 행성 가운데 가까운 편"), 1),
        c("유리 비", "Glass rain", L("날씨"), L("강한 바람에 옆으로 날릴 것으로 짐작하는 녹은 유리 방울"), 0),
        c("뜨거운 목성", "Hot Jupiter", L("행성 종류"), L("별에 아주 가까이 붙어 도는 거대한 가스 행성"), 0),
        c("뾰리", "Ppyori", L("상상의 생물"), L("유리 비를 맞고 자라는 유리 고슴도치. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "kelt9", "가장 뜨거운 행성", "Hottest planet KELT-9 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("백조자리"), dist: L("약 670광년"), num: 670, style: "51peg", ra: 307.86, dec: 39.94, range: 1, p1: "#FFE9A8", p2: "#FF9A2E", p3: "#C9300C",
        fact: L("낮 쪽이 약 4,300°C로, 웬만한 별보다 뜨거운 행성이에요."), more: L("너무 뜨거워 낮 쪽에서는 수소 분자마저 쪼개져요. 별빛에 데워진 가스가 우주로 새어 나가고 있어요.") }, [
        c("KELT-9 b", "KELT-9 b", L("외계 행성"), L("작은 망원경으로 하늘을 훑는 KELT 관측이 2017년에 발표한 행성"), 1),
        c("초고온 목성", "Ultra-hot Jupiter", L("행성 종류"), L("낮 쪽이 2,000°C를 훌쩍 넘는 거대한 가스 행성"), 0),
        c("쇠 증기", "Iron vapour", L("대기"), L("대기에서 찾아낸 기체 상태의 쇠와 타이타늄"), 0),
        c("이글이", "Igeuri", L("상상의 생물"), L("끓는 구름 속에 사는 불덩이. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "k218", "따뜻한 바다 행성", "Possible ocean planet K2-18 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("사자자리"), dist: L("약 124광년"), num: 124, style: "51peg", ra: 172.56, dec: 7.59, range: 1, p1: "#7FF0DD", p2: "#1D8A96", p3: "#F3DCC8",
        fact: L("붉은 별 둘레를 33일에 한 바퀴 도는, 지구보다 2.6배쯤 큰 행성이에요."), more: L("제임스 웹 우주망원경이 대기에서 메탄과 이산화 탄소를 찾았어요. 바다가 있을지도 모른다는 생각이 있지만 아직 확인되지 않았어요.") }, [
        c("K2-18 b", "K2-18 b", L("외계 행성"), L("케플러 우주망원경의 두 번째 임무 K2가 2015년에 찾은 행성"), 1),
        c("하이션 행성", "Hycean planet", L("행성 종류"), L("수소 대기 아래 바다가 있을 것으로 상상한 행성. 아직 가설"), 0),
        c("적색 왜성", "Red dwarf", L("별 종류"), L("태양보다 작고 붉은 별. K2-18이 여기에 속함"), 0),
        c("몰랑이", "Mollangi", L("상상의 생물"), L("따뜻한 바다를 떠다니는 물고기. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "k2141", "용암 바다 행성", "Lava planet K2-141 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("물병자리"), dist: L("약 200광년"), num: 200, style: "51peg", ra: 350.92, dec: -1.19, range: 1, p1: "#FFC05A", p2: "#E2480F", p3: "#2A1512",
        fact: L("한쪽은 늘 낮이라 바위가 녹아 바다를 이루고, 바위 증기가 비처럼 내릴 것으로 짐작하는 행성이에요."), more: L("별을 6시간 42분 만에 한 바퀴 돌아요. 계산으로는 용암 바다의 깊이가 100km나 되고, 바람은 소리보다 빨라요.") }, [
        c("K2-141 b", "K2-141 b", L("외계 행성"), L("2018년에 발표된 용암 행성. 지구보다 1.5배쯤 큼"), 1),
        c("바위 비", "Rock rain", L("날씨"), L("증발한 바위가 식어 다시 떨어질 것으로 계산한 비"), 0),
        c("용암 바다", "Magma ocean", L("지형"), L("늘 낮인 쪽에 펼쳐져 있을 것으로 짐작하는 녹은 바위의 바다"), 0),
        c("김몽이", "Gimmongi", L("상상의 생물"), L("용암이 식을 때 태어나는 김. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "pso318", "떠돌이 행성", "Rogue planet PSO J318.5-22", { cat: "planet", catLabel: L("떠돌이 행성"), parent: L("염소자리"), dist: L("약 80광년"), num: 80, style: "51peg", ra: 318.53, dec: -22.86, range: 1, p1: "#FF9A4A", p2: "#7A2412", p3: "#140A10",
        fact: L("어느 별도 돌지 않고 홀로 우주를 떠도는, 목성보다 몇 배 무거운 천체예요."), more: L("태어난 지 얼마 되지 않아 아직 스스로 뜨거워요. 구름 속 온도가 800°C를 넘어, 뜨거운 먼지와 녹은 쇠의 구름이 떠 있을 것으로 짐작해요.") }, [
        c("PSO J318.5-22", "PSO J318.5-22", L("떠돌이 행성"), L("2013년 하와이의 판스타스 망원경 사진에서 찾은 천체"), 1),
        c("떠돌이 행성", "Rogue planet", L("행성 종류"), L("별에 묶이지 않고 홀로 떠도는 행성급 천체"), 0),
        c("깜박이", "Kkambagi", L("상상의 생물"), L("별 없는 밤에 스스로 빛나는 벌레. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "wasp12", "먹히는 행성", "Doomed planet WASP-12 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("마차부자리"), dist: L("약 1,400광년"), num: 1400, style: "51peg", l: 183.7, range: 1, p1: "#FFB066", p2: "#8A2F16", p3: "#1A0C0C",
        fact: L("별이 너무 가까이에서 끌어당겨 달걀처럼 늘어난 행성이에요. 가스가 별로 흘러 들어가고 있어요."), more: L("별빛의 94%를 삼켜 갓 깐 아스팔트처럼 어두워요. 도는 길이 조금씩 줄어들어, 몇백만 년 뒤에는 별에 삼켜질 것으로 봐요.") }, [
        c("WASP-12 b", "WASP-12 b", L("외계 행성"), L("2008년 광각 탐색 관측 슈퍼와스프가 찾은 행성"), 1),
        c("조석력", "Tidal force", L("우주 용어"), L("가까운 쪽을 더 세게 끌어당겨 천체를 길쭉하게 늘이는 힘"), 0),
        c("동동이", "Dongdongi", L("상상의 생물"), L("별에게서 도망치고 싶은 알. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "veil", "베일 성운", "Veil Nebula", { cat: "deep", catLabel: L("초신성 잔해"), parent: L("백조자리"), dist: L("약 2,400광년"), num: 2400, style: "ring", l: 74, range: 1, p1: "#8FF0F5", p2: "#FF7A5C", p3: "#FFE3D0",
        fact: L("약 1만~2만 년 전에 폭발한 별이 남긴 가스가 비단실처럼 퍼져 있어요."), more: L("한가운데 있던 별은 태양보다 스무 배쯤 무거웠을 것으로 봐요. 폭발의 물결이 옆으로 비껴 보이는 곳이 가느다란 실처럼 빛나요.") }, [
        c("베일 성운", "NGC 6960 · 6992", L("초신성 잔해"), L("1784년 윌리엄 허셜이 찾은, 면사포를 닮은 성운"), 1),
        c("백조자리 고리", "Cygnus Loop", L("초신성 잔해"), L("베일 성운을 한 부분으로 품은 커다란 둥근 껍질"), 0),
        c("마녀의 빗자루", "Witch's Broom", L("성운"), L("베일 성운 서쪽 끝 조각의 별명"), 0)]);
      add("z11", "bubble", "거품 성운", "Bubble Nebula", { cat: "deep", catLabel: L("성운"), parent: L("카시오페이아자리"), dist: L("약 7,100광년"), num: 7100, style: "ring", l: 112.2, range: 1, p1: "#DDF0FF", p2: "#3E8FE8", p3: "#E0A060",
        fact: L("무겁고 뜨거운 별 하나가 불어 낸 지름 약 7광년의 둥근 가스 거품이에요."), more: L("별에서 나온 바람이 한 시간에 600만km가 넘는 빠르기로 둘레의 가스를 밀어내요. 가스가 한쪽이 더 짙어서 별은 거품 한가운데에 있지 않아요.") }, [
        c("거품 성운", "NGC 7635", L("성운"), L("1787년 윌리엄 허셜이 찾은 성운"), 1),
        c("별바람", "Stellar wind", L("우주 용어"), L("별이 쉬지 않고 내뿜는 입자의 흐름. 거품을 부풀린 힘"), 0)]);
      add("z11", "rspup", "빛 메아리 별", "Light echo star RS Puppis", { cat: "star", catLabel: L("맥동 변광성"), parent: L("고물자리"), dist: L("약 6,500광년"), num: 6500, style: "vega", l: 252.4, range: 1, p1: "#FFF3D2", p2: "#FFCB57", p3: "#8FA8E0",
        fact: L("약 6주마다 밝아졌다 어두워지는 별이에요. 그 빛이 둘레 먼지에 차례로 닿아 물결처럼 퍼져 보여요."), more: L("이렇게 퍼져 보이는 빛을 '빛 메아리'라고 해요. 메아리가 퍼지는 시간을 재면 별까지의 거리를 알 수 있어요.") }, [
        c("고물자리 RS", "RS Puppis", L("별"), L("먼지 구름에 싸인 세페이드 변광성"), 1),
        c("빛 메아리", "Light echo", L("우주 현상"), L("먼지에 부딪혀 늦게 도착한 빛이 퍼지는 고리처럼 보이는 것"), 0),
        c("세페이드 변광성", "Cepheid variable", L("별 종류"), L("밝을수록 느리게 깜박여 우주의 거리를 재는 자로 쓰는 별"), 0)]);
      add("z13", "blackeye", "검은 눈 은하", "Black Eye Galaxy", { cat: "deep", catLabel: L("나선 은하"), parent: L("머리털자리"), dist: L("약 1,700만 광년"), num: 17000000, style: "whirlpool", ra: 194.18, dec: 21.68, range: 1, p1: "#FFE3B8", p2: "#8FA0D8", p3: "#3A2018",
        fact: L("밝은 가운데를 검은 먼지 띠가 가려, 멍든 눈처럼 보이는 은하예요."), more: L("바깥쪽 가스는 안쪽의 별과 반대 방향으로 돌아요. 옛날에 작은 은하를 삼킨 흔적으로 봐요.") }, [
        c("검은 눈 은하", "M64", L("나선 은하"), L("1779년 에드워드 피곳이 찾은 은하. 메시에 목록 64번"), 1),
        c("거꾸로 도는 가스", "Counter-rotating gas", L("은하 구조"), L("안쪽의 별과 반대로 도는 바깥쪽 가스"), 0),
        c("잠자는 미녀 은하", "Sleeping Beauty Galaxy", L("나선 은하"), L("검은 눈 은하의 또 다른 별명"), 0)]);
      const info = (LANG === "en" ? window.DEST_INFO_EN : window.DEST_INFO);
      if (info) {
        info.ltt9779 = { f: L("2020년 · TESS 우주망원경 자료"), k: [[L("거리"), L("약 264광년")], [L("크기"), L("지구 지름의 약 4.5배")], [L("1년"), L("19시간")], [L("낮 쪽 온도"), L("약 2,000°C")]], t: [L("TESS 우주망원경이 별 앞을 지나는 그림자로 찾았고, 유럽의 키옵스 위성이 행성이 별 뒤로 숨을 때 줄어드는 빛을 재서 별빛의 약 80%를 되비춘다는 것을 알아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.mycn18 = { f: L("애니 점프 캐넌, 마거릿 메이올"), k: [[L("거리"), L("약 8,000광년")], [L("종류"), L("행성상 성운")], [L("허블 사진"), L("1996년 1월 공개")]], t: [L("처음에는 작고 흐린 성운으로만 적혔다가, 1990년대에 모래시계 모양이 드러났어요. 1996년에 공개된 허블 사진에는 벽에 새긴 듯한 고리 무늬까지 보여요."), L("게임 속 모습은 관측된 모양을 본떠 새로 그린 입체예요. 뒤쪽 생김새는 짐작이에요.")] };
        info.cartwheel = { f: L("1941년 · 프리츠 츠비키"), k: [[L("거리"), L("약 5억 광년")], [L("지름"), L("약 14만 광년")], [L("목록 번호"), "ESO 350-40"]], t: [L("츠비키는 이 은하를 별의 움직임으로 풀어야 할 가장 복잡한 모습 가운데 하나라고 적었어요. 지금은 작은 은하가 가운데를 뚫고 지나간 흔적으로 봐요."), L("2022년 제임스 웹 우주망원경이 고리 속 어린 별 무리와 바큇살의 먼지를 찍었어요. 게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.hd189733 = { f: L("2005년"), k: [[L("거리"), L("약 64광년")], [L("크기"), L("목성과 비슷")], [L("1년"), L("2.2일")]], t: [L("2013년 허블 우주망원경이 행성이 별 뒤로 숨을 때 사라지는 빛을 재서, 행성의 색이 짙은 파랑이라는 것을 알아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.kelt9 = { f: L("2017년 발표"), k: [[L("거리"), L("약 670광년")], [L("1년"), L("1.5일")], [L("낮 쪽 온도"), L("약 4,300°C")]], t: [L("별 자체도 1만 도에 가까워요. 태양 겉면의 두 배쯤 되는 온도예요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.k218 = { f: L("2015년 · 케플러 우주망원경"), k: [[L("거리"), L("약 124광년")], [L("크기"), L("지구 지름의 약 2.6배")], [L("1년"), L("33일")]], t: [L("생명과 관련된 물질이 보인다는 발표가 있었지만, 다시 살펴본 연구들은 증거가 모자란다고 봐요. 지금도 관측이 이어지고 있어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.k2141 = { f: L("2018년 발표"), k: [[L("거리"), L("약 200광년")], [L("크기"), L("지구 지름의 약 1.5배")], [L("1년"), L("6시간 42분")], [L("낮 쪽 온도"), L("약 3,000°C")]], t: [L("늘 밤인 쪽은 영하 200도까지 내려갈 것으로 계산해요. 한 행성에 불과 얼음이 함께 있는 셈이에요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.pso318 = { f: L("2013년 · 판스타스 망원경"), k: [[L("거리"), L("약 80광년")], [L("무게"), L("목성의 약 6~8배")], [L("하루"), L("약 8.6시간")]], t: [L("행성으로 부를지, 아주 작은 갈색 왜성으로 부를지는 학자마다 생각이 달라요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.wasp12 = { f: L("2008년 · 슈퍼와스프 관측"), k: [[L("거리"), L("약 1,400광년")], [L("크기"), L("목성 지름의 약 1.9배")], [L("1년"), L("1.1일")]], t: [L("허블 우주망원경이 행성 둘레에 퍼진 가스 구름을 찾아내 별이 행성을 먹고 있다는 것을 보여 줬어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.veil = { f: L("1784년 · 윌리엄 허셜"), k: [[L("거리"), L("약 2,400광년")], [L("종류"), L("초신성 잔해")], [L("목록 번호"), "NGC 6960, 6992, 6995"]], t: [L("하늘에서 보름달 여섯 개를 나란히 놓은 만큼 넓게 퍼져 있어요. 어두워서 맨눈으로는 보이지 않아요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.bubble = { f: L("1787년 · 윌리엄 허셜"), k: [[L("거리"), L("약 7,100광년")], [L("지름"), L("약 7광년")], [L("목록 번호"), "NGC 7635"]], t: [L("허블 우주망원경의 26번째 생일을 기념해 2016년에 거품 전체를 담은 사진이 공개됐어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.rspup = { f: "", k: [[L("거리"), L("약 6,500광년")], [L("밝기 변화"), L("41.4일마다 한 번")], [L("크기"), L("태양 지름의 약 200배")]], t: [L("먼지 구름이 실제로 물결치는 것은 아니에요. 서로 다른 거리에 있는 먼지에 빛이 차례로 닿는 거예요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.blackeye = { f: L("1779년 · 에드워드 피곳"), k: [[L("거리"), L("약 1,700만 광년")], [L("종류"), L("나선 은하")], [L("목록 번호"), "M64"]], t: [L("안쪽과 바깥쪽의 가스가 부딪히는 곳에서 새 별이 많이 태어나고 있어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
      }
    }
    const ZONES = U.zones;
    const ZONE_INDEX = Object.fromEntries(ZONES.map((z, i) => [z.id, i]));
    const CAT_STYLE = {
      planet: STYLE_MAP.mars, moon: STYLE_MAP.moon, small: STYLE_MAP.ceres, star: STYLE_MAP.sirius, deep: STYLE_MAP.orion
    };
    const ICY = new Set(["europa", "enceladus", "mimas", "tethys", "rhea", "triton", "miranda", "titania", "oberon", "haumea", "eris", "pluto", "iapetus", "callisto", "ganymede"]);
    const DESTS = U.dests.map(d => {
      const st = d.style === "constellation" ? null : (STYLE_MAP[d.style] || STYLE_MAP[d.id] || CAT_STYLE[d.cat] || STYLE_MAP.moon);
      const base = st ? { p1: st.p1, p2: st.p2, p3: st.p3, ring: st.ring || null, a1: st.a1, a2: st.a2, ambient: st.ambient, render: st.render, fact: st.fact, more: st.more }
        : { p1: "#F2EAD6", p2: "#9FB8F0", p3: "#3A4FA8", ring: null, a1: "#9FB8F0", a2: "#5A60C8", ambient: "stars", render: "constellation",
            fact: L`${d.name}(${d.en})는 국제천문연맹이 정한 88개 별자리 가운데 하나입니다. 이름 붙은 별을 모두 찾으면 별자리 선이 이어집니다.`, more: "" };
      const own = st && (st.id === d.id);
      return { ...base, ...d, fact: d.fact || (own || !st ? base.fact : LANG === "en" ? `${d.en} is a ${String(d.catLabel).toLowerCase()} in ${d.parent}.` : L`${d.name}(${d.en})은 ${d.parent}에 있는 ${d.catLabel}입니다.`), more: d.more != null ? d.more : (own ? base.more : "") };
    });
    const DEST_MAP = Object.fromEntries(DESTS.map(d => [d.id, d]));
    DESTS.forEach((d, i) => { d.order = i; d.zi = ZONE_INDEX[d.zone]; });
    const zoneOf = (d) => ZONES[d.zi];

    function mechBias(d) {
      if (!d) return null;
      if (d.render === "constellation" || d.cat === "star") return "lock";
      if (ICY.has(d.id) || d.ambient === "frost") return "ice";
      if (d.cat === "small") return "rock";
      if (["jupiter", "saturn", "uranus", "neptune"].includes(d.id) || d.cat === "deep") return "probe";
      return null;
    }

    // =====================================================
    // 3. SAVE (v5)
    // =====================================================
    const DEFAULT_SAVE = {
      level: 1, stars: {}, best: {},
      wallet: 60, tp: 0, lifetimeTp: 0,
      boosters: { laser: 1, plusMoves: 1, blackhole: 0 },
      tools: { hammer: 2, shuffle: 1, meteor: 1, drone: 1, swap: 1 },
      ship: { engine: 0, tank: 1, scanner: 0, hull: 0, cargo: 0 },
      skin: "classic", skinsOwned: ["classic"],
      daily: { last: "", streak: 0 },
      loc: "earth", visited: ["earth"], foundN: {}, completed: {},
      tips: {}, sound: true, music: true, vibrate: true, speed: "normal",
      fleet: { tier: 1, owned: [1], mods: { 1: [], 2: [], 3: [], 4: [], 5: [] } },
      am: 0, chips: 0, hearts: { n: 5, t: 0 },
      swaps: {}, luckMiss: {}, newCards: {}, sets: {}, title: "", perks: {}, missions: null, badges: {}, observed: "", stats: {}, seenWorld: {}, obsCons: {}
    };
    let save = JSON.parse(JSON.stringify(DEFAULT_SAVE));
    let migratedFromOld = false;
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && typeof raw === "object") {
        save = { ...save, ...raw };
        for (const k of ["boosters", "tools", "ship", "daily"]) save[k] = { ...DEFAULT_SAVE[k], ...(raw[k] || {}) };
      } else {
        const old = JSON.parse(localStorage.getItem(OLD_SAVE_KEY) || "null");
        if (old && typeof old === "object") {
          migratedFromOld = true;
          save.wallet = Number(old.wallet) || save.wallet;
          save.tools = { ...save.tools, ...(old.tools || {}) };
          save.boosters = { ...save.boosters, ...(old.boosters || {}) };
          if (Array.isArray(old.skinsOwned)) save.skinsOwned = old.skinsOwned;
          if (old.skin) save.skin = old.skin;
          if (old.daily) save.daily = { ...save.daily, ...old.daily };
          save.sound = old.sound !== false; save.music = old.music !== false; save.speed = old.speed || "normal";
        }
      }
    } catch (_) {}
    // 2026-12-22: "느긋하게" (the slowest pace) was the default and felt sluggish; move everyone who never changed it to "보통" once
    if (!["auto", "short", "off"].includes(save.launchFilm)) save.launchFilm = "auto";   // launch films: full the first time a rocket flies, short after
    let speedMoved = false;
    if (!save.speedV2) { if (save.speed === "cozy" && (save.level || 1) > 1) speedMoved = true; if (!save.speed || save.speed === "cozy") save.speed = "normal"; save.speedV2 = 1; }
    save.level = Math.max(1, Number(save.level) || 1);
    for (const k of ["stars", "best", "foundN", "completed", "tips"]) if (!save[k] || typeof save[k] !== "object") save[k] = {};
    if (save.found && typeof save.found === "object") { // v5.0 id-based records -> per-destination counts
      for (const id of Object.keys(save.found)) {
        let dId = id.startsWith("con:") ? "con-" + id.slice(4) : id.split(":")[0];
        if (id.startsWith("star:")) { const nm = id.slice(5); const hit = DESTS.find(d => d.cards.some(c => c[2] === "별" && c[1].split(" · ")[0] === nm)); dId = hit ? hit.id : ""; }
        if (DEST_MAP[dId]) save.foundN[dId] = (save.foundN[dId] || 0) + 1;
      }
      delete save.found;
    }
    if (!Array.isArray(save.visited) || !save.visited.length) save.visited = ["earth"];
    if (!DEST_MAP[save.loc]) save.loc = "earth";
    if (!Array.isArray(save.skinsOwned)) save.skinsOwned = ["classic"];
    for (const k of ["swaps", "luckMiss", "newCards", "sets", "perks", "badges", "stats"]) if (!save[k] || typeof save[k] !== "object") save[k] = {};
    if (typeof save.title !== "string") save.title = "";
    if (typeof save.observed !== "string") save.observed = "";
    if (!save.seenWorld || typeof save.seenWorld !== "object") save.seenWorld = {};
    if (!save.fleet || typeof save.fleet !== "object") save.fleet = JSON.parse(JSON.stringify(DEFAULT_SAVE.fleet));
    if (!Array.isArray(save.fleet.owned) || !save.fleet.owned.length) save.fleet.owned = [1];
    if (!save.fleet.mods || typeof save.fleet.mods !== "object") save.fleet.mods = {};
    for (let t = 1; t <= 5; t++) if (!Array.isArray(save.fleet.mods[t])) save.fleet.mods[t] = [];
    if (!save.fleet.owned.includes(save.fleet.tier)) save.fleet.tier = Math.max(...save.fleet.owned);
    // starting over: the old voyage is set aside, not thrown away, and can be swapped back from the settings
    const ASIDE_KEY = SAVE_KEY + "_aside", KEEP_ON_RESET = ["sound", "music", "vibrate", "speed", "speedV2", "launchFilm", "fxShort"];
    let saveOff = false;   // the page is about to load another save: nothing may write the old one again
    const asideSave = () => { try { const s = JSON.parse(localStorage.getItem(ASIDE_KEY) || "null"); return s && s.level ? s : null; } catch (_) { return null; } };
    function startOver(back) {
      try {
        persistSave(); const now = localStorage.getItem(SAVE_KEY), old = localStorage.getItem(ASIDE_KEY); if (back && !old) return; saveOff = true;
        localStorage.setItem(ASIDE_KEY, now); const fresh = {}; for (const k of KEEP_ON_RESET) if (save[k] !== undefined) fresh[k] = save[k];
        localStorage.setItem(SAVE_KEY, back ? old : JSON.stringify(fresh)); localStorage.removeItem(OLD_SAVE_KEY);
      } catch (_) { saveOff = false; return; }
      location.reload();
    }
    function persistSave() { if (saveOff) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {} }
    if (migratedFromOld) persistSave();

    // =====================================================
    // 4. SHIP & SHOP CATALOG
    // =====================================================
    // engine level n opens zone n
    const ENGINE_COST = [0, 80, 160, 260, 400, 600, 850, 575, 750, 950, 1200, 1500, 1850, 2250];
    const PARTS = {
      tank: { name: L("항속 거리"), icon: "fuel", max: 3, min: 1, cost: [0, 0, 120, 380],
        desc: (l) => L`구간 안에서 ${["", L("가까운 곳만"), L("중간 거리까지"), L("구간 끝까지")][l]} 갈 수 있음` }
    };
    // ---- fleet: five ships, the same ten modules on each. A ship with all ten becomes the next one, free of charge.
    // Modules help exploring, never the puzzle itself. A module's level is the highest ship that carries it, so an upgrade never takes anything away.
    const FULL_MODS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const MODS = [
      { key: "antenna", name: L("안테나"), icon: "scan", fx: (l) => L`밤하늘 관측 때 이름 +${l} · 천문 이벤트 발견 +${20 * l}%` },
      { key: "fuel", name: L("연료통"), icon: "fuel", fx: (l) => L`하트 충전 시간 ${8 * l}% 단축` },
      { key: "solar", name: L("태양 전지판"), icon: "energy", fx: (l) => L`매일 처음 깨는 ${l}판은 탐사 포인트 2배` },
      { key: "scope", name: L("망원경"), icon: "compass", fx: (l) => L`유명·전설 이름 확률 +${2 * l}%` },
      { key: "cargo", name: L("화물칸"), icon: "cargo", fx: (l) => L`판을 깰 때 탐사 포인트 +${5 * l}%` },
      { key: "scanner", name: L("스캐너"), icon: "ruler", fx: (l) => L`이름을 더 발견할 확률 +${8 * l}%` },
      { key: "nav", name: L("항법 컴퓨터"), icon: "chip", fx: (l) => L`유명한 이름이 늦어도 ${10 - l}판 안에 나옴` },
      { key: "lander", name: L("착륙 장치"), icon: "down", fx: (l) => L`새로운 곳에 처음 도착하면 이름 ${2 * l}개 발견` },
      { key: "robot", name: L("탐사 로봇"), icon: "drone", fx: (l) => L`하루 한 번, 다녀온 곳에서 이름 ${l}개를 찾아옴` },
      { key: "engine", name: L("보조 엔진"), icon: "engine", fx: (l) => L`다음 목적지까지 필요한 판 -${l} (많아도 절반까지)` }
    ];
    // the price depends on how many modules the ship already carries, not on which one: cheap to begin with, dear at the end,
    // so a ship fills up over a good stretch of the voyage instead of in one shopping trip
    const MOD_COST = [
      [140, 170, 230, 300, 390, 500, 610, 740, 880, 1030],
      [140, 170, 230, 300, 390, 500, 610, 740, 880, 1030],
      [150, 180, 240, 320, 410, 520, 640, 770, 910, 1070],
      [170, 200, 270, 350, 460, 580, 710, 860, 1020, 1190],
      [210, 260, 340, 450, 580, 740, 910, 1100, 1300, 1520]
    ];
    const modCost = (tier) => MOD_COST[tier - 1][Math.min(9, save.fleet.mods[tier].length)];
    const topShip = () => Math.max(...save.fleet.owned);
    const shipFull = (t) => FULL_MODS.every(i => save.fleet.mods[t].includes(i));
    const upgradeReady = () => save.voy && save.voy.act >= 3 && topShip() < 5 && shipFull(topShip());
    function modLv(key) { const i = MODS.findIndex(m => m.key === key); let l = 0; for (let t = 1; t <= 5; t++) if (save.fleet.mods[t].includes(i)) l = t; return l; }
    const SPARE_TP = 3;   // a name a module would have found where none are left is worth a few exploration points instead
    // 2026-12-23: ships used to be bought, and some parts gave extra moves. Every ship before the newest counts as finished,
    // and what was spent on the removed parts (and on the engines that became cheaper) comes back as exploration points.
    let shipRefund = 0;
    if (!save.fleetV2) {
      if (Array.isArray(save.fleet)) save.fleet = { tier: 1, owned: [1], mods: { 1: [], 2: [], 3: [], 4: [], 5: [] } };
      save.tp = Number(save.tp) || 0;
      const f = save.fleet; f.owned = [...new Set(f.owned.map(Number))].filter(t => t >= 1 && t <= 5).sort((a, b) => a - b); if (!f.owned.length) f.owned = [1];
      const top = Math.max(...f.owned); f.owned = FULL_MODS.slice(1, top + 1); if (!f.owned.includes(f.tier)) f.tier = top;
      for (let t = 1; t <= 5; t++) f.mods[t] = t < top ? [...FULL_MODS] : [...new Set(f.mods[t].map(Number))].filter(i => FULL_MODS.includes(i));
      const old = { scanner: [120, 500, 1500], hull: [200, 600, 1400], cargo: [200, 700, 1600] };
      for (const k in old) { for (let l = 0; l < Math.min(3, Number(save.ship[k]) || 0); l++) shipRefund += old[k][l]; save.ship[k] = 0; }
      [1150, 1500, 1900, 2400, 3000, 3700, 4500].forEach((c, k) => { if (save.ship.engine >= k + 7) shipRefund += c - ENGINE_COST[k + 7]; });
      save.tp += shipRefund; save.fleetV2 = 1; if (shipRefund) persistSave();
    }
    const SUPPLIES = [
      { key: "hammer", kind: "tools", name: L("망치"), icon: "hammer", cost: 60, desc: L("블록 하나나 장애물 한 겹을 이동 없이 부숩니다.") },
      { key: "drone", kind: "tools", name: L("탐사 드론"), icon: "drone", cost: 80, desc: L("드론 5대가 날아가 얼음·운석·사슬·산성 구름 같은 장애물만 골라 부숩니다. 이동 횟수는 그대로예요.") },
      { key: "swap", kind: "tools", name: L("궤도 교체"), icon: "swap", cost: 70, desc: L("판에서 아무 블록 두 개를 골라 자리를 바꿉니다. 떨어져 있어도 돼요. 이동 횟수는 그대로예요.") },
      { key: "meteor", kind: "tools", name: L("유성우"), icon: "meteor", cost: 80, desc: L("고른 칸에 큰 유성이 떨어져 둘레 9칸을 부수고, 작은 유성 4개가 근처에 쏟아집니다. 이동 횟수는 그대로예요.") },
      { key: "shuffle", kind: "tools", name: L("중력 반전"), icon: "flip", cost: 45, desc: L("판 전체의 위아래를 뒤집습니다. 위에 있던 천체가 아래로 가고, 맞춰지는 줄은 바로 터져요. 이동 횟수는 그대로예요.") },
      { key: "laser", kind: "boosters", name: L("탐사선 2개로 출발"), icon: "laser", cost: 70, desc: L("레벨 시작 때 탐사선 블록 2개가 놓입니다.") },
      { key: "plusMoves", kind: "boosters", name: L("이동 +3"), icon: "plus", cost: 80, desc: L("레벨 시작 때 이동 횟수가 3회 늘어납니다.") },
      { key: "blackhole", kind: "boosters", name: L("초신성으로 출발"), icon: "hole", cost: 120, desc: L("레벨 시작 때 초신성 블록 1개가 놓입니다.") }
    ];
    const SKINS = [
      { key: "classic", name: L("백색 탐사선"), hull: "#F2EAD6", trim: "#7FD4D8", flame: "#7FD4D8", cost: 0 },
      { key: "brass", name: L("황동 범선"), hull: "#E8C77E", trim: "#8A5A24", flame: "#F6B53C", cost: 220 },
      { key: "aurora", name: L("오로라"), hull: "#BFF2DE", trim: "#7A5FC0", flame: "#4FCB9C", cost: 320 },
      { key: "ember", name: L("적색 거성"), hull: "#F2B0A0", trim: "#5A1E18", flame: "#EE8A7A", cost: 420 },
      { key: "nocturne", name: L("야상곡"), hull: "#4A5480", trim: "#F0D394", flame: "#A88BE8", cost: 560 },
      { key: "taegeuk", name: L("태극 항로"), hull: "#F4F1EA", trim: "#C8323C", flame: "#2F5FB8", cost: 0, reward: "korea" },
      { key: "midsummer", name: L("한여름 밤"), hull: "#2E2A5E", trim: "#9FE0B0", flame: "#C9A6F2", cost: 0, reward: "shakespeare" },
      { key: "palette", name: L("화가의 팔레트"), hull: "#F2D9A8", trim: "#2F6FB0", flame: "#E8583C", cost: 0, reward: "painters" },
      { key: "spring", name: L("봄밤"), hull: "#F7D8E2", trim: "#6BA368", flame: "#F49AB4", cost: 0, reward: "spring" },
      { key: "summer", name: L("여름 은하수"), hull: "#1E3A66", trim: "#F0D394", flame: "#7FD4D8", cost: 0, reward: "summer" },
      { key: "autumn", name: L("가을 사각형"), hull: "#E8B474", trim: "#6A3A1E", flame: "#F08A3C", cost: 0, reward: "autumn" },
      { key: "winter", name: L("겨울 대삼각형"), hull: "#DCE8F4", trim: "#3A6FB0", flame: "#BFE0FF", cost: 0, reward: "winter" },
      { key: "antimatter", name: L("반물질 결정"), hull: "#2A1E4A", trim: "#C8B8FF", flame: "#E890FF", cost: 0, am: 1500 },
      { key: "quasar", name: L("퀘이사"), hull: "#0E1838", trim: "#7FD4D8", flame: "#FFFFFF", cost: 0, am: 3000 },
      { key: "captain", name: L("선장의 금장"), hull: "#1B2A4A", trim: "#F0D394", flame: "#FFE6A8", cost: 0, captain: 1 }
    ];
    const DAILY_REWARDS = [
      { label: L("에너지 40"), give: { wallet: 40 }, icon: "energy" },
      { label: L("망치 1"), give: { tools: { hammer: 1 } }, icon: "hammer" },
      { label: L("탐사 포인트 60"), give: { tp: 60 }, icon: "compass" },
      { label: L("중력 반전 1"), give: { tools: { shuffle: 1 } }, icon: "flip" },
      { label: L("탐사선 출발 1"), give: { boosters: { laser: 1 } }, icon: "laser" },
      { label: L("에너지 120"), give: { wallet: 120 }, icon: "energy" },
      { label: L("초신성 출발 1 + 탐사 포인트 200"), give: { boosters: { blackhole: 1 }, tp: 200 }, icon: "hole", big: true }
    ];
