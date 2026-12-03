(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ---------- kontakty z config.js ---------- */
  const cfg = window.CONTACT || {};
  const nick = (cfg.discordName || "").trim();
  const discordId = /^\d{15,22}$/.test((cfg.discordId || "").trim()) ? cfg.discordId.trim() : "";
  const telegram = (cfg.telegram || "").trim().replace(/^@/, "");

  function setLink(key, url, label) {
    $$(`[data-link="${key}"]`).forEach((a) => {
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    });
    if (label) {
      const el = $(`[data-label="${key}"]`);
      el.textContent = label;
      el.dataset.pl = label === "open profile" ? "otwórz profil" : label;
    }
    // Bez żadnych danych nie pokazujemy skrótu na pierwszym ekranie.
    if (!url && !label) $(`.quick [data-link="${key}"]`).parentElement.remove();
  }
  setLink("discord", discordId && `https://discord.com/users/${discordId}`, nick || (discordId && "open profile"));
  setLink("telegram", telegram && `https://t.me/${encodeURIComponent(telegram)}`, telegram && "@" + telegram);

  if (nick) {
    $("#copy").hidden = false;
    if (!discordId) { // bez ID nie ma linku do profilu: kopiujemy nick i otwieramy listę znajomych
      const a = $('.contact [data-link="discord"]');
      a.href = "https://discord.com/channels/@me"; a.target = "_blank"; a.rel = "noopener";
      a.addEventListener("click", () => $("#copy").click());
    }
    $("#copy").addEventListener("click", async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(nick); } catch { ok = false; }
      const pl = document.documentElement.lang === "pl";
      $("#status").textContent = ok
        ? (pl ? "Skopiowano. Wklej nick w Discordzie: Znajomi → Dodaj znajomego."
              : "Copied. Paste it in Discord: Friends → Add Friend.")
        : (pl ? `Nie udało się skopiować. Mój nick: ${nick}`
              : `Couldn’t copy. My username: ${nick}`);
    });
  }

  /* ---------- język: angielski jest w HTML, polski w data-pl ---------- */
  const texts = $$("[data-pl]").map((el) => ({ el, en: el.textContent, pl: el.dataset.pl }));
  const description = $('meta[name="description"]');
  const summary = {
    en: description.content,
    pl: "Portfolio Nickolasa: boty na Telegram, gry i kontakt przez GitHub, Discord i Telegram.",
  };

  function setLang(lang) {
    document.documentElement.lang = lang;
    texts.forEach((t) => { t.el.textContent = t[lang]; });
    description.content = summary[lang];
    $(".nav nav").setAttribute("aria-label", lang === "pl" ? "Główna" : "Main");
    $("#lang").setAttribute("aria-pressed", lang === "pl");
    $("#status").textContent = "";
  }
  $("#lang").addEventListener("click", () => {
    const lang = document.documentElement.lang === "pl" ? "en" : "pl";
    setLang(lang);
    try { localStorage.setItem("lang", lang); } catch {}
  });
  try { if (localStorage.getItem("lang") === "pl") setLang("pl"); } catch {}

  /* ---------- pole znaków ---------- */
  const canvas = $("#field");
  const ctx = canvas.getContext("2d");
  const FONT = '"Martian Mono", ui-monospace, monospace';
  const NOISE = "0123456789ABCDEFGHKNRSXZ#&@%$+=/<>?";
  const RAMPS = {
    name: " .:!++++*##", helix: " ··--:://////", cube: " .,:;=+x58G#@",
    icon: " .:-/+=68S&#@",
  };
  // Ikony w układzie 24×24; "s" = kontur, "f" = wypełnienie (evenodd).
  const ICONS = {
    github: [["f", "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"]],
    discord: [["f", "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"]],
    telegram: [["f", "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"]],
    monitor: [["s", "M2 4H22V17H2ZM12 17V21M7 21H17M6 8L9 10.5L6 13M11 13H16"]],
    note: [["s", "M4 2H15L20 7V22H4ZM15 2V7H20M8 11H16M8 14.5H16M8 18H13"]],
    bell: [["f", "M12 2C8 2 6 5 6 9V14L3 18H21L18 14V9C18 5 16 2 12 2ZM9 19.5H15C15 21.5 13.5 22.5 12 22.5S9 21.5 9 19.5Z"]],
    chart: [["s", "M2.5 2V21.5H22M6 6L10.5 10L13.5 8L20 16.5M20 11.5V16.5H15"]],
    card: [["s", "M5 2H19V22H5Z"], ["f", "M12 6.5L16 12L12 17.5L8 12Z"]],
  };

  let W, H, cw, ch, cols, rows, dpr, atlas, slot, small, bufA, bufB, rnd;
  const bitmaps = {};
  const glyphs = [...new Set(Object.values(RAMPS).join("") + NOISE)].filter((g) => g !== " ");
  const index = Object.fromEntries(glyphs.map((g, i) => [g, i]));

  function buildAtlas() {
    if (!ch) return;
    slot = Math.ceil(ch * dpr) + 2;
    atlas = document.createElement("canvas");
    atlas.width = slot * glyphs.length; atlas.height = slot;
    const a = atlas.getContext("2d");
    a.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
    a.font = `400 ${ch * 0.86 * dpr}px ${FONT}`;
    a.textAlign = "center"; a.textBaseline = "middle";
    glyphs.forEach((g, i) => a.fillText(g, slot * (i + 0.5), slot / 2));
  }

  // Gdzie na ekranie stoi kształt danej sekcji (w pikselach).
  function stage() {
    return small
      ? { x: W / 2, y: H * 0.26, size: Math.min(W * 0.78, H * 0.42) }
      : { x: W * 0.755, y: H * 0.5, size: Math.min(W * 0.38, H * 0.74) };
  }

  // Rysuje kształt w rozdzielczości siatki i zapisuje jego krycie.
  function raster(draw) {
    const k = 4, c = document.createElement("canvas");
    c.width = cols * k; c.height = rows * k;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(k / cw, k / ch);
    draw(g);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const out = new Float32Array(cols * rows);
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        out[((y / k) | 0) * cols + ((x / k) | 0)] += px[(y * c.width + x) * 4 + 3] / 255 / (k * k);
    return out;
  }

  function buildBitmaps() {
    bitmaps.name = raster((g) => {
      const lines = small ? ["NICK", "OLAS"] : ["NICKOLAS"];
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `700 100px ${FONT}`;
      const size = Math.min(100 * (W * 0.88) / g.measureText(lines[0]).width, H * 0.5);
      g.font = `700 ${size}px ${FONT}`;
      const lh = size * 1.02, mid = H * (small ? 0.38 : 0.44);
      lines.forEach((l, i) => g.fillText(l, W / 2, mid + (i - (lines.length - 1) / 2) * lh));
    });
    const s = stage();
    for (const [name, parts] of Object.entries(ICONS)) {
      bitmaps[name] = raster((g) => {
        g.translate(s.x - s.size / 2, s.y - s.size / 2);
        g.scale(s.size / 24, s.size / 24);
        g.lineWidth = 1.7; g.lineJoin = "round";
        for (const [mode, d] of parts) {
          const p = new Path2D(d);
          mode === "f" ? g.fill(p, "evenodd") : g.stroke(p);
        }
      });
    }
  }

  function helix(buf, t) {
    const s = stage(), amp = s.size * 0.46, wave = small ? H * 0.42 : H * 0.6;
    for (let r = 0; r < rows; r++) {
      const ph = (r * ch / wave) * Math.PI * 2 + t * 0.7;
      const x1 = Math.sin(ph) * amp, z = Math.cos(ph);
      const rung = r % 5 === 0;
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * cw - s.x;
        if (Math.abs(x) > amp * 1.3) continue;
        let v = 0;
        for (const side of [1, -1]) {
          const depth = 0.5 + 0.5 * z * side;
          const w = amp * (0.1 + 0.12 * Math.abs(Math.sin(ph)) + 0.06 * depth);
          const d = Math.abs(x - x1 * side) / w;
          if (d < 1) v = Math.max(v, (1 - d * d) * (0.45 + 0.55 * depth));
        }
        if (!v && rung && Math.abs(x) < Math.abs(x1)) v = 0.2;
        buf[r * cols + c] = v;
      }
    }
  }

  // Oczka kostki na ścianie; u, v w zakresie -1..1.
  const PIPS = [0, [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]],
    [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const FACES = [[1, 6], [2, 5], [3, 4]];

  function cube(buf, t) {
    const s = stage(), R = s.size * 0.3;
    const a = t * 0.5 + 0.6, b = 0.62 + 0.2 * Math.sin(t * 0.4); // stałe pochylenie: zawsze widać bryłę
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    // Odwrotny obrót: z ekranu do układu kostki.
    const turn = (x, y, z) => {
      const y1 = y * cb + z * sb, z1 = -y * sb + z * cb;
      return [x * ca - z1 * sa, y1, x * sa + z1 * ca];
    };
    const d = turn(0, 0, 1), light = turn(-0.45, -0.7, -0.55);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = ((c + 0.5) * cw - s.x) / R, y = ((r + 0.5) * ch - s.y) / R;
      if (x * x + y * y > 3.01) continue;
      const o = turn(x, y, -4);
      let near = -1e9, far = 1e9, ax = 0;
      for (let i = 0; i < 3; i++) {
        const inv = 1 / (Math.abs(d[i]) < 1e-6 ? 1e-6 : d[i]);
        const t1 = (-1 - o[i]) * inv, t2 = (1 - o[i]) * inv;
        const lo = Math.min(t1, t2);
        if (lo > near) { near = lo; ax = i; }
        far = Math.min(far, Math.max(t1, t2));
      }
      if (near > far) continue;
      const p = o.map((v, i) => v + d[i] * near), sign = Math.sign(p[ax]);
      const u = p[(ax + 1) % 3], v = p[(ax + 2) % 3];
      let val = 0.34 + 0.6 * Math.max(0, light[ax] * sign);
      if (Math.max(Math.abs(u), Math.abs(v)) > 0.93) val = 1;
      for (const [pu, pv] of PIPS[FACES[ax][sign > 0 ? 0 : 1]])
        if ((u - pu * 0.52) ** 2 + (v - pv * 0.52) ** 2 < 0.036) val = 0.001;
      buf[r * cols + c] = val;
    }
  }

  function fill(scene, buf, t) {
    buf.fill(0);
    if (scene === "helix") return helix(buf, t);
    if (scene === "cube") return cube(buf, t);
    const src = bitmaps[scene];
    if (!src) return; // pusta scena startowa
    // Po kształcie przepływa fala, która zmienia gęstość znaków.
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      if (src[i] < 0.12) continue;
      const x = c * cw / 90, y = r * ch / 90;
      const f = Math.sin(x * 1.1 + t * 0.9 + Math.sin(y * 1.7 - t * 0.5) * 1.3) * Math.cos(y * 1.3 - t * 0.6);
      buf[i] = src[i] * (0.64 + 0.34 * f);
    }
  }

  /* ---------- przejścia i pętla ---------- */
  let from = "", to = "name", p = 0, time = 4, last = 0, moving = true;
  const mouse = { x: -1e4, y: -1e4, power: 0 };
  const rampOf = (s) => RAMPS[s] || RAMPS.icon;

  function show(scene) {
    if (scene === to) return;
    if (p >= 0.5) { from = to; p = 1 - p; }
    to = scene;
    if (!moving) { p = 1; draw(); }
  }

  function draw() {
    if (!cols) return;
    const e = p * p * (3 - 2 * p), burst = Math.sin(Math.PI * e);
    if (p < 1) fill(from, bufA, time);
    fill(to, bufB, time);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const tick = (time * 9) | 0, reach = small ? 60 : 120;
    const rampA = rampOf(from), rampB = rampOf(to), half = slot / 2;

    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      const n = rnd[i], m = rnd[(i * 7 + 13) % rnd.length];
      let sc = c, sr = r, wild = 0;
      if (burst > 0.01) { // znaki rozsypują się i składają w nowy kształt
        const k = burst * n * n * 34;
        sc += Math.cos(m * 6.283) * k; sr += Math.sin(m * 6.283) * k * 0.8;
        wild = burst * 0.6;
      }
      const dx = (c + 0.5) * cw - mouse.x, dy = (r + 0.5) * ch - mouse.y, d2 = dx * dx + dy * dy;
      if (mouse.power > 0.01 && d2 < reach * reach) { // kursor rozpycha znaki
        const d = Math.sqrt(d2) + 0.01, f = (1 - d / reach) ** 2 * mouse.power;
        sc -= (dx / d) * f * 70 / cw * (0.4 + n); sr -= (dy / d) * f * 70 / ch * (0.4 + n);
        wild = Math.max(wild, f);
      }
      sc = Math.round(sc); sr = Math.round(sr);
      if (sc < 0 || sr < 0 || sc >= cols || sr >= rows) continue;
      const useB = p >= 1 || e > m, v = (useB ? bufB : bufA)[sr * cols + sc];
      if (v <= 0) continue;
      const ramp = useB ? rampB : rampA;
      let g = ramp[Math.min(ramp.length - 1, 1 + ((v * (ramp.length - 1)) | 0))];
      if (v > 0.01 && (n < wild || (n > 0.985 && moving)))
        g = NOISE[(((n * 997 + m * 331) | 0) + tick) % NOISE.length];
      ctx.drawImage(atlas, index[g] * slot, 0, slot, slot,
        Math.round((c + 0.5) * cw * dpr - half), Math.round((r + 0.5) * ch * dpr - half), slot, slot);
    }
  }

  function frame(now) {
    if (!moving) return;
    requestAnimationFrame(frame);
    if (now - last < 30) return; // ok. 30 klatek wystarcza i oszczędza baterię
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now; time += dt;
    p = Math.min(1, p + dt / 1.1);
    mouse.power *= Math.exp(-dt * 0.9);
    draw();
  }

  function resize() {
    const b = canvas.getBoundingClientRect();
    if (b.width < 50 || b.height < 50) return; // ukryta karta lub podgląd
    W = b.width; H = b.height; small = innerWidth <= 800;
    dpr = Math.min(2, devicePixelRatio || 1);
    cw = small ? 5.5 : Math.max(7, W / 200); ch = cw * 1.3;
    cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    bufA = new Float32Array(cols * rows); bufB = new Float32Array(cols * rows);
    rnd = Float32Array.from({ length: cols * rows }, Math.random);
    buildAtlas(); buildBitmaps(); draw();
  }

  /* ---------- co w danej chwili pokazać ---------- */
  const sections = $$("section");
  let current = sections[0], hovered = null, cycle = 0;
  const logos = ["github", "discord", "telegram"];
  const update = () => show(hovered || (current.id === "kontakt" ? logos[cycle % 3] : current.dataset.scene));

  function onScroll() {
    const mid = innerHeight * 0.5;
    const next = sections.find((s) => s.getBoundingClientRect().bottom > mid) || sections.at(-1);
    if (next === current) return;
    current = next; hovered = null; cycle = 0;
    $$(".nav nav a").forEach((a) => a.hash === "#" + current.id
      ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    update();
  }
  addEventListener("scroll", onScroll, { passive: true });

  $$("[data-shape]").forEach((el) => {
    const on = () => { hovered = el.dataset.shape; update(); };
    const off = () => { hovered = null; if (logos.includes(el.dataset.shape)) cycle = logos.indexOf(el.dataset.shape); update(); };
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && on());
    el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && off());
    el.addEventListener("focusin", on); el.addEventListener("focusout", off);
  });
  setInterval(() => {
    if (moving && !hovered && !document.hidden && current.id === "kontakt") { cycle++; update(); }
  }, 4000);

  addEventListener("pointermove", (e) => {
    const b = canvas.getBoundingClientRect();
    mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.power = 1;
  }, { passive: true });

  /* ---------- ustawienia ---------- */
  const root = document.documentElement;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  function setMotion(on) {
    const start = on && !moving;
    moving = on;
    $("#motion").setAttribute("aria-pressed", on);
    if (start) { last = performance.now(); requestAnimationFrame(frame); }
    if (!on) { p = 1; mouse.power = 0; draw(); }
  }
  $("#motion").addEventListener("click", () => { setMotion(!moving); save("motion", moving ? "on" : "off"); });

  function syncTheme() {
    const dark = root.dataset.theme === "dark";
    $("#theme").setAttribute("aria-pressed", dark);
    $('meta[name="theme-color"]').content = dark ? "#141510" : "#f3f4ee";
  }
  $("#theme").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    save("theme", root.dataset.theme);
    syncTheme(); buildAtlas(); draw();
  });
  syncTheme();

  const pref = load("motion");
  moving = false;
  const wantMotion = pref ? pref === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Czekamy na font, bo napis i znaki są z niego rysowane.
  Promise.race([
    Promise.all([document.fonts.load(`700 20px ${FONT}`), document.fonts.load(`400 12px ${FONT}`)]),
    new Promise((ok) => setTimeout(ok, 1500)),
  ]).catch(() => {}).then(() => {
    resize(); onScroll();
    p = wantMotion ? 0 : 1;
    setMotion(wantMotion);
    if (!wantMotion) draw();
    new ResizeObserver(() => {
      const b = canvas.getBoundingClientRect();
      if (!cols || Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) resize();
    }).observe(canvas);
  });
})();
