    // =====================================================
    // MOVING A VOYAGE: the save as one line of letters, copied here and pasted on another phone or home screen icon (an iPhone keeps a
    // separate save for every icon). "BN1:" + base64 of the packed save + ":" + a seven-letter check + ":"; packing is plain LZW, so it
    // works at once (a copy must happen inside the tap) and on every phone. A pasted code is looked at in full before anything is written
    // =====================================================
    const MOVE_MAX = 4e6;   // letters of unpacked save; a real one is far smaller
    const moveWidth = (i) => 32 - Math.clz32(Math.min(255 + i, 65535));   // bits of the i-th piece: both sides grow their lists at the same pace
    function moveSum(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h.toString(36).padStart(7, "0"); }
    function movePack(text) {
      const src = new TextEncoder().encode(text), dict = new Map(), out = []; let w = "", n = 0, acc = 0, bits = 0;
      for (let i = 0; i < 256; i++) dict.set(String.fromCharCode(i), i);
      const put = (code) => { const k = moveWidth(n++); acc = acc * 2 ** k + code; bits += k; while (bits >= 8) { bits -= 8; const d = 2 ** bits; out.push(Math.floor(acc / d)); acc %= d; } };
      for (const b of src) {
        const c = String.fromCharCode(b), wc = w + c;
        if (dict.has(wc)) { w = wc; continue; }
        put(dict.get(w)); if (dict.size < 65536) dict.set(wc, dict.size); w = c;
      }
      if (w) put(dict.get(w)); if (bits) out.push(acc * 2 ** (8 - bits));
      let bin = ""; for (const b of out) bin += String.fromCharCode(b); return btoa(bin).replace(/=+$/, "");
    }
    function moveUnpack(body) {
      const bin = atob(body), dict = [], out = []; let at = 0, acc = 0, bits = 0, prev = "", len = 0;
      for (let i = 0; i < 256; i++) dict.push(String.fromCharCode(i));
      for (let n = 0; ; n++) {
        const k = moveWidth(n); while (bits < k && at < bin.length) { acc = acc * 256 + bin.charCodeAt(at++); bits += 8; }
        if (bits < k) break; bits -= k; const d = 2 ** bits, code = Math.floor(acc / d); acc %= d;
        const s = code < dict.length ? dict[code] : prev && code === dict.length ? prev + prev[0] : null; if (s === null) throw new Error("code");
        if (prev && dict.length < 65536) dict.push(prev + s[0]);
        prev = s; len += s.length; if (len > MOVE_MAX) throw new Error("size"); out.push(s);
      }
      return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(out.join(""), c => c.charCodeAt(0)));
    }
    function moveCode() { persistSave(); const body = movePack(JSON.stringify(save)); return `BN1:${body}:${moveSum(body)}:`; }
    // the voyage inside a pasted text, or null. Spaces, line breaks and words around the code are fine; a missing or changed letter is not
    function moveRead(text) {
      const m = String(text).replace(/[\s\u200b-\u200d\u2060\ufeff]+/g, "").match(/BN1:([A-Za-z0-9+/]+):([0-9a-z]{7}):/); if (!m || moveSum(m[1]) !== m[2]) return null;
      try {
        // a code can come from anybody: no text in it may turn into page markup
        const s = JSON.parse(moveUnpack(m[1]), (k, v) => { if (/[<>"]/.test(k) || k === "__proto__") throw new Error("key"); return typeof v === "string" ? v.replace(/</g, "＜").replace(/>/g, "＞").replace(/"/g, "”") : v; });
        const kind = (v) => Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
        if (kind(s) !== "object" || !Number.isInteger(s.level) || s.level < 1 || s.level > 1e6 || !Array.isArray(s.visited)) return null;
        for (const k in DEFAULT_SAVE) if (s[k] !== undefined && DEFAULT_SAVE[k] !== null && kind(s[k]) !== kind(DEFAULT_SAVE[k])) return null;
        for (const k of ["voy", "sub", "profile", "pass"]) if (s[k] !== undefined && s[k] !== null && kind(s[k]) !== "object") return null;
        if (s.sub && s.sub.done !== undefined && kind(s.sub.done) !== "object") return null;
        s.movedIn = s.level;
        return s;
      } catch (_) { return null; }
    }
    // a voyage still on level 1, or one just brought in by a code and not played since (the wrong code, say), must not push out the one already kept
    const moveKeepsOld = () => { const o = asideSave(); return !!o && o.level > 1 && (save.level <= 1 || save.movedIn === save.level); };
    function moveIn(s) {
      const was = [SAVE_KEY, ASIDE_KEY].map(k => { persistSave(); return [k, localStorage.getItem(k)]; }), keep = moveKeepsOld();
      saveOff = true;
      try { if (!keep) localStorage.setItem(ASIDE_KEY, was[0][1]); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }
      catch (_) { for (const [k] of was) try { localStorage.removeItem(k); } catch (_) {} for (const [k, v] of was) if (v !== null) try { localStorage.setItem(k, v); } catch (_) {} saveOff = false; return false; }
      location.reload(); return true;
    }
    function moveInit() {
      const out = $("move-out"), inn = $("move-in"), sure = $("move-sure"), code = $("move-code"), text = $("move-text"), bad = $("move-bad"); let got = null;
      const only = (el) => { for (const e of [out, inn, sure]) e.hidden = e !== el; if (el) $("over-ask").hidden = true; if (el) el.scrollIntoView({ block: "nearest" }); };
      const copy = async () => {
        let ok = false; code.value = moveCode();
        try { await navigator.clipboard.writeText(code.value); ok = true; } catch (_) { code.focus({ preventScroll: true }); code.setSelectionRange(0, code.value.length); try { ok = document.execCommand("copy"); } catch (_) {} if (ok) code.blur(); }
        $("move-out-t").textContent = ok ? L("기록 코드를 복사했어요") : L("아래 코드를 직접 복사해 주세요");
        $("move-out-p").textContent = ok ? L`레벨 ${save.level.toLocaleString()} 항해예요. 메모나 나에게 보내는 메시지에 붙여 두고, 옮길 곳의 설정에서 '코드 넣기'를 누르세요.` : L("코드를 길게 눌러 모두 선택한 뒤 복사하세요. 옮길 곳의 설정에서 '코드 넣기'를 누르면 돼요.");
        only(out);
      };
      code.addEventListener("focus", () => code.setSelectionRange(0, code.value.length));
      $("set-move-out").addEventListener("click", () => { sfx.click(); copy(); });
      $("set-move-in").addEventListener("click", () => { sfx.click(); text.value = ""; bad.hidden = true; got = null; only(inn); });
      for (const id of ["move-out-no", "move-in-no", "move-sure-no"]) $(id).addEventListener("click", () => { sfx.click(); got = null; only(null); });
      for (const id of ["set-over", "set-aside"]) $(id).addEventListener("click", () => only(null));   // one question at a time
      text.addEventListener("input", () => { bad.hidden = true; });
      $("move-in-yes").addEventListener("click", () => {
        sfx.click(); text.blur(); got = moveRead(text.value);
        if (!got) { bad.textContent = text.value.trim() ? L("맞는 기록 코드가 아니에요. 코드를 처음부터 끝까지 다시 복사해 주세요. 지금 기록은 그대로예요.") : L("복사한 코드를 위 칸에 붙여 넣어 주세요."); bad.hidden = false; inn.scrollIntoView({ block: "nearest" }); return; }
        const o = asideSave(), now = save.level.toLocaleString();
        $("move-sure-t").textContent = L`레벨 ${got.level.toLocaleString()} 항해로 바꿀까요?`;
        $("move-sure-p").textContent = moveKeepsOld() ? L`지금 항해(레벨 ${now})는 지워지고, 보관해 둔 레벨 ${o.level.toLocaleString()} 항해는 그대로 남아요.`
          : L`지금 항해(레벨 ${now})는 보관해 둬서 나중에 되살릴 수 있어요.` + (o ? " " + L`전에 보관한 레벨 ${o.level.toLocaleString()} 항해는 지워져요.` : "");
        only(sure);
      });
      $("move-sure-yes").addEventListener("click", () => {
        sfx.click(); if (!got || moveIn(got)) return;
        bad.textContent = L("저장할 자리가 모자라 바꾸지 못했어요. 지금 기록은 그대로예요."); bad.hidden = false; only(inn);
      });
      new MutationObserver(() => { if (!$("settings-modal").classList.contains("show")) { got = null; text.value = ""; only(null); } }).observe($("settings-modal"), { attributes: true, attributeFilter: ["class"] });
    }

