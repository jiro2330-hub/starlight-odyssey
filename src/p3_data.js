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
      document.title = "Byeolnaru";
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
      level: I(`<circle cx="12" cy="12" r="9"/><path d="M3 12h4.5M16.5 12H21"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>`),
      cube: I(`<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>`),
      compass: I(`<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>`),
      fuel: I(`<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M8 7h4"/>`),
      scan: I(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>`),
      rocket: I(`<path d="M12 2.5c3 2.6 4.3 6.4 4.3 10.4L18.5 16l-2.4 2.2H7.9L5.5 16l2.2-3.1c0-4 1.3-7.8 4.3-10.4z"/><path d="M10 21.5h4"/>`),
      star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2l-6 3.3 1.3-6.7-5-4.6 6.8-.8z"/></svg>`,
      // home v8 (design H2): thin-line instruments, drawn for this game
      omap: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none"/><ellipse cx="16" cy="16" rx="7" ry="5" transform="rotate(-18 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="9" transform="rotate(-18 16 16)" stroke-dasharray="2 2.4"/><circle cx="27.6" cy="12.2" r="2.2" fill="currentColor" stroke="none"/></svg>`,
      ocam: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 10h6l2-4h8l2 4h6v15H4z"/><circle cx="16" cy="17" r="5"/></svg>`,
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
    const GAME_VERSION = "7.1";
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
      B({ id: "pluto", name: L("명왕성"), en: "Pluto", cat: "small", catLabel: L("왜소행성"), parent: L("카이퍼대"), dist: L("59억 km"), p1: "#F4E2BC", p2: "#BC8A55", p3: "#6E4524", a1: "#D9A060", a2: "#4E4AA8", ambient: "frost", render: "pluto",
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
    const NEW_PLACES = new Set(["ltt9779", "mycn18", "cartwheel", "hd189733", "kelt9", "k218", "k2141", "pso318", "wasp12", "veil", "bubble", "rspup", "blackeye", "pds70", "hd80606", "hr8799", "lhs1140", "ic63", "westerlund2", "m82", "stephan", "hoag", "abell2218", "proxima", "kepler16", "tres2", "wasp76", "wasp107", "helix", "m13", "cena", "m101", "mice", "gj367", "osiris", "betapic", "toi178", "etacar", "v838", "m15", "dcluster", "ngc1300", "pera", "wasp17", "kepler452", "kepler51", "kepler90", "trifid", "sn1987a", "tuc47", "m74", "m83", "arp273", "psrb1257", "ngc2392", "m29", "tarantula", "m4", "ngc1365", "charon", "hyperion", "janus", "pan", "hartley2"]);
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
      add("z7", "pds70", "태어나는 행성", "Newborn planet PDS 70 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("센타우루스자리"), dist: L("약 370광년"), num: 370, style: "51peg", ra: 212.04, dec: -41.40, range: 1, p1: "#FFB98A", p2: "#C24A22", p3: "#3A1A12",
        fact: L("먼지 원반의 빈틈에서 지금도 자라고 있는 아기 행성이에요. 나이가 약 500만 살이에요."), more: L("원반의 가스를 끌어모으며 커지고 있어요. 바깥쪽에서도 또 하나의 행성이 함께 자라고 있어요.") }, [
        c("PDS 70 b", "PDS 70 b", L("외계 행성"), L("2018년에 사진으로 확인된, 태어나는 중인 행성"), 1),
        c("PDS 70 c", "PDS 70 c", L("외계 행성"), L("바깥쪽에서 함께 자라는 행성. 둘레에 위성을 만들 수 있는 먼지 원반이 보임"), 1),
        c("원시 행성 원반", "Protoplanetary disc", L("우주 용어"), L("어린 별을 둘러싼 가스와 먼지의 원반. 행성이 태어나는 곳"), 0),
        c("오물이", "Omuri", L("상상의 생물"), L("늘 배고픈 아기 행성 새. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "hd80606", "혜성 같은 행성", "Comet-like planet HD 80606 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("큰곰자리"), dist: L("약 215광년"), num: 215, style: "51peg", ra: 140.66, dec: 50.60, range: 1, p1: "#FFC27A", p2: "#A03A1A", p3: "#5A4A70",
        fact: L("혜성처럼 길쭉한 길을 111일에 한 바퀴 돌아요. 별을 스칠 때면 여섯 시간 만에 온도가 약 700도나 올라가요."), more: L("대부분의 시간은 별에서 먼 추운 곳에서 보내고, 하루도 안 되는 동안 별 곁을 휙 돌아 나와요.") }, [
        c("HD 80606 b", "HD 80606 b", L("외계 행성"), L("2001년에 찾은, 아주 길쭉한 길을 도는 거대 행성"), 1),
        c("이심률", "Eccentricity", L("우주 용어"), L("궤도가 얼마나 길쭉한지를 나타내는 값. 이 행성은 0.93으로 매우 큼"), 0),
        c("빼꼼이", "Ppaekkomi", L("상상의 생물"), L("따뜻할 때만 껍데기를 여는 조개. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "hr8799", "네 행성의 별", "Four-planet star HR 8799", { cat: "star", catLabel: L("별과 행성계"), parent: L("페가수스자리"), dist: L("약 133광년"), num: 133, style: "vega", ra: 346.87, dec: 21.13, range: 1, p1: "#DDE8FF", p2: "#86B6FF", p3: "#E08A4A",
        fact: L("목성보다 무거운 행성 넷이 도는 모습이 실제 사진으로 찍힌 별이에요."), more: L("행성들이 45년에서 460년쯤에 한 바퀴를 돌아요. 여러 해 동안 찍은 사진을 이으면 도는 모습이 보여요.") }, [
        c("HR 8799", "HR 8799", L("별"), L("태어난 지 몇천만 년밖에 안 된 젊은 별"), 1),
        c("HR 8799 e", "HR 8799 e", L("외계 행성"), L("네 행성 가운데 가장 안쪽을 도는 행성. 2010년에 찾음"), 0),
        c("HR 8799 b", "HR 8799 b", L("외계 행성"), L("네 행성 가운데 가장 바깥을 도는 행성"), 0),
        c("직접 촬영", "Direct imaging", L("관측 방법"), L("별빛을 가리고 행성의 빛을 직접 찍는 방법"), 0)]);
      add("z7", "lhs1140", "얼음 눈동자 행성", "Eyeball planet LHS 1140 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("고래자리"), dist: L("약 49광년"), num: 49, style: "51peg", ra: 11.25, dec: -15.27, range: 1, p1: "#EAF6FF", p2: "#4FA8D8", p3: "#0F4A7A",
        fact: L("얼음으로 덮인 채, 별을 바라보는 한가운데만 둥근 바다로 녹아 있을지 모르는 행성이에요."), more: L("계산으로는 바다의 지름이 약 4,000km예요. 온통 얼음일 수도 있어서 아직 확인하는 중이에요.") }, [
        c("LHS 1140 b", "LHS 1140 b", L("외계 행성"), L("2017년에 찾은, 지구보다 1.7배쯤 큰 행성"), 1),
        c("눈동자 행성", "Eyeball planet", L("행성 종류"), L("한쪽만 늘 별을 바라보아 가운데가 눈동자처럼 녹아 있을 것으로 상상한 행성"), 0),
        c("쪼르르", "Jjoreureu", L("상상의 생물"), L("얼음 위를 배로 미끄러지는 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "ic63", "유령 성운", "Ghost Nebula IC 63", { cat: "deep", catLabel: L("성운"), parent: L("카시오페이아자리"), dist: L("약 550광년"), num: 550, style: "ring", l: 123.6, range: 1, p1: "#FFB0B8", p2: "#E0404A", p3: "#5A7FE0",
        fact: L("가까운 별의 강한 빛에 깎이며 흩날리는 모습이 유령을 닮은 성운이에요. 별명은 '카시오페이아의 유령'이에요."), more: L("수소는 붉게 빛나고, 먼지는 별빛을 되비춰 푸르게 보여요. 성운을 비추는 별은 카시오페이아자리 가운데 있는 감마별이에요.") }, [
        c("유령 성운", "IC 63", L("성운"), L("카시오페이아의 유령이라는 별명을 가진 성운"), 1),
        c("카시오페이아 감마", "Gamma Cassiopeiae", L("별"), L("W 모양 한가운데에서 빛나는, 맨눈에도 보이는 별"), 0),
        c("너울이", "Neouri", L("상상의 생물"), L("빛에 흩날리는 가스 속의 꼬마 유령. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "westerlund2", "웨스터룬드 2", "Westerlund 2", { cat: "deep", catLabel: L("산개성단"), parent: L("용골자리"), dist: L("약 2만 광년"), num: 20000, style: "pleiades", l: 284.3, range: 1, p1: "#CFE0FF", p2: "#6A8AE8", p3: "#E08A5A",
        fact: L("약 200만 살밖에 안 된 어린 별 3,000개쯤이 모여 있는 성단이에요."), more: L("뜨거운 별들의 빛과 바람이 둘레의 가스를 깎아 기둥과 절벽을 만들고, 그곳에서 또 새 별이 태어나요.") }, [
        c("웨스터룬드 2", "Westerlund 2", L("산개성단"), L("스웨덴 천문학자 벵트 웨스터룬드의 이름을 딴 성단"), 1),
        c("검 29", "Gum 29", L("성운"), L("웨스터룬드 2를 품고 있는 별 공장"), 0),
        c("별 요람", "Stellar nursery", L("우주 용어"), L("가스가 모여 별이 태어나는 곳을 이르는 말"), 0)]);
      add("z13", "m82", "시가 은하", "Cigar Galaxy", { cat: "deep", catLabel: L("불규칙 은하"), parent: L("큰곰자리"), dist: L("약 1,200만 광년"), num: 12000000, style: "sombrero", ra: 148.97, dec: 69.68, range: 1, p1: "#FFE3B8", p2: "#E0403A", p3: "#8FA8E0",
        fact: L("옆에서 본 길쭉한 은하예요. 가운데에서 붉은 가스를 위아래로 뿜어내고 있어요."), more: L("가운데에서는 우리은하보다 열 배쯤 빠르게 별이 태어나요. 이웃 은하 M81이 끌어당긴 영향으로 봐요.") }, [
        c("시가 은하", "M82", L("불규칙 은하"), L("1774년 요한 보데가 찾은 은하. 메시에 목록 82번"), 1),
        c("폭발적 별 탄생 은하", "Starburst galaxy", L("은하 종류"), L("보통 은하보다 훨씬 빠르게 별이 태어나는 은하"), 0),
        c("은하풍", "Galactic wind", L("우주 현상"), L("수많은 별과 초신성의 힘으로 은하 밖까지 뿜어져 나가는 가스"), 0)]);
      add("z13", "stephan", "스테판의 오중주", "Stephan's Quintet", { cat: "deep", catLabel: L("은하 무리"), parent: L("페가수스자리"), dist: L("약 2억 9천만 광년"), num: 290000000, style: "antennae", ra: 338.99, dec: 33.96, range: 1, p1: "#FFE3C8", p2: "#E08AA0", p3: "#8FB0FF",
        fact: L("다섯 은하가 모여 있는 것처럼 보여요. 사실 넷만 함께 있고, 하나는 훨씬 가까이에 있어요."), more: L("멀리 있는 네 은하는 서로 끌어당기며 모습이 일그러지고 있어요. 부딪힌 가스에서 커다란 충격파도 생겼어요.") }, [
        c("스테판의 오중주", "HCG 92", L("은하 무리"), L("1877년 에두아르 스테판이 찾은, 처음 알려진 은하 무리"), 1),
        c("NGC 7320", "NGC 7320", L("나선 은하"), L("약 4천만 광년 거리에 있어 우연히 겹쳐 보이는 은하"), 1),
        c("NGC 7319", "NGC 7319", L("나선 은하"), L("막대와 팔이 또렷한 일그러진 은하"), 0),
        c("NGC 7318", "NGC 7318", L("충돌 은하"), L("두 은하가 겹쳐 있는 모습. 하나가 빠르게 뛰어들고 있음"), 0),
        c("NGC 7317", "NGC 7317", L("타원 은하"), L("무리에서 가장 매끈해 보이는 은하"), 0)]);
      add("z13", "hoag", "호그의 천체", "Hoag's Object", { cat: "deep", catLabel: L("고리 은하"), parent: L("뱀자리"), dist: L("약 6억 광년"), num: 600000000, style: "whirlpool", ra: 229.31, dec: 21.59, range: 1, p1: "#CFE0FF", p2: "#6A8AE8", p3: "#FFD98A",
        fact: L("노란 공처럼 뭉친 늙은 별들을 푸른 별의 고리가 거의 완벽한 원으로 두르고 있는 은하예요."), more: L("고리와 가운데 사이는 텅 비어 보여요. 어떻게 이런 모양이 되었는지는 아직 몰라요.") }, [
        c("호그의 천체", "Hoag's Object", L("고리 은하"), L("1950년 아트 호그가 찾은, 고리가 둥근 은하"), 1),
        c("고리 은하", "Ring galaxy", L("은하 종류"), L("별이 고리 모양으로 모인 드문 은하"), 0),
        c("팽글이", "Paenggeuri", L("상상의 생물"), L("고리를 따라 달리는 별 강아지. 이 게임이 지어낸 생물"), 1)]);
      add("z13", "abell2218", "아벨 2218", "Abell 2218", { cat: "deep", catLabel: L("은하단"), parent: L("용자리"), dist: L("약 20억 광년"), num: 2000000000, style: "antennae", ra: 248.97, dec: 66.21, range: 1, p1: "#FFE3A8", p2: "#E0A050", p3: "#7FA8FF",
        fact: L("수많은 은하가 모인 무게로 뒤쪽 은하의 빛을 휘어 활 모양으로 보이게 하는 은하단이에요."), more: L("아인슈타인이 내다본 '중력 렌즈'예요. 멀고 희미한 은하를 밝고 크게 보여 주는 자연의 돋보기 노릇을 해요.") }, [
        c("아벨 2218", "Abell 2218", L("은하단"), L("조지 아벨이 만든 은하단 목록의 2218번"), 1),
        c("중력 렌즈", "Gravitational lens", L("우주 현상"), L("무거운 천체가 뒤에서 오는 빛을 휘어 모으는 현상"), 0),
        c("빛의 활", "Giant arc", L("우주 현상"), L("중력 렌즈로 길게 늘어나 활처럼 보이는 먼 은하의 모습"), 0)]);
      add("z7", "proxima", "가장 가까운 외계 행성", "Nearest exoplanet Proxima b", { cat: "planet", catLabel: L("외계 행성"), parent: L("센타우루스자리"), dist: L("약 4.2광년"), num: 4.2, style: "51peg", ra: 217.43, dec: -62.68, range: 1, p1: "#E0A088", p2: "#7A3A2A", p3: "#2A3A5A",
        fact: L("태양에서 가장 가까운 별, 프록시마 센타우리를 도는 지구만 한 행성이에요."), more: L("별이 작고 붉어서 가까이 돌아도 지나치게 뜨겁지는 않아요. 하지만 별이 자주 강한 불꽃을 내뿜어 공기가 남아 있는지는 아직 몰라요.") }, [
        c("프록시마 b", "Proxima Centauri b", L("외계 행성"), L("2016년에 찾은, 지구에서 가장 가까운 외계 행성"), 1),
        c("별의 불꽃", "Stellar flare", L("우주 현상"), L("별 겉면에서 갑자기 터져 나오는 강한 빛과 입자"), 0),
        c("새록이", "Saerogi", L("상상의 생물"), L("붉은 별의 불꽃을 견디는 새싹. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "kepler16", "두 태양의 행성", "Two-sun planet Kepler-16 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("백조자리"), dist: L("약 245광년"), num: 245, style: "51peg", ra: 289.08, dec: 51.76, range: 1, p1: "#FFE3A8", p2: "#C98A6A", p3: "#5A3A4A",
        fact: L("두 별의 둘레를 함께 도는 행성이에요. 이곳에서는 하늘에 해가 둘 떠요."), more: L("별 하나는 주황빛, 다른 하나는 작고 붉은빛이에요. 토성만 한 이 행성은 229일에 한 바퀴를 돌아요.") }, [
        c("케플러-16 b", "Kepler-16 b", L("외계 행성"), L("두 별을 함께 돈다는 것이 분명하게 확인된 첫 행성"), 1),
        c("쌍성 주위 행성", "Circumbinary planet", L("행성 종류"), L("두 별을 한꺼번에 도는 행성"), 0),
        c("해바리", "Haebari", L("상상의 생물"), L("두 해의 빛을 모두 좋아하는 꽃. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "tres2", "가장 어두운 행성", "Darkest planet TrES-2 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("용자리"), dist: L("약 700광년"), num: 700, style: "51peg", ra: 286.81, dec: 49.32, range: 1, p1: "#5A4AA0", p2: "#15102E", p3: "#A02A1A",
        fact: L("비치는 빛의 1%도 되돌려 보내지 않는, 석탄보다 까만 행성이에요."), more: L("왜 이렇게 까만지는 아직 확실하지 않아요. 스스로 뜨거워서 아주 희미하게 붉은빛을 낼 것으로 짐작해요.") }, [
        c("TrES-2 b", "TrES-2 b", L("외계 행성"), L("2006년에 찾은, 알려진 행성 가운데 가장 어두운 축에 드는 행성"), 1),
        c("반사율", "Albedo", L("우주 용어"), L("받은 빛 가운데 얼마나 되돌려 보내는지를 나타내는 값"), 0),
        c("까망이", "Kkamangi", L("상상의 생물"), L("빛을 삼키는 구름 속에 숨은 고양이. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "wasp76", "쇠 비 행성", "Iron rain planet WASP-76 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("물고기자리"), dist: L("약 640광년"), num: 640, style: "51peg", ra: 26.63, dec: 2.70, range: 1, p1: "#FFC27A", p2: "#E0502A", p3: "#3A4468",
        fact: L("늘 낮인 쪽은 쇠가 끓어 증기가 될 만큼 뜨거워요. 그 쇠가 밤 쪽에서 비로 내릴지도 몰라요."), more: L("낮 쪽의 온도는 2,400°C가 넘어요. 강한 바람이 쇠 증기를 서늘한 밤 쪽으로 실어 나르는 것으로 짐작해요.") }, [
        c("WASP-76 b", "WASP-76 b", L("외계 행성"), L("2013년에 발표된 초고온 목성"), 1),
        c("쇠 비", "Iron rain", L("날씨"), L("밤 쪽에서 식은 쇠 증기가 방울져 떨어질 것으로 짐작하는 비"), 0),
        c("방울이", "Bangguri", L("상상의 생물"), L("낮에서 밤으로 흘러가는 쇠 방울. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "wasp107", "솜사탕 행성", "Candy floss planet WASP-107 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("처녀자리"), dist: L("약 210광년"), num: 210, style: "51peg", ra: 188.39, dec: -10.15, range: 1, p1: "#FFD0E6", p2: "#A8B8F5", p3: "#F2A8D4",
        fact: L("크기는 목성과 비슷한데 무게는 목성의 10분의 1쯤밖에 안 되는, 솜사탕처럼 가벼운 행성이에요."), more: L("헬륨 가스가 우주로 새어 나가 꼬리처럼 늘어져 있어요.") }, [
        c("WASP-107 b", "WASP-107 b", L("외계 행성"), L("2017년에 발표된, 아주 가볍게 부푼 행성"), 1),
        c("모래 구름", "Sand clouds", L("구름"), L("제임스 웹 우주망원경이 찾은, 고운 모래 알갱이로 된 구름"), 0),
        c("몽실이", "Mongsiri", L("상상의 생물"), L("친구를 만나면 뭉치는 구름 덩이. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "helix", "나선 성운", "Helix Nebula", { cat: "deep", catLabel: L("행성상 성운"), parent: L("물병자리"), dist: L("약 650광년"), num: 650, style: "ring", l: 36.2, range: 1, p1: "#8FF0F5", p2: "#FF7A4A", p3: "#FFE3C0",
        fact: L("커다란 눈처럼 보이는 성운이에요. 태양을 닮은 별이 죽어 가며 벗어 던진 가스예요."), more: L("가까이에 있는 행성상 성운 가운데 하나예요. 고리 안쪽에는 혜성을 닮은 가스 덩이가 수천 개 줄지어 있어요.") }, [
        c("나선 성운", "NGC 7293", L("행성상 성운"), L("'신의 눈'이라는 별명으로도 불리는 성운"), 1),
        c("혜성 모양 매듭", "Cometary knots", L("성운 무늬"), L("머리와 꼬리가 있는 가스 덩이. 머리 하나가 태양계보다 큼"), 0),
        c("백색 왜성", "White dwarf", L("별 종류"), L("성운 한가운데 남은, 작고 뜨거운 별의 속알맹이"), 0)]);
      add("z11", "m13", "헤라클레스 성단", "Hercules Cluster M13", { cat: "deep", catLabel: L("구상성단"), parent: L("헤라클레스자리"), dist: L("2만 광년이 넘음"), num: 22000, style: "omegacen", l: 59, range: 1, p1: "#FFE9C0", p2: "#FFC27A", p3: "#A8C0FF",
        fact: L("늙은 별 수십만 개가 공처럼 모여 있는 성단이에요. 나이가 120억 살이 넘어요."), more: L("1974년 사람들은 아레시보 전파망원경으로 이곳을 향해 지구를 소개하는 전파 편지를 보냈어요.") }, [
        c("헤라클레스 성단", "M13", L("구상성단"), L("1714년 에드먼드 핼리가 찾은 성단. 메시에 목록 13번"), 1),
        c("아레시보 메시지", "Arecibo message", L("전파 편지"), L("숫자와 사람, 태양계를 점으로 그려 보낸 편지. 도착하려면 2만 년이 넘게 걸림"), 1),
        c("청색 낙오성", "Blue straggler", L("별 종류"), L("늙은 별들 사이에서 유난히 젊고 푸르게 보이는 별"), 0)]);
      add("z13", "cena", "센타우루스자리 A", "Centaurus A", { cat: "deep", catLabel: L("전파 은하"), parent: L("센타우루스자리"), dist: L("약 1,100만 광년"), num: 11000000, style: "sombrero", ra: 201.37, dec: -43.02, range: 1, p1: "#FFE3B8", p2: "#8A4A2A", p3: "#8FB0FF",
        fact: L("밝은 은하 한가운데를 검은 먼지 띠가 가로지르고, 블랙홀이 두 갈래로 제트를 뿜어내요."), more: L("오래전에 나선 은하를 삼킨 흔적이 먼지 띠로 남은 것으로 봐요.") }, [
        c("센타우루스자리 A", "NGC 5128", L("전파 은하"), L("1826년 제임스 던롭이 찾은 은하"), 1),
        c("제트", "Jet", L("우주 현상"), L("블랙홀 둘레에서 빛에 가까운 빠르기로 뿜어져 나가는 물질의 줄기"), 0),
        c("전파 은하", "Radio galaxy", L("은하 종류"), L("전파를 아주 강하게 내는 은하"), 0)]);
      add("z13", "m101", "바람개비 은하", "Pinwheel Galaxy", { cat: "deep", catLabel: L("나선 은하"), parent: L("큰곰자리"), dist: L("약 2,500만 광년"), num: 25000000, style: "whirlpool", ra: 210.80, dec: 54.35, range: 1, p1: "#CFE0FF", p2: "#6A8AE8", p3: "#FF8AA0",
        fact: L("바람개비를 정면에서 본 것 같은 은하예요. 지름이 약 17만 광년으로 우리은하보다 훨씬 커요."), more: L("느슨한 팔마다 푸른 어린 별과 붉은 별 공장이 줄지어 있어요. 별이 적어도 1조 개는 있을 것으로 봐요.") }, [
        c("바람개비 은하", "M101", L("나선 은하"), L("1781년 피에르 메셍이 찾은 은하. 메시에 목록 101번"), 1),
        c("초신성 2023ixf", "SN 2023ixf", L("초신성"), L("2023년 5월 이 은하에서 터진 초신성. 작은 망원경으로도 보였음"), 1),
        c("나선팔", "Spiral arm", L("은하 구조"), L("가스와 어린 별이 모여 밝게 빛나는 은하의 팔"), 0)]);
      add("z13", "mice", "생쥐 은하", "The Mice", { cat: "deep", catLabel: L("충돌 은하"), parent: L("머리털자리"), dist: L("약 3억 광년"), num: 300000000, style: "antennae", ra: 191.54, dec: 30.73, range: 1, p1: "#FFE3C8", p2: "#8FB0FF", p3: "#E08AA0",
        fact: L("긴 꼬리를 늘어뜨린 두 은하예요. 생쥐 두 마리가 노는 것처럼 보여 이런 이름이 붙었어요."), more: L("두 은하는 한 번 서로를 뚫고 지나갔고, 앞으로 다시 만나 언젠가 하나로 합쳐질 것으로 봐요.") }, [
        c("생쥐 은하", "NGC 4676", L("충돌 은하"), L("긴 꼬리를 가진 한 쌍의 은하"), 1),
        c("조석 꼬리", "Tidal tail", L("은하 구조"), L("두 은하가 스칠 때 끌려 나온 별과 가스의 긴 줄기"), 0),
        c("살금이", "Salgeumi", L("상상의 생물"), L("은하의 꼬리를 타고 노는 별 생쥐. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "gj367", "쇠공 행성", "Iron planet GJ 367 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("돛자리"), dist: L("약 31광년"), num: 31, style: "51peg", ra: 146.12, dec: -45.78, range: 1, p1: "#E8F0FF", p2: "#8E9DB8", p3: "#E0702A",
        fact: L("지구보다 작은데 거의 쇠로 되어 있는 행성이에요. 1년이 7.7시간밖에 안 돼요."), more: L("원래는 더 컸는데 겉이 벗겨지고 속의 쇠만 남은 것일지도 몰라요. 별에 아주 가까워 낮 쪽은 몹시 뜨거워요.") }, [
        c("GJ 367 b", "GJ 367 b", L("외계 행성"), L("2021년에 발표된, 지구 지름의 약 0.7배인 작은 행성"), 1),
        c("초단주기 행성", "Ultra-short-period planet", L("행성 종류"), L("하루가 지나기 전에 별을 한 바퀴 도는 행성"), 0),
        c("뚝딱이", "Ttukttagi", L("상상의 생물"), L("쇠 행성에서 망치를 두드리는 대장장이. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "osiris", "오시리스 행성", "Osiris HD 209458 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("페가수스자리"), dist: L("약 157광년"), num: 157, style: "51peg", ra: 330.79, dec: 18.88, range: 1, p1: "#DCE9FF", p2: "#6A8AE0", p3: "#C9B2FF",
        fact: L("대기가 우주로 새어 나가 혜성처럼 긴 꼬리를 끄는 행성이에요."), more: L("별에 너무 가까워 수소가 끓어오르듯 빠져나가요. 1초에 적어도 1만 톤이 새어 나가는 것으로 어림해요.") }, [
        c("오시리스", "HD 209458 b", L("외계 행성"), L("별 앞을 지나가는 모습이 처음 관측된 외계 행성"), 1),
        c("별 앞 지나가기", "Transit", L("관측 방법"), L("행성이 별 앞을 지날 때 별빛이 어두워지는 것을 재는 방법"), 0),
        c("나풀이", "Napuri", L("상상의 생물"), L("새어 나온 가스로 된 날개를 가진 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "betapic", "팽이 행성", "Spinning planet Beta Pictoris b", { cat: "planet", catLabel: L("외계 행성"), parent: L("화가자리"), dist: L("약 63광년"), num: 63, style: "51peg", ra: 86.82, dec: -51.07, range: 1, p1: "#FFD9A8", p2: "#E0602A", p3: "#6A1E14",
        fact: L("하루가 여덟 시간쯤밖에 안 되는, 아주 빠르게 도는 거대한 행성이에요."), more: L("태어난 지 2천만 년쯤 된 어린 행성이라 아직 뜨겁게 빛나요. 별 둘레에는 커다란 먼지 원반이 있어요.") }, [
        c("화가자리 베타 b", "Beta Pictoris b", L("외계 행성"), L("사진으로 직접 찍힌, 목성보다 훨씬 무거운 행성"), 1),
        c("먼지 원반", "Debris disk", L("우주 현상"), L("소행성과 혜성이 부서져 생긴 먼지가 별을 둘러싼 원반"), 0),
        c("뱅그리", "Baenggeuri", L("상상의 생물"), L("팽이처럼 도는 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "toi178", "박자 맞추는 행성들", "Rhythm planets TOI-178", { cat: "planet", catLabel: L("외계 행성"), parent: L("조각가자리"), dist: L("약 200광년"), num: 200, style: "51peg", ra: 7.30, dec: -30.45, range: 1, p1: "#FFD0A0", p2: "#7FC8F0", p3: "#9A98F5",
        fact: L("행성 여섯 가운데 다섯이 박자를 맞춰 별을 돌아요."), more: L("가장 안쪽 행성을 뺀 다섯이 18, 9, 6, 4, 3바퀴로 딱 맞아떨어져요. 음악으로 치면 저마다 다른 박자로 연주하는 셈이에요.") }, [
        c("TOI-178", "TOI-178", L("행성계"), L("행성 여섯을 거느린 별"), 1),
        c("궤도 공명", "Orbital resonance", L("우주 용어"), L("여러 천체가 도는 시간이 간단한 정수의 비로 맞아떨어지는 것"), 0),
        c("딸랑이", "Ttallangi", L("상상의 생물"), L("저마다 다른 박자로 노래하는 방울 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "etacar", "용골자리 에타", "Eta Carinae", { cat: "deep", catLabel: L("폭발하는 별"), parent: L("용골자리"), dist: L("약 7,500광년"), num: 7500, style: "crab", l: 287.6, range: 1, p1: "#FFE0C8", p2: "#E07A5A", p3: "#A070D0",
        fact: L("커다란 가스 방울 두 개를 양쪽으로 뿜어낸 별이에요. 무거운 별 둘이 서로를 돌고 있어요."), more: L("1840년대에 큰 폭발을 일으켜 1843년에는 밤하늘에서 두 번째로 밝은 별이 됐어요. 그러고도 별은 살아남았어요.") }, [
        c("용골자리 에타", "Eta Carinae", L("쌍성"), L("둘을 합치면 태양보다 수백만 배 밝은 별"), 1),
        c("호문쿨루스 성운", "Homunculus Nebula", L("성운"), L("1840년대 폭발로 뿜어져 나온 두 갈래 가스 방울"), 1),
        c("대폭발", "Great Eruption", L("우주 현상"), L("별이 부서지지 않고 많은 물질을 뿜어낸 폭발"), 0)]);
      add("z11", "v838", "외뿔소자리 V838", "V838 Monocerotis", { cat: "deep", catLabel: L("폭발한 별"), parent: L("외뿔소자리"), dist: L("약 2만 광년"), num: 20000, style: "crab", l: 217.8, range: 1, p1: "#FFD0A8", p2: "#FF5A34", p3: "#8A4A3A",
        fact: L("2002년에 갑자기 태양의 60만 배로 밝아졌다가 아주 붉은 별로 바뀐 별이에요."), more: L("폭발한 빛이 둘레의 먼지를 차례로 비추어, 먼지 구름이 해마다 커지는 것처럼 보였어요.") }, [
        c("외뿔소자리 V838", "V838 Mon", L("붉은 초거성"), L("2002년 1월 갑자기 밝아진 별"), 1),
        c("빛 메아리", "Light echo", L("우주 현상"), L("먼지에 부딪혀 되돌아온 빛이 늦게 도착해 보이는 것"), 0),
        c("별의 합쳐짐", "Stellar merger", L("우주 현상"), L("두 별이 부딪혀 하나가 되는 일. 이 별이 밝아진 까닭으로 꼽힘"), 0)]);
      add("z11", "m15", "페가수스 성단", "Pegasus Cluster M15", { cat: "deep", catLabel: L("구상성단"), parent: L("페가수스자리"), dist: L("약 3만 5천 광년"), num: 35000, style: "omegacen", l: 65.0, range: 1, p1: "#FFF0D8", p2: "#FFB878", p3: "#8FB0FF",
        fact: L("알려진 구상성단 가운데 별이 가장 빽빽한 곳 가운데 하나예요. 나이는 약 120억 살이에요."), more: L("별이 가운데로 몰려들어 한복판이 눈부시게 밝아요. 그 속에 블랙홀이 있을지도 몰라요.") }, [
        c("페가수스 성단", "M15", L("구상성단"), L("1746년 장도미니크 마랄디가 찾은 성단. 메시에 목록 15번"), 1),
        c("피즈 1", "Pease 1", L("행성상 성운"), L("1928년에 찾은, 구상성단 안에서 처음 발견된 행성상 성운"), 1),
        c("중심핵 붕괴", "Core collapse", L("우주 용어"), L("성단의 별들이 가운데로 몰려 아주 빽빽해지는 일"), 0)]);
      add("z11", "dcluster", "페르세우스 이중성단", "Double Cluster", { cat: "deep", catLabel: L("산개성단"), parent: L("페르세우스자리"), dist: L("약 7,500광년"), num: 7500, style: "omegacen", l: 135.0, range: 1, p1: "#DCE9FF", p2: "#7FA8FF", p3: "#FF8A5A",
        fact: L("어린 별 무리 둘이 나란히 있는 곳이에요. 어두운 밤에는 맨눈으로도 보여요."), more: L("두 성단의 나이는 1,400만 살쯤으로 비슷해요. 수백 광년밖에 떨어져 있지 않아요.") }, [
        c("이중성단", "NGC 869 · NGC 884", L("산개성단"), L("나란히 붙어 있는 두 성단"), 1),
        c("산개성단", "Open cluster", L("성단 종류"), L("같은 구름에서 태어난 어린 별들이 느슨하게 모인 무리"), 0),
        c("페르세우스 팔", "Perseus Arm", L("은하 구조"), L("두 성단이 자리한 우리은하의 나선팔"), 0)]);
      add("z13", "ngc1300", "막대 나선 은하", "Barred Spiral NGC 1300", { cat: "deep", catLabel: L("막대 나선 은하"), parent: L("에리다누스자리"), dist: L("약 7천만 광년"), num: 70000000, style: "whirlpool", ra: 49.92, dec: -19.41, range: 1, p1: "#FFE3B8", p2: "#7FA8FF", p3: "#FF8AA0",
        fact: L("별로 된 곧은 막대가 한가운데를 가로지르고, 막대 양 끝에서 나선팔이 뻗어 나가요."), more: L("막대 속 한가운데에는 지름 3천 광년쯤의 작은 나선이 하나 더 있어요. 우리은하도 이런 막대 나선 은하로 봐요.") }, [
        c("NGC 1300", "NGC 1300", L("막대 나선 은하"), L("막대 나선 은하의 본보기로 꼽히는 은하"), 1),
        c("은하 막대", "Galactic bar", L("은하 구조"), L("은하 한가운데를 가로지르는 별들의 긴 띠"), 0),
        c("나선 속 나선", "Spiral within a spiral", L("은하 구조"), L("큰 막대가 있는 은하에서만 보이는 가운데의 작은 나선"), 0)]);
      add("z13", "pera", "페르세우스자리 A", "Perseus A", { cat: "deep", catLabel: L("전파 은하"), parent: L("페르세우스자리"), dist: L("약 2억 3천만 광년"), num: 230000000, style: "sombrero", ra: 49.95, dec: 41.51, range: 1, p1: "#FFE9C8", p2: "#F0503C", p3: "#8FB0FF",
        fact: L("은하 둘레로 붉은 가스 실이 거미줄처럼 뻗어 있어요. 실 하나가 2만 광년에 이르기도 해요."), more: L("한가운데 블랙홀이 부풀린 거품이 떠오르며 차가운 가스를 길게 끌어낸 것으로 봐요. 자기장이 실을 붙들어 주고 있어요.") }, [
        c("페르세우스자리 A", "NGC 1275", L("전파 은하"), L("페르세우스 은하단 한가운데 있는 커다란 은하"), 1),
        c("가스 실", "Filaments", L("은하 구조"), L("굵기 약 200광년, 길이 약 2만 광년의 가스 줄기"), 0),
        c("블랙홀의 소리", "Black hole sound", L("우주 현상"), L("뜨거운 가스에 퍼지는 압력 물결. 내림나 음에 해당하지만 사람은 들을 수 없음"), 1)]);
      add("z7", "wasp17", "수정 구름 행성", "Quartz cloud planet WASP-17 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("전갈자리"), dist: L("약 1,300광년"), num: 1300, style: "51peg", ra: 239.96, dec: -28.06, range: 1, p1: "#FFE8CC", p2: "#C98A6A", p3: "#8FC0FF",
        fact: L("하늘에 아주 작은 수정 알갱이로 된 구름이 떠 있는 뜨거운 행성이에요."), more: L("수정 하나는 머리카락 굵기의 만분의 일쯤으로 작아요. 낮 쪽은 1,500°C에 이르고 거센 바람이 불어요.") }, [
        c("WASP-17 b", "WASP-17 b", L("외계 행성"), L("목성보다 훨씬 크게 부푼 뜨거운 행성"), 1),
        c("수정 구름", "Quartz clouds", L("구름"), L("2023년 제임스 웹 우주망원경이 처음 찾은, 석영 알갱이로 된 구름"), 1),
        c("수정이", "Sujeongi", L("상상의 생물"), L("수정 구름에서 자란 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "kepler452", "지구의 사촌", "Earth's cousin Kepler-452 b", { cat: "planet", catLabel: L("외계 행성"), parent: L("백조자리"), dist: L("약 1,800광년"), num: 1800, style: "51peg", ra: 296.00, dec: 44.28, range: 1, p1: "#9FD8F0", p2: "#3A8A6A", p3: "#E0C08A",
        fact: L("태양과 비슷한 별을 385일에 한 바퀴 도는 행성이에요. 물이 있을 만한 거리에 있어요."), more: L("지름은 지구의 1.6배쯤이에요. 땅이 있는지, 정말 물이 있는지는 아직 아무도 몰라요.") }, [
        c("케플러-452 b", "Kepler-452 b", L("외계 행성"), L("지구의 사촌이라는 별명이 붙은 행성"), 1),
        c("생명 가능 지대", "Habitable zone", L("우주 용어"), L("물이 얼거나 끓지 않고 흐를 수 있을 만한, 별에서 알맞게 떨어진 곳"), 0),
        c("토담이", "Todami", L("상상의 생물"), L("새 땅을 가꾸는 꼬마 정원사. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "kepler51", "솜털 행성들", "Super-puff planets Kepler-51", { cat: "planet", catLabel: L("외계 행성"), parent: L("백조자리"), dist: L("약 2,600광년"), num: 2600, style: "51peg", ra: 296.48, dec: 49.94, range: 1, p1: "#FFD0E0", p2: "#C8C0FF", p3: "#FFD8B8",
        fact: L("크기는 목성만 한데 무게는 아주 가벼운 행성들이 한 별을 돌고 있어요."), more: L("별이 태어난 지 5억 년쯤밖에 안 돼서 행성들도 아직 부풀어 있는 것으로 봐요. 앞으로 조금씩 줄어들 거예요.") }, [
        c("케플러-51", "Kepler-51", L("행성계"), L("솜사탕처럼 가벼운 행성을 거느린 젊은 별"), 1),
        c("솜털 행성", "Super-puff", L("행성 종류"), L("크기에 견주어 놀랄 만큼 가벼운 행성"), 0),
        c("보송이", "Bosongi", L("상상의 생물"), L("솜털 행성에 사는 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z7", "kepler90", "여덟 행성의 집", "Eight-planet star Kepler-90", { cat: "planet", catLabel: L("외계 행성"), parent: L("용자리"), dist: L("약 2,800광년"), num: 2800, style: "51peg", ra: 284.43, dec: 49.31, range: 1, p1: "#FFE3B0", p2: "#7FC8F0", p3: "#E09A6A",
        fact: L("태양계처럼 행성을 여덟이나 거느린 별이에요."), more: L("작은 행성은 안쪽에, 큰 행성은 바깥쪽에 있는 것도 태양계와 닮았어요. 하지만 여덟 모두 지구와 태양 사이만 한 거리 안에 모여 있어요.") }, [
        c("케플러-90", "Kepler-90", L("행성계"), L("태양계와 행성 수가 같은 것으로 처음 밝혀진 별"), 1),
        c("케플러-90 i", "Kepler-90 i", L("외계 행성"), L("2017년 인공지능의 도움으로 찾은 여덟 번째 행성. 1년이 14.4일"), 1),
        c("또각이", "Ttogagi", L("상상의 생물"), L("여덟 행성을 찾아다니는 우편배달부. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "trifid", "삼렬 성운", "Trifid Nebula", { cat: "deep", catLabel: L("발광 성운"), parent: L("궁수자리"), dist: L("약 5천 광년"), num: 5000, style: "orion", l: 7.0, range: 1, p1: "#FF9FB0", p2: "#D8405A", p3: "#7FA8FF",
        fact: L("검은 먼지 띠가 붉은 성운을 세 조각으로 나눈 것처럼 보여요. 이름도 셋으로 갈라졌다는 뜻이에요."), more: L("붉은 곳은 뜨거운 별빛에 스스로 빛나는 가스이고, 푸른 곳은 별빛을 되비추는 먼지예요.") }, [
        c("삼렬 성운", "M20", L("성운"), L("1764년 샤를 메시에가 찾은 성운. 메시에 목록 20번"), 1),
        c("암흑 띠", "Dark lanes", L("성운 무늬"), L("뒤쪽 빛을 가려 검게 보이는 짙은 먼지"), 0),
        c("반사 성운", "Reflection nebula", L("성운 종류"), L("스스로 빛나지 않고 별빛을 되비추는 푸른 구름"), 0)]);
      add("z13", "sn1987a", "초신성 1987A", "Supernova 1987A", { cat: "deep", catLabel: L("초신성 잔해"), parent: L("대마젤란은하"), dist: L("약 16만 8천 광년"), num: 168000, style: "crab", ra: 83.87, dec: -69.27, range: 1, p1: "#FFC8A8", p2: "#FF6A4A", p3: "#8FD8FF",
        fact: L("1987년 2월에 맨눈으로도 보인 별의 폭발이에요. 지금은 구슬 목걸이 같은 고리가 빛나고 있어요."), more: L("고리는 폭발하기 2만 년쯤 전에 별이 내뿜은 가스예요. 폭발의 충격이 여기에 부딪히면서 곳곳이 밝아졌어요.") }, [
        c("초신성 1987A", "SN 1987A", L("초신성"), L("망원경이 생긴 뒤로 가장 가까이에서 본 초신성"), 1),
        c("중성미자", "Neutrino", L("우주 입자"), L("거의 모든 것을 뚫고 지나가는 아주 작은 알갱이. 폭발의 빛보다 몇 시간 먼저 도착"), 1),
        c("중성자별", "Neutron star", L("별 종류"), L("무거운 별이 폭발하고 남은 아주 단단한 속알맹이"), 0)]);
      add("z11", "tuc47", "큰부리새자리 47", "47 Tucanae", { cat: "deep", catLabel: L("구상성단"), parent: L("큰부리새자리"), dist: L("약 1만 5천 광년"), num: 15000, style: "omegacen", l: 305.9, range: 1, p1: "#FFE0A8", p2: "#FFA84A", p3: "#E0602A",
        fact: L("밤하늘에서 두 번째로 밝은 구상성단이에요. 별이 백만 개쯤 모여 있어요."), more: L("무거운 별은 가운데로 가라앉고 가벼운 별은 바깥으로 밀려나는 모습을 허블 우주망원경이 직접 확인했어요.") }, [
        c("큰부리새자리 47", "NGC 104", L("구상성단"), L("1751년 니콜라 루이 드 라카유가 기록한 성단"), 1),
        c("별의 자리 바꿈", "Stellar sorting", L("우주 현상"), L("별들이 서로 스치며 무거운 별은 안으로, 가벼운 별은 밖으로 옮겨 가는 일"), 0),
        c("적색 거성", "Red giant", L("별 종류"), L("나이가 들어 크게 부푼 붉은 별"), 0)]);
      add("z13", "m74", "유령 은하", "Phantom Galaxy", { cat: "deep", catLabel: L("나선 은하"), parent: L("물고기자리"), dist: L("약 3,200만 광년"), num: 32000000, style: "whirlpool", ra: 24.17, dec: 15.78, range: 1, p1: "#DCE6FF", p2: "#6F90F0", p3: "#FF8AA8",
        fact: L("두 나선팔이 또렷하고 고르게 뻗은, 본보기 같은 나선 은하예요."), more: L("넓게 퍼져 있어 빛이 흐려요. 작은 망원경으로는 찾기가 아주 어려워 유령 은하라는 별명이 붙었어요.") }, [
        c("유령 은하", "M74", L("나선 은하"), L("1780년 피에르 메셍이 찾은 은하. 메시에 목록 74번"), 1),
        c("웅장한 나선 은하", "Grand design spiral", L("은하 종류"), L("나선팔이 또렷하게 이어진 은하"), 0),
        c("먼지 길", "Dust lane", L("은하 구조"), L("나선팔을 따라 이어지는 어두운 먼지 줄기"), 0)]);
      add("z13", "m83", "남쪽 바람개비 은하", "Southern Pinwheel", { cat: "deep", catLabel: L("막대 나선 은하"), parent: L("바다뱀자리"), dist: L("약 1,500만 광년"), num: 15000000, style: "whirlpool", ra: 204.25, dec: -29.87, range: 1, p1: "#FFE3C0", p2: "#7F98F0", p3: "#FF5A7A",
        fact: L("붉은 별 공장이 팔마다 가득한 은하예요. 새 별이 활발하게 태어나고 있어요."), more: L("지난 100년 동안 초신성이 여섯 번 보였어요. 이렇게 자주 보이는 은하는 드물어요.") }, [
        c("남쪽 바람개비 은하", "M83", L("막대 나선 은하"), L("1752년 니콜라 루이 드 라카유가 찾은 은하. 메시에 목록 83번"), 1),
        c("별 공장", "Star-forming region", L("성운 종류"), L("가스가 뭉쳐 새 별이 태어나는 붉은 구름"), 0),
        c("초신성", "Supernova", L("우주 현상"), L("무거운 별이 마지막에 일으키는 큰 폭발"), 0)]);
      add("z13", "arp273", "장미 은하", "Rose Galaxy Arp 273", { cat: "deep", catLabel: L("충돌 은하"), parent: L("안드로메다자리"), dist: L("약 3억 광년"), num: 300000000, style: "antennae", ra: 35.38, dec: 39.37, range: 1, p1: "#FFC0D8", p2: "#B090F0", p3: "#8FB8FF",
        fact: L("두 은하가 서로를 끌어당겨 장미꽃과 줄기처럼 보이는 곳이에요."), more: L("큰 은하가 꽃이고 아래의 작은 은하가 줄기예요. 큰 쪽이 다섯 배쯤 무거워요. 둘 사이에는 별과 가스의 가느다란 다리가 있어요.") }, [
        c("장미 은하", "Arp 273", L("충돌 은하"), L("장미꽃 모양을 이룬 한 쌍의 은하"), 1),
        c("큰 은하", "UGC 1810", L("나선 은하"), L("꽃송이에 해당하는, 한쪽으로 치우친 은하"), 0),
        c("작은 은하", "UGC 1813", L("나선 은하"), L("줄기에 해당하는, 옆에서 보이는 은하"), 0)]);
      add("z7", "psrb1257", "되살아난 행성들", "Pulsar planets PSR B1257+12", { cat: "planet", catLabel: L("외계 행성"), parent: L("처녀자리"), dist: L("약 2,300광년"), num: 2300, style: "51peg", ra: 195.01, dec: 12.68, range: 1, p1: "#CFE0FF", p2: "#6A6A86", p3: "#FF9A5A",
        fact: L("사람이 처음으로 확인한 태양계 밖 행성들이에요. 폭발하고 남은 별의 둘레를 돌고 있어요."), more: L("가운데 별은 1초에 160번쯤 도는 펄서예요. 별이 폭발한 뒤에 남은 부스러기가 다시 뭉쳐 행성이 된 것으로 짐작해요.") }, [
        c("리치", "Lich · PSR B1257+12", L("펄서"), L("죽지 않는 마법사 '리치'의 이름을 받은, 빠르게 도는 별의 잔해"), 1),
        c("드라우그르", "Draugr", L("외계 행성"), L("달보다 조금 무거울 만큼 가벼운 행성"), 0),
        c("폴터가이스트", "Poltergeist", L("외계 행성"), L("지구보다 네 배쯤 무거운 행성"), 0),
        c("포베토르", "Phobetor", L("외계 행성"), L("그리스 신화 속 악몽의 신에게서 이름을 딴 행성"), 0),
        c("잿돌이", "Jaetdori", L("상상의 생물"), L("별의 재에서 태어난 동물. 이 게임이 지어낸 생물"), 1)]);
      add("z11", "ngc2392", "사자 성운", "Lion Nebula NGC 2392", { cat: "deep", catLabel: L("행성상 성운"), parent: L("쌍둥이자리"), dist: L("약 5천 광년"), num: 5000, style: "ring", l: 197.9, range: 1, p1: "#FFC890", p2: "#E0703A", p3: "#6FD0C8",
        fact: L("별이 두 번에 걸쳐 벗어 던진 가스가 사자 얼굴과 갈기처럼 보여요."), more: L("안쪽에는 겹쳐진 두 거품이 있고, 바깥에는 가운데에서 뻗어 나온 듯한 주황빛 가닥이 둘러 있어요. 태양과 비슷한 별이 늙어서 남긴 모습이에요.") }, [
        c("사자 성운", "NGC 2392", L("행성상 성운"), L("1787년 윌리엄 허셜이 찾은 성운"), 1),
        c("안쪽 거품", "Inner bubbles", L("성운 구조"), L("가운데 별의 빠른 바람이 불어 만든 두 덩어리"), 0),
        c("갈기 가닥", "Outer filaments", L("성운 구조"), L("바깥쪽을 둘러싼 혜성 꼬리 같은 가스 줄기"), 0)]);
      add("z11", "m29", "쌍둥이 제트 성운", "Twin Jet Nebula M2-9", { cat: "deep", catLabel: L("행성상 성운"), parent: L("뱀주인자리"), dist: L("약 2,100광년"), num: 2100, style: "ring", l: 10.9, range: 1, p1: "#FFD0A0", p2: "#F06A6A", p3: "#7FB0FF",
        fact: L("두 갈래로 뿜어 나온 가스가 나비 날개처럼 펼쳐진 성운이에요."), more: L("가운데에는 서로를 도는 두 별이 있어요. 가스는 시속 100만 km가 넘는 빠르기로 뻗어 나가요.") }, [
        c("쌍둥이 제트 성운", "M2-9", L("행성상 성운"), L("1947년 루돌프 민코프스키가 찾은 성운. 나비 성운이라고도 부름"), 1),
        c("두 별", "Binary star", L("별"), L("가스를 양쪽으로 나누어 뿜게 만드는 한 쌍의 별"), 0),
        c("쌍둥이 제트", "Twin jets", L("우주 현상"), L("반대쪽으로 곧게 뻗은 두 줄기의 가스"), 0)]);
      add("z13", "tarantula", "독거미 성운", "Tarantula Nebula", { cat: "deep", catLabel: L("발광 성운"), parent: L("대마젤란은하"), dist: L("약 16만 1천 광년"), num: 161000, style: "orion", ra: 84.68, dec: -69.10, range: 1, p1: "#FFC8B8", p2: "#E0508A", p3: "#7FC0FF",
        fact: L("가스 줄기가 거미 다리처럼 뻗어 있어요. 우리 은하 가까이에서 가장 크고 밝은 별 공장이에요."), more: L("한가운데에는 지금까지 알려진 것 가운데 가장 뜨겁고 무거운 별들이 모여 있어요.") }, [
        c("독거미 성운", "30 Doradus", L("성운"), L("대마젤란은하에 있는 커다란 별 공장"), 1),
        c("R136", "R136", L("별무리"), L("태양보다 백 배 넘게 무거운 별들이 모인 곳"), 1),
        c("원시별", "Protostar", L("별 종류"), L("가스가 뭉쳐 이제 막 자라는 아기별"), 0)]);
      add("z11", "m4", "전갈의 구상성단", "Globular cluster M4", { cat: "deep", catLabel: L("구상성단"), parent: L("전갈자리"), dist: L("약 6천 광년"), num: 6000, style: "omegacen", l: 351.0, range: 1, p1: "#FFF0D0", p2: "#FFC070", p3: "#8FC0FF",
        fact: L("지구에서 가장 가까운 구상성단이에요. 나이가 120억 살쯤 되는 별이 10만 개 넘게 모여 있어요."), more: L("전갈자리의 붉은 별 안타레스 바로 옆에 있어 찾기 쉬워요. 한가운데에 별이 한 줄로 늘어선 것처럼 보여요.") }, [
        c("전갈의 구상성단", "M4", L("구상성단"), L("메시에 목록 4번. 가장 가까운 구상성단"), 1),
        c("메두셀라 행성", "PSR B1620-26 b", L("외계 행성"), L("약 130억 살로 짐작되는, 알려진 가장 나이 많은 행성"), 1),
        c("백색 왜성", "White dwarf", L("별 종류"), L("다 타고 천천히 식어 가는 별"), 0)]);
      add("z13", "ngc1365", "큰 막대 나선 은하", "Great Barred Spiral NGC 1365", { cat: "deep", catLabel: L("막대 나선 은하"), parent: L("화로자리"), dist: L("약 5,600만 광년"), num: 56000000, style: "whirlpool", ra: 53.40, dec: -36.14, range: 1, p1: "#FFE6C0", p2: "#7FA0FF", p3: "#FF6A8A",
        fact: L("폭이 우리 은하의 두 배쯤 되는 커다란 은하예요. 곧은 막대 양 끝에서 큰 팔이 하나씩 뻗어요."), more: L("막대는 가스와 먼지를 한가운데로 몰아넣어요. 거기에서 새 별이 태어나고 블랙홀도 자라요.") }, [
        c("큰 막대 나선 은하", "NGC 1365", L("막대 나선 은하"), L("1826년 제임스 던롭이 찾은 은하"), 1),
        c("빠르게 도는 블랙홀", "Spinning black hole", L("블랙홀"), L("태양 200만 개쯤 무게로, 빛에 가까운 빠르기로 도는 블랙홀"), 1),
        c("별 고리", "Star-forming ring", L("은하 구조"), L("막대가 몰아온 가스에서 새 별이 태어나는 한가운데의 고리"), 0)]);
      add("z6", "charon", "카론", "Charon", { cat: "moon", catLabel: L("위성"), parent: L("명왕성"), dist: L("명왕성에서 19,596 km"), num: 5900000000, style: "rhea", range: 1, p1: "#D8D4D4", p2: "#8A8688", p3: "#8A4A3A",
        fact: L("명왕성의 반만 한 커다란 달이에요. 명왕성과 카론은 언제나 서로 같은 얼굴만 보며 돌아요."), more: L("북극은 검붉은 색으로 물들어 있고, 허리에는 아주 긴 협곡이 이어져 있어요. 붉은빛은 명왕성에서 날아온 기체가 얼어붙어 변한 것으로 짐작해요.") }, [
        c("카론", "Charon", L("위성"), L("지름이 약 1,212km인 명왕성의 가장 큰 달"), 1),
        c("붉은 북극", "Mordor Macula", L("지형"), L("모르도르라는 별명이 붙은 검붉은 땅"), 0),
        c("세레니티 협곡", "Serenity Chasma", L("지형"), L("허리를 두르는 커다란 협곡 띠의 하나"), 0)]);
      add("z4", "hyperion", "히페리온", "Hyperion", { cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 약 148만 km"), num: 1280000000, style: "phobos", range: 1, p1: "#D8B890", p2: "#8A6A4A", p3: "#3A2A20",
        fact: L("수세미처럼 구멍이 숭숭 난 달이에요. 도는 방향과 빠르기가 자꾸 바뀌어요."), more: L("밀도가 물의 절반을 조금 넘을 만큼 가벼워요. 속에 빈틈이 많은 것으로 봐요. 언제 어느 쪽이 보일지 미리 알기 어려워요.") }, [
        c("히페리온", "Hyperion", L("위성"), L("길쭉하고 구멍이 많은 토성의 달"), 1),
        c("뒤죽박죽 자전", "Chaotic rotation", L("우주 현상"), L("도는 축과 빠르기가 자꾸 바뀌어 앞날을 셈하기 어려운 회전"), 1),
        c("검은 바닥", "Dark crater floors", L("지형"), L("구덩이 바닥에 깔린 어두운 물질"), 0)]);
      add("z4", "janus", "야누스와 에피메테우스", "Janus & Epimetheus", { cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 약 151,500 km"), num: 1280000000, style: "phobos", range: 1, p1: "#E0DCD4", p2: "#9A968E", p3: "#4A4844",
        fact: L("거의 같은 길을 도는 두 달이에요. 4년마다 안쪽과 바깥쪽 자리를 바꿔요."), more: L("두 길의 차이는 50km쯤밖에 안 돼요. 안쪽 달이 따라붙으면 서로 끌어당기다가 자리를 바꾸고 다시 멀어져요. 그래서 부딪히지 않아요.") }, [
        c("야누스", "Janus", L("위성"), L("앞뒤로 두 얼굴을 가진 로마 신의 이름을 딴 달"), 1),
        c("에피메테우스", "Epimetheus", L("위성"), L("야누스보다 작은 짝. 프로메테우스의 동생 이름"), 1),
        c("자리 바꾸기", "Co-orbital swap", L("우주 현상"), L("두 달이 4년마다 안팎 길을 맞바꾸는 일"), 0)]);
      add("z4", "pan", "판", "Pan", { cat: "moon", catLabel: L("위성"), parent: L("토성"), dist: L("토성에서 133,584 km"), num: 1280000000, style: "phobos", range: 1, p1: "#F0E4C8", p2: "#B8A078", p3: "#5A4A34",
        fact: L("토성 고리의 틈새를 도는 만두 모양의 작은 달이에요."), more: L("고리에서 떨어진 가루가 허리에 쌓여 얇은 테가 생겼어요. 판이 지나는 길은 깨끗이 비어 있어 엥케 틈이라고 불러요.") }, [
        c("판", "Pan", L("위성"), L("지름이 약 28km인 토성의 달"), 1),
        c("엥케 틈", "Encke Gap", L("고리 구조"), L("판이 돌며 비워 놓은 너비 약 325km의 틈"), 1),
        c("적도 능선", "Equatorial ridge", L("지형"), L("고리 가루가 쌓여 생긴 허리의 테"), 0)]);
      add("z2", "hartley2", "하틀리 2 혜성", "Comet Hartley 2", { cat: "small", catLabel: L("혜성"), parent: L("목성족 혜성"), dist: L("6.5년 주기 궤도"), num: 520000000, style: "67p", range: 1, p1: "#CFC8C0", p2: "#6A635C", p3: "#8FD8FF",
        fact: L("길이가 2km쯤인 작은 땅콩 모양 혜성이에요. 작은데도 가스를 아주 세차게 뿜어요."), more: L("얼어 있던 이산화탄소가 기체로 변해 뿜어 나오면서 얼음덩이까지 함께 날려 보내요. 잘록한 허리는 매끈하고 양쪽 끝은 울퉁불퉁해요.") }, [
        c("하틀리 2", "103P/Hartley", L("혜성"), L("1986년 맬컴 하틀리가 찾은 혜성"), 1),
        c("이산화탄소 분출", "CO₂ jets", L("우주 현상"), L("드라이아이스가 기체로 변하며 뿜어 나오는 줄기"), 1),
        c("눈보라", "Icy particles", L("우주 현상"), L("분출에 실려 혜성 둘레를 떠다니는 솜털 같은 얼음 알갱이"), 0)]);
      add("z13", "unknown", "미지의 우주", "The Unknown", { cat: "planet", catLabel: L("가상의 행성"), parent: L("미지의 우주"), dist: L("알 수 없음"), num: 50000000000, style: "51peg", ra: 70, dec: 35, range: 1, p1: "#D8C0FF", p2: "#8A5AE0", p3: "#46C8A4",
        fact: L("신호를 따라 도착한, 지도에 없는 우주예요. 행성이 끝없이 이어져요."), more: L("이곳의 행성과 외계인은 모두 이 게임이 지어낸 것이에요. 열 판을 풀 때마다 새 행성으로 옮겨 가요.") }, [
        c("미지의 우주", "The Unknown", L("가상의 우주"), L("신호가 가리킨 곳. 이 게임이 지어낸 우주"), 1),
        c("서리콩", "Frostbean", L("가상의 외계인"), L("추위를 옮기고 다니는 종족"), 1),
        c("둔갑이", "Morphy", L("가상의 외계인"), L("남의 모습까지 바꿔 놓는 종족"), 1),
        c("먹물이", "Inky", L("가상의 외계인"), L("겁이 나면 먹물을 뿌리는 종족"), 0),
        c("그물코", "Netty", L("가상의 외계인"), L("무엇이든 묶어 두는 종족"), 0),
        c("꿀꺽이", "Gulper", L("가상의 외계인"), L("반짝이는 것을 삼키는 종족"), 0),
        c("단단이", "Shelly", L("가상의 외계인"), L("친구에게 방패를 씌우는 종족"), 0),
        c("나눔이", "Halfy", L("가상의 외계인"), L("둘로 나뉘는 종족"), 0)]);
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
        info.pds70 = { f: L("2018년 · 유럽남방천문대 초거대망원경"), k: [[L("거리"), L("약 370광년")], [L("나이"), L("약 500만 살")], [L("별에서 거리"), L("태양에서 천왕성까지와 비슷")]], t: [L("칠레의 초거대망원경이 별빛을 가리고 원반 틈에 있는 행성을 찍었어요. 태어나는 행성을 직접 본 드문 예예요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.hd80606 = { f: L("2001년 · 제네바 천문대"), k: [[L("거리"), L("약 215광년")], [L("무게"), L("목성의 약 4배")], [L("1년"), L("111일")]], t: [L("2007년 스피처 우주망원경이 별 곁을 지나는 순간을 지켜봐, 온도가 800K에서 1,500K로 뛰는 것을 쟀어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.hr8799 = { f: L("2008년 · 켁과 제미니 망원경"), k: [[L("거리"), L("약 133광년")], [L("행성 수"), L("4개")], [L("한 바퀴"), L("약 45년~460년")]], t: [L("2008년에 세 행성을, 2010년에 네 번째 행성을 찾았어요. 여러 행성이 한 별을 도는 것을 사진으로 본 첫 행성계예요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.lhs1140 = { f: L("2017년"), k: [[L("거리"), L("약 49광년")], [L("크기"), L("지구 지름의 약 1.7배")], [L("1년"), L("약 25일")]], t: [L("제임스 웹 우주망원경이 살펴본 결과, 두꺼운 수소 대기는 없는 것으로 보여요. 무게의 10~20%가 물일지도 모른다고 해요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.ic63 = { f: "", k: [[L("거리"), L("약 550광년")], [L("종류"), L("성운")], [L("허블 사진"), L("2016년 8월 촬영")]], t: [L("감마별은 태양 3만 4천 개만큼의 힘을 내뿜어, 성운의 가스를 조금씩 날려 보내고 있어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.westerlund2 = { f: L("1960년대 · 벵트 웨스터룬드"), k: [[L("거리"), L("약 2만 광년")], [L("나이"), L("약 200만 살")], [L("별의 수"), L("약 3,000개")]], t: [L("허블 우주망원경의 25번째 생일을 기념하는 사진으로 2015년에 공개됐어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m82 = { f: L("1774년 · 요한 보데"), k: [[L("거리"), L("약 1,200만 광년")], [L("종류"), L("불규칙 은하")], [L("목록 번호"), "M82"]], t: [L("이웃한 M81과 함께 작은 망원경으로도 한눈에 볼 수 있어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.stephan = { f: L("1877년 · 에두아르 스테판"), k: [[L("거리"), L("네 은하는 약 2억 9천만 광년")], [L("가까운 하나"), L("약 4천만 광년")], [L("목록 번호"), "HCG 92"]], t: [L("2022년 제임스 웹 우주망원경이 처음 공개한 사진들 가운데 하나였어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.hoag = { f: L("1950년 · 아트 호그"), k: [[L("거리"), L("약 6억 광년")], [L("종류"), L("고리 은하")], [L("지름"), L("10만 광년이 넘음")]], t: [L("호그는 처음에 중력 렌즈가 만든 허상일지도 모른다고 생각했지만, 나중에 진짜 은하로 밝혀졌어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.abell2218 = { f: "", k: [[L("거리"), L("약 20억 광년")], [L("종류"), L("은하단")], [L("목록 번호"), "Abell 2218"]], t: [L("허블 우주망원경의 사진에는 뒤쪽 은하가 늘어난 활 모양이 여러 개 보여요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.proxima = { f: L("2016년"), k: [[L("거리"), L("약 4.2광년")], [L("무게"), L("지구보다 조금 더 무거움")], [L("1년"), L("약 11일")]], t: [L("별이 행성에 끌려 아주 조금씩 흔들리는 것을 여러 해 동안 재어 찾아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.kepler16 = { f: L("2011년 · 케플러 우주망원경"), k: [[L("거리"), L("약 245광년")], [L("크기"), L("토성과 비슷")], [L("1년"), L("229일")]], t: [L("행성이 두 별 앞을 차례로 지나갈 때 빛이 줄어드는 것을 보고 찾아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.tres2 = { f: L("2006년"), k: [[L("거리"), L("약 700광년")], [L("크기"), L("목성 지름의 약 1.2배")], [L("1년"), L("2.5일")]], t: [L("2011년에 케플러 우주망원경의 자료로 얼마나 어두운지가 밝혀졌어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.wasp76 = { f: L("2013년 발표"), k: [[L("거리"), L("약 640광년")], [L("크기"), L("목성 지름의 약 1.9배")], [L("1년"), L("1.8일")], [L("낮 쪽 온도"), L("2,400°C 넘음")]], t: [L("2020년 칠레의 초거대망원경이 저녁 쪽에는 쇠 증기가 있고 아침 쪽에는 없는 것을 찾아내, 밤사이 쇠가 비로 내린다고 짐작하게 됐어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.wasp107 = { f: L("2017년 발표"), k: [[L("거리"), L("약 210광년")], [L("크기"), L("목성과 비슷")], [L("무게"), L("목성의 약 10분의 1")], [L("1년"), L("5.7일")]], t: [L("2023년 제임스 웹 우주망원경이 대기에서 수증기와 이산화 황, 모래 구름을 찾았어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.helix = { f: "", k: [[L("거리"), L("약 650광년")], [L("지름"), L("약 3광년")], [L("목록 번호"), "NGC 7293"]], t: [L("도넛처럼 보이지만, 거의 직각으로 놓인 두 개의 원반이 겹쳐 보이는 것으로 밝혀졌어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m13 = { f: L("1714년 · 에드먼드 핼리"), k: [[L("거리"), L("2만 광년이 넘음")], [L("나이"), L("120억 살이 넘음")], [L("지름"), L("약 150광년")]], t: [L("맑고 어두운 밤에는 맨눈으로도 희미한 별처럼 보여요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.cena = { f: L("1826년 · 제임스 던롭"), k: [[L("거리"), L("약 1,100만 광년")], [L("블랙홀 무게"), L("태양의 약 5,500만 배")], [L("목록 번호"), "NGC 5128"]], t: [L("지구에서 가까운 전파 은하예요. 2021년에는 블랙홀 바로 곁에서 뿜어져 나오는 제트의 사진이 공개됐어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m101 = { f: L("1781년 · 피에르 메셍"), k: [[L("거리"), L("약 2,500만 광년")], [L("지름"), L("약 17만 광년")], [L("목록 번호"), "M101"]], t: [L("밝은 부분만 보면 한쪽으로 치우쳐 있어요. 이웃한 작은 은하가 끌어당긴 영향으로 봐요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.mice = { f: "", k: [[L("거리"), L("약 3억 광년")], [L("종류"), L("충돌 은하")], [L("목록 번호"), "NGC 4676"]], t: [L("허블 우주망원경이 2002년에 새 카메라로 찍은 첫 사진들 가운데 하나예요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.gj367 = { f: L("2021년 발표"), k: [[L("거리"), L("약 31광년")], [L("크기"), L("지구 지름의 약 0.7배")], [L("1년"), L("7.7시간")]], t: [L("테스 우주망원경이 별빛이 주기적으로 조금씩 어두워지는 것을 보고 찾아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.osiris = { f: L("1999년"), k: [[L("거리"), L("약 157광년")], [L("크기"), L("목성 지름의 약 1.4배")], [L("1년"), L("3.5일")]], t: [L("2001년 허블 우주망원경이 대기에서 나트륨을 찾았어요. 외계 행성의 대기를 확인한 첫 사례예요."), L("오시리스는 이집트 신화에 나오는 신의 이름에서 온 별명이에요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.betapic = { f: L("2008년"), k: [[L("거리"), L("약 63광년")], [L("하루"), L("8~9시간")], [L("1년"), L("20년이 조금 넘음")]], t: [L("2014년에 외계 행성 가운데 처음으로 하루의 길이를 쟀어요. 적도가 시속 약 10만 km로 돌아요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.toi178 = { f: L("2021년 발표"), k: [[L("거리"), L("약 200광년")], [L("행성 수"), L("여섯")], [L("1년"), L("약 2일부터 21일까지")]], t: [L("과학자들은 박자를 따라 계산해 아직 못 본 행성이 있을 것으로 짐작했고, 키옵스 우주망원경으로 정말 찾아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.etacar = { f: "", k: [[L("거리"), L("약 7,500광년")], [L("종류"), L("아주 무거운 쌍성")], [L("서로 도는 시간"), L("약 5년 반")]], t: [L("무거운 쪽 별은 언젠가 초신성으로 폭발할 것으로 봐요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.v838 = { f: L("2002년"), k: [[L("거리"), L("약 2만 광년")], [L("가장 밝을 때"), L("태양의 약 60만 배")]], t: [L("허블 우주망원경이 2002년부터 여러 해 동안 먼지 구름이 달라지는 모습을 찍었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m15 = { f: L("1746년 · 장도미니크 마랄디"), k: [[L("거리"), L("약 3만 5천 광년")], [L("나이"), L("약 120억 살")], [L("별 수"), L("10만 개가 넘음")]], t: [L("쌍안경으로도 작고 흐린 별처럼 보여요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.dcluster = { f: "", k: [[L("거리"), L("약 7,500광년")], [L("나이"), L("약 1,400만 살")], [L("목록 번호"), "NGC 869, NGC 884"]], t: [L("약 2,100년 전 그리스의 히파르코스가 별 목록에 적어 두었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.ngc1300 = { f: L("1835년 · 존 허셜"), k: [[L("거리"), L("약 7천만 광년")], [L("지름"), L("10만 광년이 넘음")], [L("목록 번호"), "NGC 1300"]], t: [L("2005년에 공개된 허블 우주망원경의 사진은 은하 하나를 통째로 담은 가장 큰 사진 가운데 하나였어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.pera = { f: L("1786년 · 윌리엄 허셜"), k: [[L("거리"), L("약 2억 3천만 광년")], [L("종류"), L("전파 은하")], [L("목록 번호"), "NGC 1275"]], t: [L("2003년 찬드라 엑스선 우주망원경이 가스에 퍼지는 소리 물결을 찾았어요. 가온 다보다 57옥타브나 낮아요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.wasp17 = { f: L("2009년 발표"), k: [[L("거리"), L("약 1,300광년")], [L("크기"), L("목성 지름의 약 2배")], [L("1년"), L("3.7일")]], t: [L("별이 도는 방향과 거꾸로 도는 행성으로 알려져 있어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.kepler452 = { f: L("2015년 발표 · 케플러 우주망원경"), k: [[L("거리"), L("약 1,800광년")], [L("크기"), L("지구 지름의 약 1.6배")], [L("1년"), L("385일")]], t: [L("이 행성의 별은 태양보다 15억 살쯤 많아요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.kepler51 = { f: L("2012년"), k: [[L("거리"), L("약 2,600광년")], [L("행성 수"), L("넷")], [L("별의 나이"), L("약 5억 살")]], t: [L("2024년에는 제임스 웹 우주망원경의 관측으로 네 번째 행성이 있다는 것도 밝혀졌어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.kepler90 = { f: L("2017년 여덟 번째 행성 발표"), k: [[L("거리"), L("약 2,800광년")], [L("행성 수"), L("여덟")]], t: [L("사람이 만든 인공지능이 케플러 우주망원경의 자료에서 놓쳤던 약한 신호를 찾아냈어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.trifid = { f: L("1764년 · 샤를 메시에"), k: [[L("거리"), L("약 5천 광년")], [L("목록 번호"), "M20"]], t: [L("허블 우주망원경은 1997년과 2026년에 같은 곳을 찍어 성운이 달라진 모습을 견주어 보았어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.sn1987a = { f: L("1987년 2월"), k: [[L("거리"), L("약 16만 8천 광년")], [L("위치한 곳"), L("대마젤란은하")]], t: [L("2024년 제임스 웹 우주망원경이 한가운데에 중성자별이 있다는 가장 뚜렷한 증거를 찾았어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.tuc47 = { f: L("1751년 · 니콜라 루이 드 라카유"), k: [[L("거리"), L("약 1만 5천 광년")], [L("별 수"), L("약 100만 개")], [L("목록 번호"), "NGC 104"]], t: [L("남반구에서는 맨눈으로도 흐린 별처럼 보여요. 우리나라에서는 보이지 않아요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m74 = { f: L("1780년 · 피에르 메셍"), k: [[L("거리"), L("약 3,200만 광년")], [L("별 수"), L("약 1천억 개")], [L("목록 번호"), "M74"]], t: [L("2022년에는 제임스 웹 우주망원경이 적외선으로 가느다란 먼지 줄기까지 찍었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m83 = { f: L("1752년 · 니콜라 루이 드 라카유"), k: [[L("거리"), L("약 1,500만 광년")], [L("목록 번호"), "M83"]], t: [L("가까운 막대 나선 은하라 쌍안경으로도 볼 수 있어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.arp273 = { f: "", k: [[L("거리"), L("약 3억 광년")], [L("종류"), L("충돌 은하")], [L("목록 번호"), "Arp 273"]], t: [L("2011년 허블 우주망원경의 스물한 번째 생일을 기념해 공개된 사진으로 유명해졌어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.psrb1257 = { f: L("1992년 발표 · 알렉산데르 볼시찬, 데일 프레일"), k: [[L("거리"), L("약 2,300광년")], [L("행성 수"), L("셋")], [L("별이 도는 시간"), L("0.0062초")]], t: [L("세 행성은 2015년 공모에서 유령과 귀신 이야기에 나오는 이름을 받았어요."), L("표면을 찍은 사진은 없어요. 게임 속 모습은 알려진 사실에 맞춰 그린 상상도예요.")] };
        info.ngc2392 = { f: L("1787년 · 윌리엄 허셜"), k: [[L("거리"), L("약 5천 광년")], [L("목록 번호"), "NGC 2392"]], t: [L("거리는 재는 방법에 따라 3천에서 6천 광년 남짓까지 다르게 나와요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m29 = { f: L("1947년 · 루돌프 민코프스키"), k: [[L("거리"), L("약 2,100광년")], [L("날개의 나이"), L("약 1,200살")]], t: [L("이름의 M은 메시에가 아니라 민코프스키의 첫 글자예요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.tarantula = { f: "", k: [[L("거리"), L("약 16만 1천 광년")], [L("너비"), L("1천 광년 넘음")], [L("위치한 곳"), L("대마젤란은하")]], t: [L("제임스 웹 우주망원경은 2022년에 이곳에서 먼지에 가려 보이지 않던 어린 별 수천 개를 처음 드러냈어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.m4 = { f: "", k: [[L("거리"), L("약 6천 광년")], [L("나이"), L("약 120억 살")], [L("목록 번호"), "M4"]], t: [L("허블 우주망원경은 이 성단에서 식어 가는 백색 왜성을 찾아 나이를 재는 데 썼어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.ngc1365 = { f: L("1826년 · 제임스 던롭"), k: [[L("거리"), L("약 5,600만 광년")], [L("너비"), L("약 20만 광년")], [L("목록 번호"), "NGC 1365"]], t: [L("화로자리 은하단에 들어 있어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.charon = { f: L("1978년 · 제임스 크리스티"), k: [[L("명왕성까지"), "19,596km"], [L("한 바퀴"), L("6.4일")], [L("지름"), L("약 1,212km")]], t: [L("뉴허라이즌스가 2015년 7월 14일에 가까이 지나가며 사진을 찍었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.hyperion = { f: L("1848년 · 윌리엄 본드, 조지 본드, 윌리엄 라셀"), k: [[L("크기"), "360×266×205km"], [L("한 바퀴"), L("21일")]], t: [L("카시니가 2005년에 가까이 지나가며 구멍 가득한 모습을 자세히 찍었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.janus = { f: L("1966년 관측"), k: [[L("지름"), L("약 179km와 116km")], [L("한 바퀴"), L("약 0.7일")]], t: [L("처음에는 달 하나로 여겼어요. 1978년에 두 개라는 것이 밝혀졌어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.pan = { f: L("1990년 · 마크 쇼월터"), k: [[L("지름"), L("약 28km")], [L("한 바퀴"), L("약 14시간")]], t: [L("마크 쇼월터는 9년 전 보이저 2호가 찍어 둔 사진을 다시 살펴 판을 찾아냈어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.hartley2 = { f: L("1986년 · 맬컴 하틀리"), k: [[L("길이"), L("약 2km")], [L("한 바퀴"), L("약 6.5년")]], t: [L("2010년 11월 4일, 다른 혜성을 살피고 남은 탐사선이 700km 앞까지 찾아가 사진을 찍었어요."), L("게임 속 모습은 관측된 모양을 본떠 그린 그림이에요.")] };
        info.unknown = { f: "", k: [[L("종류"), L("가상의 우주")], [L("행성 수"), L("끝이 없음")]], t: [L("외계인은 일곱 종족이 알려져 있어요. 모두 상상의 생물이에요.")] };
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
    DESTS.forEach((d, i) => { d.order = i; d.zi = ZONE_INDEX[d.zone]; if (d.zi <= 3) d.range = Math.min(2, d.range); });   // every place is on the way now: the early ones must not wait for the last range upgrade
    const isCons = (d) => d.render === "constellation";
    // the three stretches of constellations (8-10) are not flown through: the engine goes from the 7th straight to the 11th
    const engNext = (e) => e >= 7 && e < 11 ? 11 : e + 1, engNo = (z) => z > 10 ? z - 3 : Math.min(z, 7), ENG_MAX = 10;
    const UNK_ZONE = { name: L("미지의 우주") };
    const zoneOf = (d) => d.id === "unknown" ? { ...ZONES[d.zi], ...UNK_ZONE } : ZONES[d.zi];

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
    if (!save.met || typeof save.met !== "object" || Array.isArray(save.met)) save.met = {};   // what has been taught on the board (p7c_lesson.js)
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
    let voyReady = false;   // true once the stops are known: then the stop's name is saved beside its number
    function persistSave() { if (saveOff) return; if (voyReady && save.voy && SPINE[save.voy.ch]) save.voy.k = SPINE[save.voy.ch].key; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {} }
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
      { key: "antenna", name: L("안테나"), icon: "scan", fx: (l) => L`천문 이벤트 때 이름 발견 +${20 * l}%` },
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
    // the first ship is filled sooner (2027-01-02, the user's wish): it breaks through into the second one within the first stretch of the voyage
    const MOD_COST = [
      [60, 80, 110, 140, 170, 200, 240, 280, 320, 380],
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
      save.tp += shipRefund; save.fleetV2 = save.fleetV3 = 1; if (shipRefund) persistSave();
    }
    // the first ship's modules became cheaper (7.1): what was paid beyond the new price comes back once
    if (!save.fleetV3) { const was = [140, 170, 230, 300, 390, 500, 610, 740, 880, 1030], back = save.fleet.mods[1].reduce((n, _, i) => n + was[i] - MOD_COST[0][i], 0); save.tp = (Number(save.tp) || 0) + back; shipRefund += back; save.fleetV3 = 1; if (back) persistSave(); }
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
