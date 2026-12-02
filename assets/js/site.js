/* Erin Hsu — portfolio interactions.
   One spring for everything so all motion feels the same: quick, a little bouncy. */
(() => {
  "use strict";

  // ------------------------------------------------------------------ spring
  const SPRING = { k: 520, c: 32, m: 0.7 };
  class Spring {
    constructor(value, onUpdate, opts = {}) {
      Object.assign(this, SPRING, opts);
      this.x = value; this.v = 0; this.target = value; this.onUpdate = onUpdate; this.raf = 0;
      onUpdate(value);
    }
    set(target, { instant = false } = {}) {
      this.target = target;
      if (instant || reduceMotion) { this.x = target; this.v = 0; this.onUpdate(target); return; }
      if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.step); }
    }
    step = (now) => {
      let dt = Math.min(0.064, (now - this.last) / 1000); this.last = now;
      // sub-step for stability
      const n = Math.ceil(dt / 0.008); dt /= n;
      for (let i = 0; i < n; i++) {
        const a = (-this.k * (this.x - this.target) - this.c * this.v) / this.m;
        this.v += a * dt; this.x += this.v * dt;
      }
      this.onUpdate(this.x);
      if (Math.abs(this.v) < 0.01 && Math.abs(this.x - this.target) < 0.01) {
        this.x = this.target; this.v = 0; this.onUpdate(this.x); this.raf = 0; return;
      }
      this.raf = requestAnimationFrame(this.step);
    };
  }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ------------------------------------------------------------------ fit 1512 design to screen
  const root = document.documentElement;
  let Z = 1;
  function fit() {
    Z = Math.min(1, innerWidth / 1512);
    root.style.setProperty("--z", Z);
    root.style.setProperty("--vhd", innerHeight / Z + "px");
  }
  fit();
  addEventListener("resize", fit);
  // phones get their own single-column layout (.m) instead of the zoomed desktop canvas
  const isM = () => innerWidth <= 700;
  const SZ = () => (isM() ? 1 : Z); // stamp size factor
  const shown = (el) => el && el.getClientRects().length > 0;
  const firstShown = (sel) => $$(sel).find(shown) || null;

  // ------------------------------------------------------------------ faces (Erin's drawings)
  const SMILE = `<svg viewBox="0 0 102 66" fill="none"><path d="M96.5007 22.7695C96.5007 22.7695 95.7299 33.7359 90.1612 40.4224C84.7389 46.9332 80.6816 51.3314 69.6481 55.5333C44.9541 64.9378 22.0538 53.5685 10.347 41.5574C7.39131 38.5249 5.0013 33.0851 5.0013 33.0851" stroke="#84AC00" stroke-width="10" stroke-linecap="round"/><path d="M29.1873 7C29.2003 8.16576 29.626 11.2044 30.2946 12.0939C30.4596 12.3133 30.852 12.384 30.8915 12.2354C30.9311 12.0867 30.6693 11.6503 30.3327 10.7695C29.996 9.88881 29.5925 8.57705 29.0012 7.14257" stroke="#84AC00" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M53.0012 8.99939C53.0012 9.01689 53.0012 9.03438 53.0012 9.54371C53.0012 10.053 53.0012 11.0537 53.3091 11.6673" stroke="#84AC00" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FROWN = `<svg viewBox="0 0 102 86" fill="none"><path d="M96.5945 50.137C96.5945 50.137 91.0954 40.6178 83.1594 37.0483C75.4321 33.5726 69.8576 31.3976 58.0987 32.4564C31.781 34.8262 16.1802 55.0821 10.9219 71.0089C9.59425 75.0301 9.83013 80.9671 9.83013 80.9671" stroke="#84AC00" stroke-width="10" stroke-linecap="round"/><path d="M8.18607 10C8.19909 11.1658 8.62478 14.2044 9.29342 15.0939C9.45834 15.3133 9.85075 15.384 9.89032 15.2354C9.92989 15.0867 9.66807 14.6503 9.33144 13.7695C8.99482 12.8888 8.59132 11.577 8 10.1426" stroke="#84AC00" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 7C32 7.0175 32 7.03499 32 7.54432C32 8.05364 32 9.05427 32.3078 9.66793" stroke="#84AC00" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FACE = { smile: { svg: SMILE, w: 39, h: 25 }, frown: { svg: FROWN, w: 40, h: 34 } };
  window.__faces = FACE;

  // fill any [data-face] placeholders (doodles, picker)
  $$("[data-face]").forEach((el) => {
    let svg = FACE[el.dataset.face].svg;
    if (el.dataset.color) svg = svg.split("#84AC00").join(el.dataset.color);
    el.innerHTML = svg;
  });

  // ------------------------------------------------------------------ match Figma line breaks
  // Each multi-line text carries its Figma box height (data-fh). Browsers measure type a hair
  // differently from Figma, so a line can break one word early or late. Nudge the box width a few
  // px (never more than 24) until the text takes the same number of lines as in Figma.
  function fitLines() {
    $$("[data-fh]").forEach((el) => {
      if (!shown(el)) return;
      const target = +el.dataset.fh;
      const base = el.__w || (el.__w = parseFloat(getComputedStyle(el).width));
      if (!base) return;
      let d = 0;
      el.style.width = base + "px";
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 30;
      while (el.offsetHeight > target + lh / 2 && d < 24) { d += 2; el.style.width = base + d + "px"; }
      while (el.offsetHeight < target - lh / 2 && d > -24) { d -= 2; el.style.width = base + d + "px"; }
    });
  }
  fitLines();
  document.fonts && document.fonts.ready.then(fitLines);
  addEventListener("load", fitLines);

  // ------------------------------------------------------------------ nav dot (slides from last page)
  const nav = $(".nav");
  if (nav) {
    const links = $$("a", nav);
    const dot = $(".dot", nav);
    const active = +nav.dataset.active;
    const cx = (i) => links[i].offsetLeft + links[i].offsetWidth / 2 - 5;
    let prev = active;
    try { const p = sessionStorage.getItem("navdot"); if (p !== null) prev = +p; } catch {}
    const s = new Spring(cx(prev), (x) => (dot.style.transform = `translateX(${x}px)`));
    requestAnimationFrame(() => s.set(cx(active)));
    try { sessionStorage.setItem("navdot", active); } catch {}
    // fonts can shift widths after load
    document.fonts && document.fonts.ready.then(() => s.set(cx(active)));
    links.forEach((a, i) => a.addEventListener("click", (e) => {
      if (mode !== "ball" || e.metaKey || e.ctrlKey) return;
      if (i === active) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); return; }
      e.preventDefault();
      try { sessionStorage.setItem("navdot", i); } catch {}
      s.set(cx(i));
      setTimeout(() => (location.href = a.href), 260);
    }));
    // other in-site links remember the dot too
    $$("a[data-nav]").forEach((a) => a.addEventListener("click", () => {
      try { sessionStorage.setItem("navdot", active); } catch {}
    }));
  }

  // ------------------------------------------------------------------ Home: bottom nav slides in once the top nav is gone
  const reveal = $(".side-nav.reveal");
  if (reveal && nav) {
    const rs = new Spring(0, (p) => { reveal.style.opacity = Math.max(0, Math.min(1, p)); reveal.style.transform = `translateY(${(1 - p) * 24}px)`; });
    let on = false;
    const check = () => {
      const want = nav.getBoundingClientRect().bottom <= 0;
      if (want !== on) { on = want; reveal.classList.toggle("on", want); rs.set(want ? 1 : 0); }
    };
    addEventListener("scroll", check, { passive: true }); check();
  }

  // ------------------------------------------------------------------ highlight sweeps
  const sweep = (el) => {
    const s = new Spring(0, (x) => (el.style.transform = `scaleX(${Math.max(0, x)})`), { k: 300, c: 24, m: 0.9 });
    return () => s.set(1);
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { en.target.__go && en.target.__go(); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -15% 0px" }) : null;
  $$(".hl[data-sweep]").forEach((el, i) => {
    el.__go = sweep(el);
    if (el.dataset.sweep === "load") setTimeout(el.__go, 250 + i * 80);
    else if (io) io.observe(el); else el.__go();
  });

  // ------------------------------------------------------------------ "email" in the footer copies the address
  $$("a[data-copy]").forEach((a) => {
    a.addEventListener("click", async (e) => {
      if (!navigator.clipboard) return; // no clipboard: the mailto link opens the mail app instead
      e.preventDefault();
      try { await navigator.clipboard.writeText(a.dataset.copy); } catch { location.href = a.href; return; }
      const r = a.getBoundingClientRect();
      const tag = document.createElement("div");
      tag.className = "pop copied";
      tag.setAttribute("role", "status");
      tag.textContent = "Email copied!";
      tag.style.left = `${r.left + r.width / 2}px`;
      tag.style.top = `${r.top - 10}px`;
      document.body.appendChild(tag);
      const sp = new Spring(0, (p) => (tag.style.transform = `translate(-50%, -100%) scale(${Math.max(0, p)})`));
      sp.set(1);
      setTimeout(() => sp.set(0), 1400);
      setTimeout(() => tag.remove(), 1900);
    });
  });

  // About carousel: slides along on its own every 8 seconds; hover pauses it and shows arrows,
  // a click/tap on the photo moves it on
  const carousels = [];
  $$("[data-carousel]").forEach((root) => {
    const track = $(".carousel-track", root);
    const n = track.children.length;
    if (n < 2) return;
    track.appendChild(track.children[0].cloneNode(true)); // lets the last slide roll straight into the first
    track.lastElementChild.setAttribute("aria-hidden", "true");
    let i = 0, timer = 0, paused = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const place = (k, instant) => {
      if (instant) track.classList.add("jump");
      i = k; track.style.transform = `translateX(${-100 * i}%)`;
      if (instant) { void track.offsetWidth; track.classList.remove("jump"); }
    };
    let dots = [];
    const mark = () => dots.forEach((d, j) => d.classList.toggle("on", j === i % n));
    const go = (k) => {
      if (k < 0) { place(n, true); k = n - 1; } // before the first: hop to the copy of it at the end, then slide back
      place(k);
      mark();
      if (i === n) setTimeout(() => { if (i === n) place(0, true); }, 950);
    };
    const tick = () => { clearTimeout(timer); timer = setTimeout(() => { if (!paused && !document.hidden) go(i + 1); tick(); }, 8000); };
    root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") paused = true; });
    root.addEventListener("pointerleave", () => { paused = false; });
    root.addEventListener("click", () => { if (i < n) { go(i + 1); tick(); } });
    // arrows (show on hover): prev on the left, next on the right, centred on the photo
    const media = $(".media, .m-media", track.children[0]);
    const mk = (dir) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `carousel-arrow ${dir}`;
      b.setAttribute("aria-label", dir === "prev" ? "Previous photo" : "Next photo");
      b.innerHTML = `<span class="carousel-arrow-art"><img src="/assets/svg/back.svg" alt=""></span>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); if (i === n) return; go(dir === "prev" ? i - 1 : i + 1); tick(); });
      root.appendChild(b);
      carousels.push([b.firstElementChild, dir === "prev" ? "left" : "right"]);
      return b;
    };
    const arrows = [mk("prev"), mk("next")];
    const fit = () => { const h = media ? media.offsetHeight : root.offsetHeight; arrows.forEach((a) => (a.style.top = `${h / 2}px`)); };
    // one dot per photo along the bottom of the image; the current one is a lime pill
    {
      const row = document.createElement("div");
      row.className = "carousel-dots";
      for (let j = 0; j < n; j++) {
        const d = document.createElement("button");
        d.type = "button"; d.className = "carousel-dot";
        d.setAttribute("aria-label", `Photo ${j + 1} of ${n}`);
        d.addEventListener("click", (e) => { e.stopPropagation(); if (i === n) return; go(j); tick(); });
        row.appendChild(d); dots.push(d);
      }
      root.appendChild(row);
      mark();
    }
    const fitDots = () => { const row = $(".carousel-dots", root); if (row && media) row.style.top = `${media.offsetHeight - 22}px`; };
    fit(); fitDots(); addEventListener("resize", () => { fit(); fitDots(); });
    if (!reduce) tick();
  });

  // ------------------------------------------------------------------ text highlights (.mark)
  // One rule at every size: a lime pill whose height is the text's cap height, centred on the baseline,
  // running from the middle of the first letter to half a letter past the last. One pill per line.
  const capCache = {};
  const ctx2d = document.createElement("canvas").getContext("2d");
  function capHeight(cs) {
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if (!(font in capCache)) {
      ctx2d.font = font;
      const m = ctx2d.measureText("H");
      capCache[font] = m.actualBoundingBoxAscent || parseFloat(cs.fontSize) * 0.68;
    }
    return capCache[font];
  }
  function charRects(el) {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    for (let n; (n = walker.nextNode()); ) {
      for (let i = 0; i < n.length; i++) {
        if (/\s/.test(n.data[i])) continue;
        r.setStart(n, i); r.setEnd(n, i + 1);
        const b = [...r.getClientRects()].find((q) => q.width > 0);
        if (b) out.push(b);
      }
    }
    return out;
  }
  function drawMark(el) {
    const host = el.parentElement.closest("p, h1, h2, h3, blockquote, li, figcaption, div") || el.parentElement;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.isolation = "isolate";
    // lift the host's text onto its own layer so the bars always sit underneath it, in every browser
    if (!host.__lifted) {
      const lift = document.createElement("span");
      lift.className = "mark-text";
      while (host.firstChild) lift.appendChild(host.firstChild);
      host.appendChild(lift);
      host.__lifted = true;
    }
    (el.__bars || []).forEach((b) => b.remove());
    el.__bars = [];
    const cs = getComputedStyle(el);
    const cap = capHeight(cs);
    // baseline: a zero-size inline-block probe sits on the baseline of the line it is on
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    const chars = charRects(el);
    if (!chars.length) return;
    const lines = [];
    chars.forEach((c) => {
      const L = lines.find((l) => Math.abs(l.top - c.top) < c.height / 2);
      L ? L.chars.push(c) : lines.push({ top: c.top, chars: [c] });
    });
    el.insertBefore(probe, el.firstChild);
    const pb = probe.getBoundingClientRect().bottom;
    probe.remove();
    const baseOff = pb - chars[0].top; // baseline offset from the top of a glyph box, same on every line
    const H = host.getBoundingClientRect();
    const z = H.width / (host.offsetWidth || H.width) || 1; // desktop canvas is CSS-zoomed; bars live in its unzoomed px
    lines.forEach((l, i) => {
      const first = l.chars.reduce((a, b) => (b.left < a.left ? b : a));
      const last = l.chars.reduce((a, b) => (b.right > a.right ? b : a));
      const x0 = first.left + first.width / 2;
      const x1 = last.right + last.width / 2;
      const base = l.top + baseOff;
      const bar = document.createElement("i");
      bar.className = "mark-bar";
      bar.setAttribute("aria-hidden", "true");
      bar.style.cssText = `left:${(x0 - H.left) / z - host.clientLeft}px;top:${(base - H.top) / z - cap / 2 - host.clientTop}px;` +
        `width:${(x1 - x0) / z}px;height:${cap}px;transition-delay:${i * 0.12}s`;
      if (el.classList.contains("on")) bar.classList.add("on");
      host.insertBefore(bar, host.firstChild);
      el.__bars.push(bar);
    });
  }
  const marks = $$(".mark");
  const drawAll = () => marks.forEach((el) => { if (el.offsetParent) drawMark(el); });
  const turnOn = (el) => { el.classList.add("on"); requestAnimationFrame(() => (el.__bars || []).forEach((b) => b.classList.add("on"))); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    drawAll();
    marks.forEach((el) => {
      if (el.dataset.sweep === "load") setTimeout(() => turnOn(el), 300);
      else if (io) { el.__go = () => turnOn(el); io.observe(el); } else turnOn(el);
    });
  });
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawAll, 120); });

  // ------------------------------------------------------------------ green annotations
  // Lines draw themselves on along their path as they scroll into view; when a line ends in an arrow,
  // the arrowhead pops out at the tip on the site spring. Faces pop in like a stamp.
  // DRAW_PLAN: for doodles whose arrow piece was exported as an outline, the original Figma centerline
  // to draw along (svg coordinates), its stroke width, where the arrow tip is, and how big the tip pop is.
  const DRAW_PLAN = {"steps2": {"sw": 8, "draw": ["M 406.969 52.694 C 406.969 52.694 412.302 34.972 426.564 25.457 C 440.451 16.192 450.684 10.034 475.915 5.962 C 532.384 -3.153 578.031 21.219 599.292 43.806 C 604.659 49.509 608.000 59.001 608.000 59.001"], "arrow": [608.0, 59.001], "r": 40, "sort": "x"}, "loop-arrow": {"sw": 4, "draw": ["M47.3984 2C47.3984 2 30.8757 3.22005 22.0046 6.48262C13.3666 9.65944 7.62469 12.0003 3.82795 17.7722C-4.66952 30.6903 18.0532 41.1324 39.112 45.9961C44.4289 47.2241 53.2791 47.9884 53.2791 47.9884"], "arrow": [53.2791, 47.9884], "r": 19}, "curl3": {"sw": 4, "draw": ["M 4.165 2.347 C 4.165 2.347 28.548 1.036 42.006 3.504 C 55.109 5.907 63.852 7.782 70.226 14.159 C 84.490 28.432 52.658 44.973 22.481 54.448 C 14.862 56.840 2.001 59.266 2.001 59.266"], "arrow": [2.001, 59.266], "r": 19}, "bigarrow": {"sw": 5, "draw": ["M 47.898 197.646 C 47.898 197.646 31.376 198.969 22.505 202.505 C 13.867 205.949 8.125 208.487 4.328 214.744 C -4.170 228.748 18.553 240.068 39.612 245.341 C 44.929 246.672 53.779 247.501 53.779 247.501"], "arrow": [53.779, 247.501], "r": 22, "sort": "y"}};
  const DRAWN = new Set(["steps", "steps2", "loop", "loop-arrow", "curl1", "curl2", "curl3", "bigarrow"]);
  const NS = "http://www.w3.org/2000/svg";
  const svgCache = {};
  const getSvg = (src) => (svgCache[src] = svgCache[src] || fetch(src).then((r) => r.text()));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const tween = (ms, fn) => new Promise((done) => {
    const t0 = performance.now();
    const f = (now) => { const t = Math.min(1, (now - t0) / ms); fn(easeOut(t)); t < 1 ? requestAnimationFrame(f) : done(); };
    requestAnimationFrame(f);
  });
  async function inlineDoodle(img, name) {
    const txt = await getSvg(img.getAttribute("src"));
    const svg = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement;
    svg.setAttribute("class", img.className);
    if (img.getAttribute("style")) svg.setAttribute("style", img.getAttribute("style"));
    svg.setAttribute("aria-hidden", "true");
    svg.style.overflow = "visible";
    // size like the img did: its own CSS box, keeping the artwork's proportions
    const vb = (svg.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
    svg.removeAttribute("width"); svg.removeAttribute("height");
    if (!svg.style.height && vb.length === 4) { svg.style.height = "auto"; svg.style.aspectRatio = `${vb[2]} / ${vb[3]}`; }
    const plan = DRAW_PLAN[name];
    let strokes = [...svg.querySelectorAll("path")].filter((p) => p.getAttribute("stroke"));
    const outlines = [...svg.querySelectorAll("path")].filter((p) => !p.getAttribute("stroke"));
    const first = (p) => p.getAttribute("d").match(/-?[\d.]+/g).map(Number);
    if (plan && plan.sort === "x") strokes.sort((a, b) => first(a)[0] - first(b)[0]);
    if (plan && plan.sort === "y") strokes.sort((a, b) => first(a)[1] - first(b)[1]);
    const steps = strokes.map((p) => ({ path: p }));
    let tip = null;
    if (plan && outlines.length) {
      const color = outlines[0].getAttribute("fill") || "#84AC00";
      plan.draw.forEach((d) => {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", color);
        p.setAttribute("stroke-width", plan.sw); p.setAttribute("stroke-linecap", "round");
        svg.appendChild(p);
        steps.push({ path: p, temp: true });
      });
      // the arrowhead = the real outline, seen only inside a small circle round the tip, popped from the tip
      const id = "tip" + Math.random().toString(36).slice(2, 8);
      const cp = document.createElementNS(NS, "clipPath"); cp.id = id;
      const circ = document.createElementNS(NS, "circle");
      circ.setAttribute("cx", plan.arrow[0]); circ.setAttribute("cy", plan.arrow[1]); circ.setAttribute("r", plan.r);
      cp.appendChild(circ); svg.appendChild(cp);
      const g = document.createElementNS(NS, "g"); g.setAttribute("clip-path", `url(#${id})`);
      outlines.forEach((o) => g.appendChild(o.cloneNode(true)));
      const pop = document.createElementNS(NS, "g");
      pop.style.transformOrigin = `${plan.arrow[0]}px ${plan.arrow[1]}px`;
      pop.style.transformBox = "view-box";
      pop.appendChild(g); svg.appendChild(pop);
      tip = pop;
      outlines.forEach((o) => (o.style.opacity = "0"));
    } else {
      outlines.forEach((o) => (o.style.opacity = "0")); // unknown outlined piece: fades in at the end
    }
    steps.forEach((s) => {
      s.len = s.path.getTotalLength();
      s.path.style.strokeDasharray = `${s.len} ${s.len}`;
      s.path.style.strokeDashoffset = String(s.len);
    });
    if (tip) tip.style.transform = "scale(0)";
    svg.style.visibility = "";
    img.replaceWith(svg);
    return { svg, play: async () => {
      for (const s of steps) {
        await tween(Math.max(260, Math.min(700, s.len * 1.1)), (t) => (s.path.style.strokeDashoffset = String(s.len * (1 - t))));
      }
      if (tip) {
        await new Promise((done) => {
          const sp = new Spring(0, (p) => (tip.style.transform = `scale(${Math.max(0, p)})`), { k: 420, c: 18, m: 0.7 });
          sp.set(1); setTimeout(done, 450);
        });
        // swap to the exact artwork
        outlines.forEach((o) => (o.style.opacity = "1"));
        steps.filter((s) => s.temp).forEach((s) => s.path.remove());
        tip.remove();
      } else {
        outlines.forEach((o) => { o.style.transition = "opacity .3s"; o.style.opacity = "1"; });
      }
    } };
  }
  const doodles = $$("img.doodle, img.m-doodle, img.m-spiral-svg");
  const dio = "IntersectionObserver" in window && !reduceMotion ? new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { en.target.__in && en.target.__in(); dio.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -12% 0px" }) : null;
  if (dio) {
    let loopIndex = 0;
    doodles.forEach((el) => {
      const name = (el.getAttribute("src") || "").split("/").pop().replace(".svg", "");
      if (DRAWN.has(name)) {
        const delay = /^loop/.test(name) ? 330 * loopIndex++ : 0;
        el.style.visibility = "hidden"; // no flash of the finished drawing before it is drawn
        inlineDoodle(el, name).then(({ svg, play }) => {
          svg.__in = () => setTimeout(play, delay);
          dio.observe(svg);
        }).catch(() => (el.style.visibility = ""));
        return;
      }
      // faces (and anything else): pop in like a stamp
      const rot = (Math.random() * 2 - 1) * 14;
      const base = el.style.transform || "";
      el.style.opacity = "0";
      const sp = new Spring(0, (p) => {
        el.style.transform = `${base} scale(${Math.max(0, p)}) rotate(${(1 - p) * rot}deg)`;
        el.style.opacity = String(Math.min(1, Math.max(0, p * 3)));
      });
      el.__in = () => setTimeout(() => sp.set(1), 80);
      dio.observe(el);
    });
  }

  // ------------------------------------------------------------------ videos: play only when visible
  const vids = $$("video");
  vids.forEach((v) => { v.muted = true; v.playsInline = true; });
  if ("IntersectionObserver" in window) {
    const vio = new IntersectionObserver((ents) => ents.forEach((en) => {
      const v = en.target; en.isIntersecting ? v.play().catch(() => {}) : v.pause();
    }), { threshold: 0.05 });
    vids.forEach((v) => vio.observe(v));
  }

  // ------------------------------------------------------------------ back to top
  const top = $(".to-top");
  if (top) {
    const anchor = firstShown("[data-top-after]");
    const s = new Spring(0, (p) => {
      top.style.opacity = Math.min(1, Math.max(0, p));
      top.style.transform = `translateY(${(1 - p) * 60}px)`;
    });
    let shown = false;
    const check = () => {
      const limit = anchor ? (anchor.getBoundingClientRect().bottom + scrollY) : 220 * Z;
      const want = scrollY > limit;
      if (want !== shown) { shown = want; top.classList.toggle("show", want); s.set(want ? 1 : 0); }
    };
    addEventListener("scroll", check, { passive: true }); check();
    top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
    coil(top.firstElementChild, "up", null, 6);
  }

  // ------------------------------------------------------------------ arrow buttons: compress, then spring
  // Press squashes the arrow back toward its tail like a coil; letting go releases it, so it shoots
  // forward the way it points, stretches a touch and settles on the site spring.
  function coil(art, dir, onRelease, nudge = 4) {
    if (!art) return;
    const up = dir === "up";
    const right = dir === "right";
    art.style.transformOrigin = up ? "50% 100%" : right ? "0% 50%" : "100% 50%"; // the tail end stays put while it squashes
    const host = art.parentElement;
    let p = 0, h = 0;
    const draw = () => {
      // p < 0: squashed along its length; p > 0: launched forward and stretched. h: hover lean.
      const along = p < 0 ? 1 + 0.38 * p : 1 + 0.12 * p;
      const across = p < 0 ? 1 - 0.18 * p : 1 - 0.04 * p;
      const move = (p > 0 ? 10 * p : 0) + h;
      art.style.transform = up
        ? `translateY(${-move}px) scale(${across}, ${along})`
        : `translateX(${right ? move : -move}px) scale(${along}, ${across})`;
    };
    const sp = new Spring(0, (v) => { p = v; draw(); }, { k: 380, c: 14, m: 0.7 });
    const hv = new Spring(0, (v) => { h = v; draw(); });
    host.addEventListener("mouseenter", () => hv.set(nudge));
    host.addEventListener("mouseleave", () => hv.set(0));
    let pressed = false;
    const press = () => { pressed = true; sp.set(-1); };
    const release = () => { if (!pressed) return; pressed = false; sp.v = 26; sp.set(0); };
    host.addEventListener("pointerdown", (e) => { if (e.button === 0) press(); });
    host.addEventListener("pointerup", release);
    host.addEventListener("pointerleave", () => { if (pressed) { pressed = false; sp.set(0); } });
    host.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { press(); setTimeout(release, 110); } });
    if (onRelease) host.addEventListener("click", onRelease);
  }
  carousels.forEach(([art, dir]) => coil(art, dir, null, 3));
  $$("a.back, a.m-back").forEach((a) => {
    coil(a.firstElementChild, "left", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduceMotion) return;
      e.preventDefault();
      setTimeout(() => (location.href = a.href), 260); // let the spring play before the page changes
    });
  });

  // ------------------------------------------------------------------ case study contents: dot follows the section you're reading
  const toc = $(".toc");
  if (toc) {
    const items = $$("a", toc);
    const dot = $(".toc-dot", toc);
    const secs = items.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
    const ty = (i) => items[i].offsetTop + 5;
    const s = new Spring(ty(0), (y) => (dot.style.transform = `translateY(${y}px)`));
    let cur = -1;
    const spy = () => {
      const line = innerHeight * 0.35;
      let idx = 0;
      secs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= line) idx = i; });
      if (idx !== cur) {
        cur = idx; s.set(ty(idx));
        items.forEach((a, i) => a.classList.toggle("on", i === idx));
      }
    };
    addEventListener("scroll", spy, { passive: true }); spy();
    items.forEach((a, i) => a.addEventListener("click", (e) => {
      if (mode !== "ball") return;
      e.preventDefault();
      const y = secs[i].getBoundingClientRect().top + scrollY - (155 - (parseFloat(getComputedStyle(document.querySelector(".page")).getPropertyValue("--shift")) || 0)) * Z;
      scrollTo({ top: y, behavior: "smooth" });
    }));
  }

  // ------------------------------------------------------------------ cursor, coming soon, stamps
  let mode = "ball"; // ball | smile | frown
  const SOON = "[data-soon]";
  const stamps = document.createElement("div");
  stamps.className = "stamps";
  document.body.appendChild(stamps);

  function addStamp(kind, pageX, pageY, save = true) {
    const f = FACE[kind];
    const el = document.createElement("div");
    el.className = "stamp";
    el.style.cssText = `left:${pageX}px;top:${pageY}px;width:${f.w * SZ()}px;height:${f.h * SZ()}px`;
    el.innerHTML = f.svg;
    stamps.appendChild(el);
    const rot = -14;
    const s = new Spring(0, (p) => (el.style.transform = `translate(-50%,-50%) scale(${Math.max(0, p)}) rotate(${(1 - p) * rot}deg)`));
    s.set(1);
    if (save) saveStamp(kind, pageX, pageY);
    return el;
  }

  // ------------------------------------------------------------------ saved stamps
  // Every stamp a visitor leaves is sent to /api/stamps (anonymous: just the face and where it landed).
  // Erin sees them all by opening any page with #stamps=<her key> on the end of the address.
  const ROUTE = location.pathname.replace(/\/index(\.html)?$/, "").replace(/\/+$/, "") || "/";
  const layout = () => (isM() ? "m" : "d");
  // desktop: position on the 1512px design canvas; phone: x on a 390px-wide screen, y in page px
  function toDesign(px, py) {
    if (isM()) return [px / innerWidth * 390, py];
    const P = firstShown(".page").getBoundingClientRect();
    return [(px - P.left - scrollX) / Z, (py - P.top - scrollY) / Z];
  }
  function fromDesign(x, y) {
    if (isM()) return [x / 390 * innerWidth, y];
    const P = firstShown(".page").getBoundingClientRect();
    return [P.left + scrollX + x * Z, P.top + scrollY + y * Z];
  }
  function saveStamp(kind, px, py) {
    if (!firstShown(isM() ? ".m" : ".page")) return;
    const [x, y] = toDesign(px, py);
    fetch("/api/stamps", {
      method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ p: ROUTE, l: layout(), k: kind, x: Math.round(x), y: Math.round(y) }),
    }).catch(() => {});
  }
  const viewKey = (location.hash.match(/[#&]stamps=([^&]+)/) || [])[1];
  if (viewKey) {
    fetch(`/api/stamps?p=${encodeURIComponent(ROUTE)}`, { headers: { "X-Stamps-Key": decodeURIComponent(viewKey) } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(({ stamps }) => {
        const mine = stamps.filter((s) => s.l === layout());
        mine.forEach((s, i) => setTimeout(() => addStamp(s.k, ...fromDesign(s.x, s.y), false), Math.min(i * 40, 2000)));
        const tag = document.createElement("div");
        tag.className = "pop stamp-count";
        tag.textContent = `${mine.length} stamp${mine.length === 1 ? "" : "s"} left here`;
        document.body.appendChild(tag);
      })
      .catch((e) => console.warn("Couldn't load stamps:", e));
  }

  const picker = firstShown(".picker");
  const pickerBtns = picker ? $$("button", picker) : [];
  const pickerSprings = pickerBtns.map((b) => new Spring(b.dataset.mode === "ball" ? 1 : 0.35, (o) => (b.style.opacity = o)));
  function setMode(m) {
    mode = m;
    pickerBtns.forEach((b, i) => {
      b.setAttribute("aria-pressed", b.dataset.mode === m);
      pickerSprings[i].set(touch || b.dataset.mode === m ? 1 : 0.35);
    });
    cursorMode && cursorMode(m);
  }
  let cursorMode = null, cursorHide = () => {}, holding = false;

  if (!touch) {
    // --- desktop cursor ---
    root.classList.add("has-cursor");
    const cur = document.createElement("div");
    cur.className = "cursor";
    cur.innerHTML = `<div class="ball"><span>Coming soon!</span></div><div class="face"></div>`;
    document.body.appendChild(cur);
    const ball = $(".ball", cur), label = $("span", cur), face = $(".face", cur);

    // position follows the pointer 1:1 (no lag) so it's easy to control
    let cx = -100, cy = -100;
    const place = () => (cur.style.transform = `translate(${cx}px, ${cy}px)`);

    const BALL = 20; // cursor ball size (px)
    const bw = new Spring(BALL, (w) => (ball.style.width = w + "px"));
    const bh = new Spring(BALL, (h) => (ball.style.height = h + "px"));
    const bs = new Spring(1, (s) => (ball.style.transform = `translate(-50%,-50%) scale(${Math.max(0, s)})`));
    const tl = new Spring(0, (o) => { label.style.opacity = Math.max(0, Math.min(1, o)); label.style.transform = `translateY(${(1 - o) * 6}px)`; });
    const fs = new Spring(0, (s) => (face.style.transform = `translate(-50%,-50%) scale(${Math.max(0, s)})`));
    let soon = false, labelTimer;

    // the ball stretches into a pill that says `text` (null = back to a ball)
    function setSoon(text) {
      text = text || false;
      if (text === soon) return; soon = text;
      clearTimeout(labelTimer);
      if (text) { label.textContent = text; tl.set(0, { instant: true }); bw.set(label.scrollWidth + 16); bh.set(BALL); labelTimer = setTimeout(() => tl.set(1), 90); }
      else { tl.set(0, { instant: true }); bw.set(BALL); bh.set(BALL); }
    }
    cursorHide = (hide) => bs.set(hide ? 0 : 1);
    cursorMode = (m) => {
      if (m === "ball") { fs.set(0); bs.set(1); }
      else {
        setSoon(false);
        const f = FACE[m];
        face.innerHTML = f.svg; face.style.width = f.w * Z + "px"; face.style.height = f.h * Z + "px";
        bs.set(0); fs.set(0, { instant: true }); fs.set(1);
      }
    };

    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      cx = e.clientX; cy = e.clientY; place();
      cur.classList.add("on");
      setSoon(mode !== "ball" || holding ? null
        : e.target.closest?.(SOON) ? "Coming soon!"
        : e.target.closest?.("[data-hold]") ? "Hold to look" : null);
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => cur.classList.remove("on"));
    addEventListener("blur", () => cur.classList.remove("on"));

    // stamping: press prints one, dragging keeps printing a trail along the path (gaps filled on fast moves)
    let inkDown = false, lastX = 0, lastY = 0;
    const GAP = () => 30 * SZ(); // stamps a little closer than their own width, so a drag reads as a chain
    addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.button !== 0 || mode === "ball" || e.target.closest?.(".picker")) return;
      e.preventDefault(); // no text selection / image drag while printing
      inkDown = true; lastX = e.pageX; lastY = e.pageY;
      addStamp(mode, lastX, lastY);
    }, true);
    addEventListener("pointermove", (e) => {
      if (!inkDown || mode === "ball") return;
      const gap = GAP();
      let dx = e.pageX - lastX, dy = e.pageY - lastY, dist = Math.hypot(dx, dy);
      while (dist >= gap) {
        lastX += (dx / dist) * gap; lastY += (dy / dist) * gap;
        addStamp(mode, lastX, lastY);
        dx = e.pageX - lastX; dy = e.pageY - lastY; dist = Math.hypot(dx, dy);
      }
    }, { passive: true });
    const lift = () => (inkDown = false);
    addEventListener("pointerup", lift); addEventListener("pointercancel", lift); addEventListener("blur", lift);
    addEventListener("click", (e) => {
      if (e.target.closest?.(".picker")) return;
      if (mode !== "ball") { e.preventDefault(); e.stopPropagation(); return; } // already printed on press
      if (e.target.closest?.(SOON)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMode("ball"); });

    // press feedback: ball squishes a little
    addEventListener("pointerdown", () => mode === "ball" && !soon && bs.set(0.82));
    addEventListener("pointerup", () => mode === "ball" && !holding && bs.set(1));

    pickerBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  } else {
    // --- touch: tap an unfinished case study -> pill pops up where you tapped ---
    let popEl = null, popTimer;
    addEventListener("click", (e) => {
      const card = e.target.closest?.(SOON);
      if (!card) return;
      e.preventDefault(); e.stopPropagation();
      if (popEl) popEl.remove();
      popEl = document.createElement("div");
      popEl.className = "pop"; popEl.textContent = "Coming soon!";
      popEl.style.left = e.clientX + "px"; popEl.style.top = e.clientY + "px";
      document.body.appendChild(popEl);
      const el = popEl;
      const s = new Spring(0, (p) => (el.style.transform = `translate(-50%, calc(-50% - ${p * 40}px)) scale(${Math.max(0, p)})`));
      s.set(1);
      clearTimeout(popTimer);
      popTimer = setTimeout(() => { s.set(0); setTimeout(() => el.remove(), 400); }, 1400);
    }, true);

    // --- touch: drag a face out of the picker and drop it ---
    pickerBtns.forEach((b) => {
      if (b.dataset.mode === "ball") { b.style.display = "none"; return; }
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const kind = b.dataset.mode, f = FACE[kind];
        const ghost = document.createElement("div");
        ghost.className = "stamp";
        ghost.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:${f.w * SZ() * 1.25}px;height:${f.h * SZ() * 1.25}px;z-index:9999`;
        ghost.innerHTML = f.svg;
        document.body.appendChild(ghost);
        const gs = new Spring(0, (p) => (ghost.style.transform = `translate(-50%,-50%) scale(${Math.max(0, p)})`)); gs.set(1);
        const move = (ev) => { ev.preventDefault(); ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; };
        const up = (ev) => {
          removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
          ghost.remove();
          if (ev.type === "pointerup") addStamp(kind, ev.clientX + scrollX, ev.clientY + scrollY);
        };
        addEventListener("pointermove", move, { passive: false });
        addEventListener("pointerup", up); addEventListener("pointercancel", up);
      });
    });
  }
  if (picker) setMode("ball");

  // ------------------------------------------------------------------ Play: press & hold a piece to see it big
  const holdables = $$("[data-hold]");
  if (holdables.length) {
    const veil = document.createElement("div");
    veil.className = "hold-veil";
    document.body.appendChild(veil);
    let big = null, src = null, sp = null, timer = 0, startX = 0, startY = 0;

    const open = (box) => {
      const img = $("img", box), r = box.getBoundingClientRect();
      const nw = img.naturalWidth || r.width, nh = img.naturalHeight || r.height;
      const fit = Math.min((innerWidth * 0.88) / nw, (innerHeight * 0.88) / nh);
      const w = nw * fit, h = nh * fit;
      big = img.cloneNode(); big.removeAttribute("loading"); big.className = "hold-big";
      big.style.cssText = `left:${(innerWidth - w) / 2}px;top:${(innerHeight - h) / 2}px;width:${w}px;height:${h}px`;
      document.body.appendChild(big);
      src = box; box.style.visibility = "hidden";
      holding = true; cursorHide(true);
      // spring from the thumbnail's spot to the middle of the screen
      const sx = r.width / w, sy = r.height / h;
      const dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2;
      const el = big;
      sp = new Spring(0, (p) => {
        const q = Math.max(0, p);
        el.style.transform = `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${sx + (1 - sx) * p}, ${sy + (1 - sy) * p})`;
        el.style.clipPath = `inset(0 round ${8 * (1 - Math.min(1, q))}px)`;
        veil.style.opacity = Math.min(1, q);
      });
      sp.set(1);
    };
    const close = () => {
      clearTimeout(timer); timer = 0;
      if (!big) return;
      const el = big, box = src, s = sp;
      big = null; src = null; sp = null; holding = false; cursorHide(false);
      s.onUpdate = ((f) => (p) => { f(p); if (Math.abs(p) < 0.02 && s.target === 0) { el.remove(); box.style.visibility = ""; } })(s.onUpdate);
      s.set(0);
    };
    // phone: a tap opens the piece and the next tap anywhere closes it. Mouse: press & hold, as before.
    let tapOpen = false;
    const tapMode = (e) => e.pointerType === "touch" || isM();
    holdables.forEach((box) => {
      box.addEventListener("contextmenu", (e) => e.preventDefault());
      box.addEventListener("pointerdown", (e) => {
        if (mode !== "ball" || e.button > 0 || tapMode(e)) return;
        startX = e.clientX; startY = e.clientY;
        clearTimeout(timer);
        timer = setTimeout(() => open(box), 140);
      });
      box.addEventListener("click", (e) => {
        if (big || !(isM() || matchMedia("(hover: none)").matches)) return;
        e.preventDefault(); e.stopPropagation();
        open(box); setTimeout(() => (tapOpen = true), 0);
      });
    });
    addEventListener("click", () => { if (tapOpen && big) { tapOpen = false; close(); } });
    addEventListener("pointermove", (e) => {
      // a finger that moves before the hold kicks in is scrolling, not holding
      if (timer && !big && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) { clearTimeout(timer); timer = 0; }
    }, { passive: true });
    addEventListener("touchmove", (e) => { if (big) e.preventDefault(); }, { passive: false });
    ["pointerup", "pointercancel", "blur"].forEach((t) => addEventListener(t, () => { if (!tapOpen) close(); }));
    addEventListener("keydown", (e) => { if (e.key === "Escape") { tapOpen = false; close(); } });
  }

  // hover lift on picker options
  pickerBtns.forEach((b) => {
    const s = new Spring(0, (y) => (b.style.transform = `translateY(${y}px) scale(${1 + -y * 0.03})`));
    b.addEventListener("mouseenter", () => s.set(-3));
    b.addEventListener("mouseleave", () => s.set(0));
  });
})();
