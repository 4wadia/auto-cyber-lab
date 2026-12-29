/* AutoCyberLab: interactive logic and spring motion (WWDC 2018 Designing Fluid Interfaces) */
(function () {
  "use strict";

  const DATA = window.ACL_DATA;
  const LIB = window.ACL_LIBRARY;
  const LS = {
    roadmap: "acl_roadmap_done_v1",
    notes: "acl_notes_v1",
    tara: "acl_tara_v1",
    bestScore: "acl_best_quiz_v1",
    theme: "acl_theme_v1",
  };
  const VIEW_TITLES = {
    dashboard: "Overview",
    roadmap: "Roadmap",
    library: "Library",
    notes: "Notes",
    "uds-lab": "UDS Simulator",
    "can-lab": "CAN Decoder",
    "tara-lab": "TARA Builder",
    practice: "Quiz & Cards",
    portfolio: "Profile",
  };

  /* ---------- Theme Toggle (System / Light / Dark) ---------- */
  const THEME_MODES = ["system", "light", "dark"];
  const THEME_LABELS = { system: "System", light: "Light", dark: "Dark" };
  const THEME_ICONS = {
    system: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17V3.5Z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2M12 19.5v2M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42M2.5 12h2M19.5 12h2M5.28 18.72l1.42-1.42M17.3 6.7l1.42-1.42" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M20.5 13.8A8.5 8.5 0 1 1 10.2 3.5a6.8 6.8 0 0 0 10.3 10.3Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  };

  function applyTheme(mode) {
    const clean = THEME_MODES.includes(mode) ? mode : "system";
    if (clean === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", clean);
    try { localStorage.setItem(LS.theme, clean); } catch {}
    const lbl = document.getElementById("themeLabel");
    const ico = document.getElementById("themeIcon");
    if (lbl) lbl.textContent = THEME_LABELS[clean];
    if (ico) ico.innerHTML = THEME_ICONS[clean];
  }

  /* ---------- Fluid Spring Physics Engine (velocity-preserving & interruptible) ---------- */
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Subtle haptic pulse on supported touch devices (Android Chrome; safe no-op elsewhere)
  function haptic(ms = 8) {
    if (!prefersReducedMotion() && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  // Apple's exact exponential-decay momentum projection (WWDC 2018)
  function projectMomentum(velocityPxPerSec, decelerationRate = 0.998) {
    return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
  }

  // Progressive rubber-banding past soft boundaries
  function rubberband(overshoot, dimension, constant = 0.55) {
    return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
  }

  function createSpring({ value = 0, dampingRatio = 1.0, response = 0.35, onUpdate, onRest }) {
    let x = value;
    let v = 0;
    let target = value;
    let raf = null;
    let lastTs = 0;

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.064);
      lastTs = ts;

      const omega = (2 * Math.PI) / Math.max(response, 0.08);
      const stiffness = omega * omega;
      const damping = 2 * dampingRatio * omega;
      const force = -stiffness * (x - target) - damping * v;
      v += force * dt;
      x += v * dt;

      if (Math.abs(v) < 0.05 && Math.abs(x - target) < 0.05) {
        x = target;
        v = 0;
        raf = null;
        lastTs = 0;
        onUpdate(x);
        if (onRest) onRest(x);
        return;
      }
      onUpdate(x);
      raf = requestAnimationFrame(tick);
    }

    return {
      get: () => x,
      getVelocity: () => v,
      jump(nextVal) {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        lastTs = 0;
        x = nextVal;
        target = nextVal;
        v = 0;
        onUpdate(x);
      },
      to(nextTarget, { velocity, dampingRatio: dr, response: resp } = {}) {
        if (dr !== undefined) dampingRatio = dr;
        if (resp !== undefined) response = resp;
        target = nextTarget;
        if (velocity !== undefined) v = velocity;
        if (prefersReducedMotion()) {
          this.jump(nextTarget);
          if (onRest) onRest(nextTarget);
          return;
        }
        if (!raf) {
          lastTs = 0;
          raf = requestAnimationFrame(tick);
        }
      },
      stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        lastTs = 0;
      },
    };
  }

  /* ---------- Utilities ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      toast("Storage full or blocked in this browser.");
    }
  }
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function safeUrl(url) {
    try {
      const u = new URL(String(url));
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
    } catch {
      return "";
    }
  }
  function formatInlineCode(str) {
    return escapeHtml(str)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function hex(num, width = 2) {
    return num.toString(16).toUpperCase().padStart(width, "0");
  }
  function bytesToHex(arr) {
    return arr.map((b) => hex(b & 0xff, 2)).join(" ");
  }
  function downloadText(filename, content, mime = "text/plain") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Sliding Segmented Controls (critically damped spring, transform-only) ---------- */
  const segControllers = [];
  function setupSegmented(container) {
    const thumb = $(".seg-thumb", container);
    const buttons = $$("button", container);
    if (!thumb || !buttons.length) return null;

    const xSpring = createSpring({
      value: 0,
      dampingRatio: 1.0,
      response: 0.28,
      onUpdate: (x) => { thumb.style.transform = `translateX(${x}px)`; },
    });

    function sync(instant = false) {
      const active = buttons.find((b) => b.getAttribute("aria-pressed") === "true") || buttons[0];
      const left = active.offsetLeft - 3;
      const width = active.offsetWidth;
      if (!width) return;
      thumb.style.width = `${width}px`;
      if (instant) xSpring.jump(left);
      else xSpring.to(left);
    }

    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        haptic(6);
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        sync(false);
      })
    );

    const ctrl = { sync };
    segControllers.push(ctrl);
    return ctrl;
  }

  /* ---------- Animated Sidebar & Mobile Tab Bar Pill Indicators (transform-only) ---------- */
  function createNavPill(containerSelector, pillSelector, itemSelector, axis) {
    const nav = $(containerSelector);
    const pill = $(pillSelector);
    if (!nav || !pill) return { sync: () => {} };

    const posSpring = createSpring({
      value: 0,
      dampingRatio: 1.0,
      response: 0.3,
      onUpdate: (p) => {
        pill.style.transform = axis === "y" ? `translateY(${p}px)` : `translateX(${p}px)`;
      },
    });

    function sync(instant = false) {
      const active = $(`${itemSelector}[aria-current="page"]`, nav);
      if (!active) { pill.style.opacity = "0"; return; }
      const pos = axis === "y" ? active.offsetTop : active.offsetLeft;
      const size = axis === "y" ? active.offsetHeight : active.offsetWidth;
      if (!size) return;
      pill.style.opacity = "1";
      if (axis === "y") pill.style.height = `${size}px`;
      else pill.style.width = `${size}px`;
      if (instant) posSpring.jump(pos);
      else posSpring.to(pos);
    }
    return { sync };
  }

  const sidebarPillCtrl = createNavPill("#sidebarNav", "#sidebarPill", ".sidebar-item", "y");
  const tabbarPillCtrl = createNavPill("#mobileTabbar", "#tabbarPill", ".tab", "x");

  /* ---------- Hairline Isometric ECU Figure (single-stroke, pointer-reactive) ---------- */
  (function initHairlineEcu() {
    const stage = $("#ecuStage");
    const svg = $("#ecuSvg");
    const lbl = $("#ecuReadoutLabel");
    const val = $("#ecuReadoutValue");
    if (!stage || !svg) return;

    const layers = [
      { id: "hsm", name: "HSM / Secure Boot", spec: "Root of Trust, ECDSA", zBase: 0, color: false },
      { id: "mcu", name: "MCU / AUTOSAR Core", spec: "C/C++, CSM, SecOC, IdsM", zBase: 28, color: false },
      { id: "can", name: "UDS / CAN Interface", spec: "ISO 14229, 0x27 lockout", zBase: 56, color: false },
    ];
    let pointerNorm = 0; // -1..1
    let activeIdx = -1;
    const springs = layers.map((_, i) =>
      createSpring({ value: i === 2 ? 4 : 0, dampingRatio: 0.9, response: 0.34, onUpdate: draw })
    );

    function iso(x, y, z) {
      return [180 + (x - y) * 0.866, 158 + (x + y) * 0.46 - z];
    }

    function slabPath(w, h, z, thick) {
      const top = [iso(-w, -h, z), iso(w, -h, z), iso(w, h, z), iso(-w, h, z)];
      const bot = [iso(w, -h, z - thick), iso(w, h, z - thick), iso(-w, h, z - thick)];
      const f = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
      return {
        top: `M${f(top[0])} L${f(top[1])} L${f(top[2])} L${f(top[3])} Z`,
        side: `M${f(top[1])} L${f(bot[0])} L${f(bot[1])} L${f(bot[2])} L${f(top[3])}`,
        crease: `M${f(top[2])} L${f(bot[1])}`,
      };
    }

    function draw() {
      const parts = [];
      layers.forEach((layer, i) => {
        const lift = springs[i].get();
        const z = layer.zBase + lift + (activeIdx === i ? 12 : 0) + (i - 1) * pointerNorm * 3;
        const p = slabPath(88, 60, z, 11);
        const hi = activeIdx === i || (activeIdx === -1 && i === 2);
        const stroke = hi ? "var(--hl-hi)" : "var(--hl-sil)";
        const sw = hi ? "1.65" : "1.15";
        parts.push(`<path d="${p.side}" stroke="var(--hl-crease)" stroke-width="1" stroke-linejoin="round"/>`);
        parts.push(`<path d="${p.crease}" stroke="var(--hl-crease)" stroke-width="1"/>`);
        parts.push(`<path d="${p.top}" fill="var(--surface)" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`);
        // Minimal pin ticks along front edge (geometry only, zero text labels inside drawing)
        if (i === 2) {
          for (let k = -60; k <= 60; k += 24) {
            const a = iso(k, 60, z);
            const b = iso(k, 74, z - 2);
            parts.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${hi ? "var(--hl-hi)" : "var(--hl-sil)"}" stroke-width="1.2" stroke-linecap="round"/>`);
          }
          // Subtle inner die outline
          const d = slabPath(38, 26, z + 0.5, 0);
          parts.push(`<path d="${d.top}" stroke="${hi ? "var(--hl-hi)" : "var(--hl-crease)"}" stroke-width="1" stroke-linejoin="round"/>`);
        }
      });
      svg.innerHTML = parts.join("");
    }

    function updateFromClientY(clientY) {
      const r = stage.getBoundingClientRect();
      const rel = Math.max(0, Math.min(1, (clientY - r.top) / Math.max(r.height, 1)));
      pointerNorm = (rel - 0.5) * 2;
      const idx = rel < 0.36 ? 2 : rel < 0.68 ? 1 : 0;
      if (idx !== activeIdx) {
        activeIdx = idx;
        lbl.textContent = layers[idx].name;
        val.textContent = layers[idx].spec;
      }
      springs.forEach((sp, i) => sp.to(i === idx ? 10 : 0));
    }

    stage.addEventListener("pointermove", (e) => updateFromClientY(e.clientY));
    stage.addEventListener("pointerdown", (e) => updateFromClientY(e.clientY));
    stage.addEventListener("pointerleave", () => {
      activeIdx = -1;
      pointerNorm = 0;
      lbl.textContent = "Move over the ECU layers";
      val.textContent = "ISO 14229 / 21434";
      springs.forEach((sp, i) => sp.to(i === 2 ? 4 : 0));
    });
    draw();
  })();

  $$(".segmented").forEach(setupSegmented);
  window.addEventListener("resize", () => {
    segControllers.forEach((c) => c.sync(true));
    sidebarPillCtrl.sync(true);
    tabbarPillCtrl.sync(true);
  });

  /* ---------- Navigation & Collapsible Sidebar ---------- */
  function showView(viewId) {
    const viewEl = document.getElementById(`view-${viewId}`);
    $$(".view").forEach((v) => v.classList.toggle("active", v === viewEl));
    $$("[data-view]").forEach((b) => {
      if (b.dataset.view === viewId) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    $("#toolbarTitle").textContent = VIEW_TITLES[viewId] || "AutoCyberLab";
    if (viewId === "dashboard") renderDashboard();
    sidebarPillCtrl.sync(false);
    tabbarPillCtrl.sync(false);
    requestAnimationFrame(() => segControllers.forEach((c) => c.sync(true)));
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  $$("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => {
      haptic(7);
      showView(btn.dataset.view);
    })
  );
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-goto]");
    if (target) showView(target.dataset.goto);
  });

  $("#sidebarToggle").addEventListener("click", () => {
    const split = $("#appSplit");
    const collapsed = split.classList.toggle("sidebar-collapsed");
    $("#sidebarToggle").setAttribute("aria-expanded", String(!collapsed));
    setTimeout(() => segControllers.forEach((c) => c.sync(true)), 360);
  });

  $("#themeToggle").addEventListener("click", () => {
    const cur = localStorage.getItem(LS.theme) || "system";
    const next = THEME_MODES[(THEME_MODES.indexOf(cur) + 1) % THEME_MODES.length];
    applyTheme(next);
    toast(`Appearance: ${THEME_LABELS[next]}`);
  });

  /* ---------- Library (Detailed Guides + Books & Free Resources) ---------- */
  let libTab = "guides";
  $$("[data-lib-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      libTab = btn.dataset.libTab;
      $("#libGuidesPanel").classList.toggle("hidden", libTab !== "guides");
      $("#libBooksPanel").classList.toggle("hidden", libTab !== "books");
      renderLibrary();
    })
  );
  $("#libSearch").addEventListener("input", renderLibrary);
  $("#libCategory").addEventListener("change", renderLibrary);

  function renderTableHtml(tbl) {
    return `
      <div class="table-wrap mt-2">
        <table class="data-table">
          <thead><tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
          <tbody>${tbl.rows.map((r) => `<tr>${r.map((cell) => `<td>${formatInlineCode(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>`;
  }

  function renderLibrary() {
    const q = ($("#libSearch").value || "").trim().toLowerCase();
    const cat = $("#libCategory").value;

    const guides = LIB.guides.filter((g) => {
      const okCat = cat === "all" || g.category === cat;
      const hay = (g.title + " " + g.summary + " " + g.category + " " + JSON.stringify(g.sections)).toLowerCase();
      return okCat && (!q || hay.includes(q));
    });

    $("#libGuidesPanel").innerHTML = guides.length
      ? guides
          .map(
            (g, idx) => `
        <details class="card guide-card" ${idx === 0 && !q ? "open" : ""}>
          <summary>
            <div>
              <div class="btn-row">
                <span class="topic-pill">${escapeHtml(g.category)}</span>
                <span class="t-caption-1 t-secondary">${escapeHtml(g.level)}</span>
              </div>
              <h2 class="t-title-3 mt-2">${escapeHtml(g.title)}</h2>
              <p class="t-subhead t-secondary mt-1">${escapeHtml(g.summary)}</p>
            </div>
            <span class="guide-chev" aria-hidden="true">›</span>
          </summary>
          <div class="guide-body">
            ${g.sections
              .map(
                (s) => `
              <div class="guide-section">
                <h4>${escapeHtml(s.heading)}</h4>
                ${s.text ? `<p>${formatInlineCode(s.text)}</p>` : ""}
                ${s.table ? renderTableHtml(s.table) : ""}
                ${s.code ? `<pre>${escapeHtml(s.code)}</pre>` : ""}
              </div>`
              )
              .join("")}
            ${
              g.questions && g.questions.length
                ? `<div class="guide-q-box">
                    <div class="t-caption-1 t-accent uppercase-track">Interview Questions to Practice</div>
                    <ul>${g.questions.map((qq) => `<li>${formatInlineCode(qq)}</li>`).join("")}</ul>
                  </div>`
                : ""
            }
            ${
              g.deepLinks && g.deepLinks.length
                ? `<div class="guide-links">
                    <div class="t-caption-1 t-secondary uppercase-track">Go deeper (free links)</div>
                    <ul>${g.deepLinks
                      .filter((l) => safeUrl(l.url))
                      .map((l) => `<li><a href="${escapeHtml(safeUrl(l.url))}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a><span class="t-secondary">: ${escapeHtml(l.note)}</span></li>`)
                      .join("")}</ul>
                  </div>`
                : ""
            }
          </div>
        </details>`
          )
          .join("")
      : `<div class="card t-secondary">No guides match your search.</div>`;

    const books = LIB.books.filter((b) => {
      const hay = (b.title + " " + b.author + " " + b.category + " " + b.why + " " + b.tag).toLowerCase();
      return !q || hay.includes(q);
    });

    $("#libBooksPanel").innerHTML = books.length
      ? books
          .map(
            (b) => `
        <div class="card book-card">
          <div class="book-meta">
            <span class="topic-pill">${escapeHtml(b.category)}</span>
            <span class="t-caption-1 t-secondary mono">${escapeHtml(b.tag)}</span>
          </div>
          <h3 class="t-headline">${escapeHtml(b.title)}</h3>
          <div class="t-footnote t-secondary">by ${escapeHtml(b.author)}</div>
          <p class="t-subhead">${escapeHtml(b.why)}</p>
          <div class="book-footer">
            ${safeUrl(b.url) ? `<a class="btn btn--tinted btn--compact" href="${escapeHtml(safeUrl(b.url))}" target="_blank" rel="noopener">Open resource</a>` : `<span class="t-caption-1 t-secondary">Print / O'Reilly / library</span>`}
          </div>
        </div>`
          )
          .join("")
      : `<div class="card t-secondary">No books or resources match your search.</div>`;
  }

  /* ---------- Dashboard ---------- */
  function getRoadmapProgress() {
    const done = loadJSON(LS.roadmap, {});
    const allIds = DATA.roadmap.flatMap((p) => p.items.map((i) => i.id));
    const count = allIds.filter((id) => done[id]).length;
    return { done: count, total: allIds.length, pct: allIds.length ? Math.round((count / allIds.length) * 100) : 0 };
  }

  function renderDashboard() {
    const prog = getRoadmapProgress();
    const notes = loadJSON(LS.notes, DATA.defaultNotes);
    const tara = loadJSON(LS.tara, DATA.defaultTara);
    const best = Number(localStorage.getItem(LS.bestScore) || 0);

    $("#dashboardStats").innerHTML = `
      <div class="stat-tile"><div class="stat-val">${prog.pct}%</div><div class="stat-lbl">Roadmap (${prog.done}/${prog.total})</div></div>
      <div class="stat-tile"><div class="stat-val">${notes.length}</div><div class="stat-lbl">Saved Notes</div></div>
      <div class="stat-tile"><div class="stat-val">${tara.length}</div><div class="stat-lbl">TARA Threats</div></div>
      <div class="stat-tile"><div class="stat-val">${best}%</div><div class="stat-lbl">Best Quiz Score</div></div>
    `;

    $("#fourWeekPlan").innerHTML = DATA.fourWeekPlan
      .map(
        (w) => `
      <div class="tl-item">
        <div class="tl-week">${escapeHtml(w.week)}</div>
        <h4>${escapeHtml(w.title)}</h4>
        <p>${escapeHtml(w.desc)}</p>
      </div>`
      )
      .join("");
  }

  /* ---------- Roadmap ---------- */
  function renderRoadmap() {
    const doneMap = loadJSON(LS.roadmap, {});
    const prog = getRoadmapProgress();
    $("#roadmapPct").textContent = `${prog.pct}% (${prog.done}/${prog.total})`;
    $("#roadmapBar").style.transform = `scaleX(${prog.pct / 100})`;
    $("#roadmapProgressBar").setAttribute("aria-valuenow", String(prog.pct));

    $("#roadmapContainer").innerHTML = DATA.roadmap
      .map((phase) => {
        const pDone = phase.items.filter((i) => doneMap[i.id]).length;
        return `
        <div>
          <div class="phase-head">
            <div>
              <span class="t-caption-2 t-accent mono uppercase-track">${escapeHtml(phase.tag)}</span>
              <h2 class="t-title-3 mt-1">${escapeHtml(phase.title)}</h2>
            </div>
            <span class="t-footnote t-secondary mono">${pDone}/${phase.items.length}</span>
          </div>
          <div class="list">
            ${phase.items
              .map(
                (item) => `
              <label class="check-item ${doneMap[item.id] ? "done" : ""}">
                <input type="checkbox" data-rm-id="${escapeHtml(item.id)}" ${doneMap[item.id] ? "checked" : ""} />
                <div>
                  <div class="check-title">${escapeHtml(item.title)}</div>
                  <div class="check-desc">${escapeHtml(item.desc)}</div>
                </div>
              </label>`
              )
              .join("")}
          </div>
        </div>`;
      })
      .join("");

    $$("[data-rm-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const map = loadJSON(LS.roadmap, {});
        map[cb.dataset.rmId] = cb.checked;
        saveJSON(LS.roadmap, map);
        renderRoadmap();
      });
    });
  }

  $("#resetRoadmapBtn").addEventListener("click", () => {
    if (!confirm("Reset all roadmap checkmarks?")) return;
    localStorage.removeItem(LS.roadmap);
    renderRoadmap();
    toast("Roadmap checklist reset.");
  });

  /* ---------- Notes & Gesture-Driven Sheet ---------- */
  let editingNoteId = null;
  let sheetOpen = false;
  const sheetEl = $("#noteSheet");
  const sheetBackdrop = $("#noteSheetBackdrop");

  const sheetSpring = createSpring({
    value: window.innerHeight,
    dampingRatio: 0.9,
    response: 0.36,
    onUpdate: (y) => {
      sheetEl.style.transform = `translate(-50%, ${y}px)`;
    },
    onRest: () => {
      if (!sheetOpen) {
        sheetEl.hidden = true;
        sheetBackdrop.hidden = true;
      }
    },
  });

  function openNoteSheet(id = null) {
    editingNoteId = id;
    const form = $("#noteForm");
    if (id) {
      const n = loadJSON(LS.notes, DATA.defaultNotes).find((x) => x.id === id);
      if (!n) return;
      $("#noteSheetTitle").textContent = "Edit Note";
      $("#noteTitleInput").value = n.title;
      $("#noteTopicInput").value = n.topic;
      $("#noteUrlInput").value = n.url || "";
      $("#noteBodyInput").value = n.body;
    } else {
      $("#noteSheetTitle").textContent = "Add Note";
      form.reset();
    }

    sheetOpen = true;
    sheetEl.hidden = false;
    sheetBackdrop.hidden = false;
    const startH = Math.max(sheetEl.offsetHeight || 520, 480);
    sheetSpring.jump(startH);
    requestAnimationFrame(() => {
      sheetBackdrop.classList.add("open");
      sheetSpring.to(0, { dampingRatio: 0.95, response: 0.36 });
      setTimeout(() => $("#noteTitleInput").focus(), 140);
    });
  }

  function closeNoteSheet(releaseVelocity = 0) {
    sheetOpen = false;
    sheetBackdrop.classList.remove("open");
    const targetY = Math.max((sheetEl.offsetHeight || 540) + 60, window.innerHeight);
    sheetSpring.to(targetY, {
      velocity: releaseVelocity,
      dampingRatio: 1.0,
      response: 0.3,
    });
    if (prefersReducedMotion()) {
      sheetEl.hidden = true;
      sheetBackdrop.hidden = true;
    }
  }

  // 1:1 Pointer dragging with rubber-banding + momentum projection (grabber handle + sheet top when scrolled to 0)
  (function initSheetDrag() {
    const handle = $("#noteSheetHandle");
    let dragging = false;
    let startPointerY = 0;
    let startSheetY = 0;
    let history = [];

    function beginDrag(e) {
      if (!sheetOpen) return;
      dragging = true;
      sheetSpring.stop();
      startPointerY = e.clientY;
      startSheetY = sheetSpring.get();
      history = [{ y: e.clientY, t: performance.now() }];
    }

    handle.addEventListener("pointerdown", (e) => {
      beginDrag(e);
      if (dragging) handle.setPointerCapture(e.pointerId);
    });

    sheetEl.addEventListener("touchstart", (e) => {
      if (!sheetOpen || sheetEl.scrollTop > 0) return;
      const t = e.touches[0];
      if (!t || e.target.closest("input, textarea, select, button")) return;
      beginDrag({ clientY: t.clientY });
    }, { passive: true });

    sheetEl.addEventListener("touchmove", (e) => {
      if (!dragging || !e.touches[0]) return;
      const dy = e.touches[0].clientY - startPointerY;
      if (dy <= 0 && sheetEl.scrollTop > 0) { dragging = false; return; }
      const rawY = startSheetY + dy;
      const nextY = rawY < 0 ? rubberband(rawY, 260, 0.55) : rawY;
      sheetSpring.jump(nextY);
      const now = performance.now();
      history.push({ y: e.touches[0].clientY, t: now });
      if (history.length > 6) history.shift();
    }, { passive: true });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dy = e.clientY - startPointerY;
      const rawY = startSheetY + dy;
      const nextY = rawY < 0 ? rubberband(rawY, 260, 0.55) : rawY;
      sheetSpring.jump(nextY);

      const now = performance.now();
      history.push({ y: e.clientY, t: now });
      if (history.length > 6) history.shift();
    });

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      let vel = 0;
      if (history.length >= 2) {
        const first = history[0];
        const last = history[history.length - 1];
        const dt = (last.t - first.t) / 1000;
        if (dt > 0.005) vel = (last.y - first.y) / dt;
      }
      const currentY = sheetSpring.get();
      const projected = currentY + projectMomentum(vel, 0.99);
      const dismissThreshold = (sheetEl.offsetHeight || 500) * 0.3;
      if (projected > dismissThreshold || vel > 650) {
        haptic(8);
        closeNoteSheet(vel);
      } else {
        sheetSpring.to(0, { velocity: vel, dampingRatio: 0.85, response: 0.34 });
      }
    }

    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
    sheetEl.addEventListener("touchend", onEnd, { passive: true });
    sheetEl.addEventListener("touchcancel", onEnd, { passive: true });
  })();

  sheetBackdrop.addEventListener("click", () => closeNoteSheet());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sheetOpen) closeNoteSheet();
  });

  $$("[data-notes-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const isCustom = btn.dataset.notesTab === "custom";
      $("#notesCustomPanel").classList.toggle("hidden", !isCustom);
      $("#notesCheatsheetsPanel").classList.toggle("hidden", isCustom);
    });
  });

  function renderCheatsheets() {
    $("#cheatsheetsContainer").innerHTML = DATA.cheatsheets
      .map(
        (c) => `
      <div class="card cheat-body">
        <div class="card-head"><h3 class="t-headline">${escapeHtml(c.title)}</h3></div>
        <pre>${escapeHtml(c.content)}</pre>
      </div>`
      )
      .join("");
  }

  function renderNotes() {
    const notes = loadJSON(LS.notes, DATA.defaultNotes);
    const q = ($("#noteSearch").value || "").trim().toLowerCase();
    const topic = $("#noteTopicFilter").value;
    const filtered = notes.filter((n) => {
      const okTopic = topic === "all" || n.topic === topic;
      const okQ =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.topic.toLowerCase().includes(q);
      return okTopic && okQ;
    });

    if (!filtered.length) {
      $("#notesList").innerHTML = `<div class="card t-secondary">No matching notes. Click <strong>Add Note</strong> to save one.</div>`;
      return;
    }

    $("#notesList").innerHTML = filtered
      .map(
        (n) => `
      <div class="card note-card">
        <div class="card-head" style="margin-bottom:0">
          <span class="topic-pill">${escapeHtml(n.topic)}</span>
          <span class="t-caption-1 t-secondary mono">${escapeHtml(n.updated || "")}</span>
        </div>
        <h3 class="t-headline">${escapeHtml(n.title)}</h3>
        ${safeUrl(n.url) ? `<a class="t-footnote" href="${escapeHtml(safeUrl(n.url))}" target="_blank" rel="noopener">${escapeHtml(safeUrl(n.url))}</a>` : ""}
        <pre>${escapeHtml(n.body)}</pre>
        <div class="note-actions">
          <span>Saved locally</span>
          <div class="btn-row">
            <button class="btn btn--plain btn--compact" data-edit-note="${escapeHtml(n.id)}">Edit</button>
            <button class="btn btn--plain btn--compact" style="color:var(--crit-text)" data-del-note="${escapeHtml(n.id)}">Delete</button>
          </div>
        </div>
      </div>`
      )
      .join("");

    $$("[data-edit-note]").forEach((btn) =>
      btn.addEventListener("click", () => openNoteSheet(btn.dataset.editNote))
    );
    $$("[data-del-note]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const list = loadJSON(LS.notes, DATA.defaultNotes).filter((x) => x.id !== btn.dataset.delNote);
        saveJSON(LS.notes, list);
        renderNotes();
        toast("Note deleted.");
      })
    );
  }

  $("#toolbarQuickAdd").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    showView("notes");
    openNoteSheet(null);
  });
  $("#newNoteBtn").addEventListener("click", () => openNoteSheet(null));
  $("#cancelNoteBtn").addEventListener("click", () => closeNoteSheet());
  $("#noteSearch").addEventListener("input", renderNotes);
  $("#noteTopicFilter").addEventListener("change", renderNotes);

  $("#noteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const list = loadJSON(LS.notes, DATA.defaultNotes);
    const entry = {
      id: editingNoteId || `n-${Date.now()}`,
      title: $("#noteTitleInput").value.trim(),
      topic: $("#noteTopicInput").value,
      url: $("#noteUrlInput").value.trim(),
      body: $("#noteBodyInput").value.trim(),
      updated: new Date().toISOString().slice(0, 10),
    };
    const idx = list.findIndex((x) => x.id === entry.id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    saveJSON(LS.notes, list);
    closeNoteSheet();
    renderNotes();
    toast(editingNoteId ? "Note updated." : "Note saved.");
  });

  $("#exportNotesBtn").addEventListener("click", () => {
    downloadText("autocyberlab-notes.json", JSON.stringify(loadJSON(LS.notes, DATA.defaultNotes), null, 2), "application/json");
    toast("Exported notes JSON.");
  });

  $("#importNotesInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error("Expected array");
        saveJSON(LS.notes, parsed);
        renderNotes();
        toast(`Imported ${parsed.length} notes.`);
      } catch {
        toast("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  /* ---------- UDS (ISO 14229) Virtual ECU Simulator ---------- */
  const NRC_NAMES = {
    0x11: "serviceNotSupported",
    0x12: "subFunctionNotSupported",
    0x13: "incorrectMessageLengthOrInvalidFormat",
    0x22: "conditionsNotCorrect",
    0x24: "requestSequenceError",
    0x31: "requestOutOfRange",
    0x33: "securityAccessDenied",
    0x35: "invalidKey",
    0x36: "exceededNumberOfAttempts",
    0x37: "requiredTimeDelayNotExpired",
    0x7e: "subFunctionNotSupportedInActiveSession",
    0x7f: "serviceNotSupportedInActiveSession",
  };
  const XOR_SECRET = 0x5aa5;
  const ecu = {
    session: 0x01,
    unlocked: false,
    seed: null,
    attempts: 0,
    lockoutUntil: 0,
    lockoutCount: 0,
    hardened: true,
    vin: "WAZSAM2026IN00123",
    dtcs: ["01 33 08", "C0 73 00"],
  };
  const udsQuick = [
    { label: "10 01 Default", cmd: "10 01" },
    { label: "10 03 Extended", cmd: "10 03" },
    { label: "22 F1 90 VIN", cmd: "22 F1 90" },
    { label: "22 F1 87 Part#", cmd: "22 F1 87" },
    { label: "22 F1 95 SW Ver", cmd: "22 F1 95" },
    { label: "27 01 Seed", cmd: "27 01" },
    { label: "27 02 Bad Key", cmd: "27 02 00 00" },
    { label: "2E F1 90 WriteVIN", cmd: "2E F1 90 57 41 5A 53 41 4D" },
    { label: "19 02 FF DTCs", cmd: "19 02 FF" },
    { label: "14 FF FF FF Clear", cmd: "14 FF FF FF" },
    { label: "31 01 FF 00 Routine", cmd: "31 01 FF 00" },
    { label: "3E 00 Present", cmd: "3E 00" },
  ];

  function sessionName(s) {
    return s === 0x01 ? "Default (0x01)" : s === 0x02 ? "Programming (0x02)" : "Extended (0x03)";
  }

  function renderEcuState() {
    const lockedRemaining = Math.max(0, Math.ceil((ecu.lockoutUntil - Date.now()) / 1000));
    $("#ecuStateGrid").innerHTML = `
      <div class="state-tile"><div class="state-k">Session</div><div class="state-v">${sessionName(ecu.session)}</div></div>
      <div class="state-tile"><div class="state-k">SecurityAccess</div><div class="state-v ${ecu.unlocked ? "ok" : "warn"}">${ecu.unlocked ? "UNLOCKED" : "LOCKED"}</div></div>
      <div class="state-tile"><div class="state-k">Current Seed</div><div class="state-v">${ecu.seed !== null ? "0x" + hex(ecu.seed, 4) : "None"}</div></div>
      <div class="state-tile"><div class="state-k">Failed Attempts</div><div class="state-v ${ecu.attempts >= 3 ? "bad" : ""}">${ecu.attempts}${lockedRemaining > 0 ? ` (${lockedRemaining}s lock)` : ""}</div></div>
      <div class="state-tile"><div class="state-k">Stored DTCs</div><div class="state-v">${ecu.dtcs.length}</div></div>
      <div class="state-tile"><div class="state-k">VIN (F190)</div><div class="state-v">${escapeHtml(ecu.vin.slice(0, 12))}${ecu.vin.length > 12 ? "…" : ""}</div></div>
    `;
  }

  function appendUdsLog(cls, main, detail = "") {
    const box = $("#udsConsole");
    const div = document.createElement("div");
    div.className = `log-entry ${cls}`;
    div.innerHTML = `<div>${escapeHtml(main)}</div>${detail ? `<div class="log-detail">${escapeHtml(detail)}</div>` : ""}`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function nrc(sid, code, note = "") {
    return { ok: false, bytes: [0x7f, sid, code], detail: `NRC 0x${hex(code)} (${NRC_NAMES[code] || "unknown"})${note ? ": " + note : ""}` };
  }

  function processUds(reqBytes) {
    if (!reqBytes.length) return nrc(0x00, 0x13, "Empty request");
    const sid = reqBytes[0];
    const now = Date.now();

    if (sid === 0x10) {
      if (reqBytes.length !== 2) return nrc(sid, 0x13);
      const sub = reqBytes[1];
      if (![0x01, 0x02, 0x03].includes(sub)) return nrc(sid, 0x12);
      ecu.session = sub;
      if (sub === 0x01) {
        ecu.unlocked = false;
        ecu.seed = null;
      }
      return { ok: true, bytes: [0x50, sub, 0x00, 0x32, 0x01, 0xf4], detail: `Switched to ${sessionName(sub)}` };
    }
    if (sid === 0x3e) {
      if (reqBytes.length !== 2) return nrc(sid, 0x13);
      return reqBytes[1] === 0x00 ? { ok: true, bytes: [0x7e, 0x00], detail: "Session timer refreshed" } : nrc(sid, 0x12);
    }
    if (sid === 0x22) {
      if (reqBytes.length !== 3) return nrc(sid, 0x13);
      const did = (reqBytes[1] << 8) | reqBytes[2];
      const asciiBytes = (s) => Array.from(s).map((ch) => ch.charCodeAt(0));
      const map = {
        0xf190: { label: `VIN: ${ecu.vin}`, data: asciiBytes(ecu.vin) },
        0xf187: { label: "Part#: ECU-ACLAB-01", data: asciiBytes("ECU-ACLAB-01") },
        0xf18c: { label: "Serial: SN-2026-0042", data: asciiBytes("SN-2026-0042") },
        0xf195: { label: "SW Ver: v1.4.2-hardened", data: asciiBytes("v1.4.2") },
      };
      if (!map[did]) return nrc(sid, 0x31, `DID 0x${hex(did, 4)} not found`);
      return { ok: true, bytes: [0x62, reqBytes[1], reqBytes[2], ...map[did].data], detail: map[did].label };
    }
    if (sid === 0x2e) {
      if (reqBytes.length < 4) return nrc(sid, 0x13);
      if (ecu.session === 0x01) return nrc(sid, 0x7f, "Switch to Extended Session (10 03) first");
      if (!ecu.unlocked) return nrc(sid, 0x33, "Unlock SecurityAccess (27 01 → 27 02) first");
      const did = (reqBytes[1] << 8) | reqBytes[2];
      if (did !== 0xf190) return nrc(sid, 0x31, "Only DID F190 (VIN) is writable");
      ecu.vin = reqBytes.slice(3).map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join("");
      return { ok: true, bytes: [0x6e, reqBytes[1], reqBytes[2]], detail: `Updated VIN to "${ecu.vin}"` };
    }
    if (sid === 0x27) {
      if (reqBytes.length < 2) return nrc(sid, 0x13);
      if (ecu.session === 0x01) return nrc(sid, 0x7f, "Requires Extended/Programming session (10 03)");
      if (ecu.hardened && now < ecu.lockoutUntil) {
        return nrc(sid, 0x37, `Locked out for ${Math.ceil((ecu.lockoutUntil - now) / 1000)}s`);
      }
      const sub = reqBytes[1];
      if (sub === 0x01) {
        if (reqBytes.length !== 2) return nrc(sid, 0x13);
        if (ecu.unlocked) return { ok: true, bytes: [0x67, 0x01, 0x00, 0x00], detail: "Already unlocked" };
        ecu.seed = Math.floor(Math.random() * 0xfffe) + 1;
        return { ok: true, bytes: [0x67, 0x01, (ecu.seed >> 8) & 0xff, ecu.seed & 0xff], detail: `Seed 0x${hex(ecu.seed, 4)} (demo key = seed ^ 0x5AA5)` };
      }
      if (sub === 0x02) {
        if (reqBytes.length !== 4) return nrc(sid, 0x13, "Expected 27 02 <HH> <LL>");
        if (ecu.seed === null) return nrc(sid, 0x24, "Send 27 01 RequestSeed first");
        const sentKey = (reqBytes[2] << 8) | reqBytes[3];
        if (sentKey === (ecu.seed ^ XOR_SECRET)) {
          ecu.unlocked = true;
          ecu.seed = null;
          ecu.attempts = 0;
          ecu.lockoutCount = 0;
          return { ok: true, bytes: [0x67, 0x02], detail: "SecurityAccess GRANTED. ECU unlocked." };
        }
        ecu.attempts += 1;
        ecu.seed = null;
        if (ecu.hardened && ecu.attempts >= 3) {
          ecu.lockoutCount += 1;
          const delaySec = Math.min(60, 5 * Math.pow(2, ecu.lockoutCount - 1));
          ecu.lockoutUntil = Date.now() + delaySec * 1000;
          return nrc(sid, 0x36, `Lockout started. Wait ${delaySec}s (doubles each time).`);
        }
        return nrc(sid, 0x35, `Wrong key (attempt ${ecu.attempts})`);
      }
      return nrc(sid, 0x12);
    }
    if (sid === 0x19) {
      if (reqBytes.length < 2) return nrc(sid, 0x13);
      if (reqBytes[1] !== 0x02) return nrc(sid, 0x12);
      const out = [0x59, 0x02, 0x09];
      ecu.dtcs.forEach((d) => {
        d.split(" ").forEach((x) => out.push(parseInt(x, 16)));
        out.push(0x28);
      });
      return { ok: true, bytes: out, detail: ecu.dtcs.length ? `${ecu.dtcs.length} DTC(s): ${ecu.dtcs.join(", ")}` : "No DTCs stored" };
    }
    if (sid === 0x14) {
      if (reqBytes.length !== 4) return nrc(sid, 0x13);
      ecu.dtcs = [];
      return { ok: true, bytes: [0x54], detail: "All DTCs cleared" };
    }
    if (sid === 0x31) {
      if (reqBytes.length < 4) return nrc(sid, 0x13);
      if (ecu.session === 0x01) return nrc(sid, 0x7f, "Requires Extended Session (10 03)");
      if (!ecu.unlocked) return nrc(sid, 0x33, "Requires SecurityAccess unlock");
      return { ok: true, bytes: [0x71, reqBytes[1], reqBytes[2], reqBytes[3], 0x00], detail: "Routine executed cleanly" };
    }
    return nrc(sid, 0x11, `SID 0x${hex(sid)} not supported`);
  }

  function sendUdsHex(raw) {
    const clean = raw.replace(/0x/gi, "").replace(/[^0-9a-fA-F]/g, "");
    if (!clean || clean.length % 2 !== 0) {
      toast("Enter even-length hex bytes, e.g. 10 03");
      return null;
    }
    const req = [];
    for (let i = 0; i < clean.length; i += 2) req.push(parseInt(clean.slice(i, i + 2), 16));
    const res = processUds(req);
    appendUdsLog("tx", `TX 0x7E0 → ${bytesToHex(req)}`);
    appendUdsLog(res.ok ? "rx-ok" : "rx-nrc", `RX 0x7E8 ← ${bytesToHex(res.bytes)}`, res.detail);
    renderEcuState();
    return res;
  }

  $("#udsQuickBtns").innerHTML = udsQuick
    .map((q) => `<button type="button" class="chip" data-uds-cmd="${q.cmd}">${escapeHtml(q.label)}</button>`)
    .join("");
  $$("[data-uds-cmd]").forEach((b) =>
    b.addEventListener("click", () => {
      $("#udsHexInput").value = b.dataset.udsCmd;
      sendUdsHex(b.dataset.udsCmd);
    })
  );
  $("#udsSendForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendUdsHex($("#udsHexInput").value);
  });

  $("#ecuHardenedSwitch").addEventListener("click", () => {
    haptic(10);
    ecu.hardened = !ecu.hardened;
    $("#ecuHardenedSwitch").setAttribute("aria-checked", String(ecu.hardened));
    if (!ecu.hardened) ecu.lockoutUntil = 0;
    appendUdsLog("sys", `SYS: Hardened Lockout ${ecu.hardened ? "ON (NRC 0x37 exponential backoff)" : "OFF (vulnerable)"}`);
    renderEcuState();
  });

  $("#ecuResetBtn").addEventListener("click", () => {
    ecu.session = 0x01;
    ecu.unlocked = false;
    ecu.seed = null;
    ecu.attempts = 0;
    ecu.lockoutUntil = 0;
    ecu.lockoutCount = 0;
    ecu.vin = "WAZSAM2026IN00123";
    ecu.dtcs = ["01 33 08", "C0 73 00"];
    appendUdsLog("sys", "SYS: Virtual ECU reset to Default Session (0x01), Locked.");
    renderEcuState();
  });
  $("#clearUdsLogBtn").addEventListener("click", () => ($("#udsConsole").innerHTML = ""));

  $("#btnComputeKey").addEventListener("click", () => {
    if (ecu.session === 0x01) sendUdsHex("10 03");
    if (ecu.seed === null) sendUdsHex("27 01");
    if (ecu.seed !== null) {
      const k = ecu.seed ^ XOR_SECRET;
      $("#udsHexInput").value = `27 02 ${hex((k >> 8) & 0xff)} ${hex(k & 0xff)}`;
      appendUdsLog("sys", `KEYGEN: 0x${hex(ecu.seed, 4)} ^ 0x5AA5 = 0x${hex(k, 4)} (press Send)`);
    }
  });

  $("#btnBruteForce").addEventListener("click", () => {
    if (ecu.session === 0x01) sendUdsHex("10 03");
    appendUdsLog("sys", `ATTACK: Automated brute-force (${ecu.hardened ? "Hardened" : "Vulnerable"} mode)...`);
    let blocked = false;
    for (let i = 1; i <= 6; i++) {
      const sr = processUds([0x27, 0x01]);
      if (!sr.ok) {
        appendUdsLog("rx-nrc", `Try #${i}: ← ${bytesToHex(sr.bytes)}`, sr.detail);
        blocked = true;
        break;
      }
      const guess = (0x1234 + i) & 0xffff;
      const kr = processUds([0x27, 0x02, (guess >> 8) & 0xff, guess & 0xff]);
      appendUdsLog(kr.ok ? "rx-ok" : "rx-nrc", `Try #${i} (0x${hex(guess, 4)}): ← ${bytesToHex(kr.bytes)}`, kr.detail);
      if (kr.bytes[2] === 0x36 || kr.bytes[2] === 0x37) {
        blocked = true;
        break;
      }
    }
    appendUdsLog(
      "sys",
      blocked
        ? "RESULT: Stopped by NRC 0x36/0x37 lockout. Residual risk: weak XOR math still requires HMAC/ECDSA."
        : "RESULT: Vulnerable ECU allowed unlimited guesses. The weak key can be found quickly."
    );
    renderEcuState();
  });

  /* ---------- CAN Frame Decoder ---------- */
  let lastCanBytes = [];

  function parseCanFrame(raw) {
    const parts = raw.trim().replace(/\s+/g, "").split("#");
    if (parts.length !== 2) return null;
    const idHex = parts[0].replace(/^0x/i, "");
    const dataHex = parts[1].replace(/[^0-9a-fA-F]/g, "");
    if (!/^[0-9a-fA-F]+$/.test(idHex) || dataHex.length % 2 !== 0) return null;
    const id = parseInt(idHex, 16);
    const bytes = [];
    for (let i = 0; i < dataHex.length; i += 2) bytes.push(parseInt(dataHex.slice(i, i + 2), 16));
    return { id, idHex: idHex.toUpperCase(), isExt: idHex.length > 3 || id > 0x7ff, bytes };
  }

  function detectIsoTp(bytes) {
    if (!bytes.length) return "Empty payload";
    const pci = (bytes[0] >> 4) & 0x0f;
    const low = bytes[0] & 0x0f;
    if (pci === 0) return `Single Frame (SF) · Length = ${low} byte(s)`;
    if (pci === 1 && bytes.length >= 2) return `First Frame (FF) · Total Length = ${(low << 8) | bytes[1]} bytes`;
    if (pci === 2) return `Consecutive Frame (CF) · Seq #${low}`;
    if (pci === 3) return `Flow Control (FC) · FS=${low === 0 ? "CTS" : low === 1 ? "Wait" : "Overflow"}`;
    return "Raw / Non-ISO-TP payload";
  }

  function renderSignal() {
    if (!lastCanBytes.length) return;
    const start = Math.max(0, Math.min(7, Number($("#sigStartByte").value) || 0));
    const len = Math.max(1, Math.min(4, Number($("#sigLength").value) || 1));
    const endian = $("#sigEndian").value;
    const factor = Number($("#sigFactor").value) || 1;
    const offset = Number($("#sigOffset").value) || 0;
    const slice = lastCanBytes.slice(start, start + len);
    if (!slice.length) {
      $("#signalResult").textContent = "Start byte beyond payload length.";
      return;
    }
    let rawVal = 0;
    if (endian === "be") slice.forEach((b) => (rawVal = rawVal * 256 + b));
    else for (let i = slice.length - 1; i >= 0; i--) rawVal = rawVal * 256 + slice[i];
    const phys = rawVal * factor + offset;
    $("#signalResult").textContent = `Bytes[${start}..${start + slice.length - 1}] = ${bytesToHex(slice)}  ·  Raw (${endian.toUpperCase()}) = ${rawVal} (0x${rawVal.toString(16).toUpperCase()})  ·  Physical = ${phys}`;
  }

  function decodeAndRenderCan() {
    const parsed = parseCanFrame($("#canFrameInput").value);
    if (!parsed) {
      toast("Invalid format. Example: 7E8#046701A1B2000000");
      return;
    }
    lastCanBytes = parsed.bytes;
    const prio = parsed.isExt
      ? parsed.id <= 0x0ffffff ? "Very High" : "Normal (29-bit)"
      : parsed.id < 0x100 ? "Very High (Safety-critical)" : parsed.id < 0x400 ? "High" : "Standard / Diagnostic";

    $("#canSummary").innerHTML = `
      <div class="kv-row"><span>Arbitration ID</span><strong>0x${parsed.idHex} (${parsed.id})</strong></div>
      <div class="kv-row"><span>Frame Type</span><strong>${parsed.isExt ? "Extended (29-bit)" : "Standard (11-bit)"}</strong></div>
      <div class="kv-row"><span>Priority</span><strong>${prio}</strong></div>
      <div class="kv-row"><span>DLC</span><strong>${parsed.bytes.length} byte(s)</strong></div>
      <div class="kv-row"><span>ISO-TP</span><strong>${escapeHtml(detectIsoTp(parsed.bytes))}</strong></div>
    `;
    $("#canAscii").textContent = parsed.bytes.map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join(" ");
    $("#canBitMatrix").innerHTML = parsed.bytes
      .map((b, idx) => {
        const bits = Array.from({ length: 8 }, (_, bit) => (b >> (7 - bit)) & 1);
        return `<div class="byte-row"><span class="byte-lbl">B${idx}</span><span class="byte-hex">0x${hex(b)}</span>${bits.map((bit) => `<span class="bit-cell ${bit ? "on" : ""}">${bit}</span>`).join("")}</div>`;
      })
      .join("");
    renderSignal();
  }

  $("#canSamples").innerHTML = DATA.canSamples
    .map((s) => `<button type="button" class="chip" data-can-sample="${s.frame}">${escapeHtml(s.label)}</button>`)
    .join("");
  $$("[data-can-sample]").forEach((b) =>
    b.addEventListener("click", () => {
      $("#canFrameInput").value = b.dataset.canSample;
      decodeAndRenderCan();
    })
  );

  $("#dbcSamples").innerHTML = LIB.dbcSamples
    .map((s, i) => `<button type="button" class="chip" data-dbc-idx="${i}">${escapeHtml(s.label)}</button>`)
    .join("");
  $$("[data-dbc-idx]").forEach((b) =>
    b.addEventListener("click", () => {
      const s = LIB.dbcSamples[Number(b.dataset.dbcIdx)];
      $("#canFrameInput").value = s.frame;
      $("#sigStartByte").value = String(s.startByte);
      $("#sigLength").value = String(s.length);
      $("#sigEndian").value = s.endian;
      $("#sigFactor").value = String(s.factor);
      $("#sigOffset").value = String(s.offset);
      const prev = $("#dbcLinePreview");
      prev.textContent = s.line;
      prev.classList.remove("hidden");
      decodeAndRenderCan();
      toast(`Loaded DBC signal: ${s.label}`);
    })
  );
  $("#canDecodeBtn").addEventListener("click", decodeAndRenderCan);
  ["sigStartByte", "sigLength", "sigEndian", "sigFactor", "sigOffset"].forEach((id) =>
    $("#" + id).addEventListener("input", renderSignal)
  );

  /* ---------- TARA Builder ---------- */
  function calcRisk(impact, feasibility) {
    const table = {
      1: { 1: 1, 2: 1, 3: 2, 4: 2 },
      2: { 1: 1, 2: 2, 3: 2, 4: 3 },
      3: { 1: 2, 2: 3, 3: 3, 4: 4 },
      4: { 1: 2, 2: 3, 3: 4, 4: 5 },
    };
    return table[impact]?.[feasibility] ?? 1;
  }

  function renderTara() {
    const rows = loadJSON(LS.tara, DATA.defaultTara);
    $("#taraCount").textContent = String(rows.length);

    const counts = {};
    rows.forEach((r) => {
      const k = `${r.impact}-${r.feasibility}`;
      counts[k] = (counts[k] || 0) + 1;
    });
    const impLabels = { 4: "Severe", 3: "Major", 2: "Mod", 1: "Negl" };
    let mh = `<div class="rm-hdr"></div><div class="rm-hdr">F1</div><div class="rm-hdr">F2</div><div class="rm-hdr">F3</div><div class="rm-hdr">F4</div>`;
    for (let imp = 4; imp >= 1; imp--) {
      mh += `<div class="rm-hdr">${impLabels[imp]} (${imp})</div>`;
      for (let f = 1; f <= 4; f++) {
        const rv = calcRisk(imp, f);
        const c = counts[`${imp}-${f}`] || 0;
        mh += `<div class="rm-cell risk-${rv}"><strong>${c || "·"}</strong><span>R${rv}</span></div>`;
      }
    }
    $("#taraMatrix").innerHTML = mh;

    $("#taraTableBody").innerHTML = rows
      .map((r) => {
        const rv = calcRisk(r.impact, r.feasibility);
        return `
        <tr>
          <td class="mono"><strong>${escapeHtml(r.id)}</strong></td>
          <td><strong>${escapeHtml(r.asset)}</strong><div class="t-caption-1 t-secondary">${escapeHtml(r.ref || "")}</div></td>
          <td>${escapeHtml(r.property)}</td>
          <td>${escapeHtml(r.threat)}<div class="t-caption-1 t-secondary mt-1">Damage: ${escapeHtml(r.damage)}</div></td>
          <td class="mono">${r.impact}</td>
          <td class="mono">${r.feasibility}</td>
          <td><span class="risk-badge risk-${rv}">R${rv}</span></td>
          <td><strong>${escapeHtml(r.treatment)}:</strong> ${escapeHtml(r.goal)}</td>
          <td><button type="button" class="btn btn--plain btn--compact" style="color:var(--crit-text)" aria-label="Delete ${escapeHtml(r.id)}" data-del-tara="${escapeHtml(r.id)}">Remove</button></td>
        </tr>`;
      })
      .join("");

    $$("[data-del-tara]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const next = loadJSON(LS.tara, DATA.defaultTara).filter((x) => x.id !== btn.dataset.delTara);
        saveJSON(LS.tara, next);
        renderTara();
        toast("Removed TARA entry.");
      })
    );
  }

  $("#taraForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const rows = loadJSON(LS.tara, DATA.defaultTara);
    rows.push({
      id: `T-${String(rows.length + 1).padStart(2, "0")}`,
      asset: $("#taraAsset").value.trim(),
      property: $("#taraProp").value,
      damage: $("#taraDamage").value.trim(),
      threat: $("#taraThreat").value.trim(),
      impact: Number($("#taraImpact").value),
      feasibility: Number($("#taraFeasibility").value),
      treatment: $("#taraTreatment").value,
      ref: $("#taraRef").value.trim(),
      goal: $("#taraGoal").value.trim(),
    });
    saveJSON(LS.tara, rows);
    $("#taraForm").reset();
    $("#taraRef").value = "ISO 21434 / AIS-189";
    renderTara();
    toast("Added threat entry.");
  });

  $("#resetTaraBtn").addEventListener("click", () => {
    saveJSON(LS.tara, DATA.defaultTara);
    renderTara();
    toast("Loaded sample TARA.");
  });

  $("#exportTaraJsonBtn").addEventListener("click", () => {
    downloadText("tara-iso21434.json", JSON.stringify(loadJSON(LS.tara, DATA.defaultTara), null, 2), "application/json");
    toast("Exported TARA JSON.");
  });

  $("#exportTaraMdBtn").addEventListener("click", () => {
    const rows = loadJSON(LS.tara, DATA.defaultTara);
    const md = [
      "# Sample Automotive TARA (ISO/SAE 21434 & AIS-189/190)",
      "",
      "**Author:** Parth Wadia | GitHub: https://github.com/WAZSAM",
      "",
      "| ID | Asset | Property | Damage Scenario | Threat Scenario & Attack Path | Impact | Feasibility | Risk | Treatment | Security Goal |",
      "|---|---|---|---|---|---:|---:|---:|---|---|",
      ...rows.map((r) => `| ${r.id} | ${r.asset} | ${r.property} | ${r.damage} | ${r.threat} | ${r.impact} | ${r.feasibility} | R${calcRisk(r.impact, r.feasibility)} | ${r.treatment} | ${r.goal} |`),
      "",
    ].join("\n");
    downloadText("tara-iso21434.md", md, "text/markdown");
    toast("Exported TARA Markdown.");
  });

  /* ---------- Quiz & Interruptible Spring Flashcards ---------- */
  let practiceMode = "quiz";
  let deck = [];
  let qIdx = 0;
  let score = 0;
  let answered = false;
  let flipped = false;

  let flipDeg = 0;
  let dragX = 0;
  function updateFlashcardTransform() {
    $("#flashcard").style.transform = `translateX(${dragX}px) rotateZ(${(dragX * 0.025).toFixed(2)}deg) rotateY(${flipDeg}deg)`;
  }

  const flipSpring = createSpring({
    value: 0,
    dampingRatio: 0.86,
    response: 0.42,
    onUpdate: (deg) => {
      flipDeg = deg;
      updateFlashcardTransform();
    },
  });
  const cardXSpring = createSpring({
    value: 0,
    dampingRatio: 0.82,
    response: 0.32,
    onUpdate: (x) => {
      dragX = x;
      updateFlashcardTransform();
    },
  });

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildDeck() {
    const t = $("#practiceTopic").value;
    const base = t === "all" ? DATA.quizBank : DATA.quizBank.filter((x) => x.topic === t);
    deck = shuffle(base);
    qIdx = 0;
    score = 0;
    answered = false;
    $("#bestQuizScore").textContent = `${localStorage.getItem(LS.bestScore) || 0}%`;
    if (practiceMode === "quiz") renderQuiz();
    else renderFlashcard();
  }

  function renderQuiz() {
    const panel = $("#quizPanel");
    if (!deck.length) {
      panel.innerHTML = `<p class="t-secondary">No questions in this topic.</p>`;
      return;
    }
    if (qIdx >= deck.length) {
      const pct = Math.round((score / deck.length) * 100);
      const prevBest = Number(localStorage.getItem(LS.bestScore) || 0);
      if (pct > prevBest) localStorage.setItem(LS.bestScore, String(pct));
      $("#bestQuizScore").textContent = `${Math.max(pct, prevBest)}%`;
      panel.innerHTML = `
        <span class="t-caption-1 t-accent mono uppercase-track">Complete</span>
        <h2 class="t-title-1 mt-1">${score} / ${deck.length} (${pct}%)</h2>
        <p class="t-subhead t-secondary mt-2">${pct >= 80 ? "Good score. Try fuzzing and reading the Embedded C bug audits next." : "Check the explanations and review weak topics with Flashcards."}</p>
        <div class="btn-row mt-4"><button id="quizAgainBtn" class="btn btn--prominent">Retry Quiz</button></div>
      `;
      $("#quizAgainBtn").addEventListener("click", buildDeck);
      return;
    }
    const item = deck[qIdx];
    answered = false;
    panel.innerHTML = `
      <div class="card-head">
        <span class="topic-pill">${escapeHtml(item.topic)}</span>
        <span class="mono t-footnote t-secondary">${qIdx + 1} / ${deck.length} · Score ${score}</span>
      </div>
      <div class="quiz-q">${formatInlineCode(item.q)}</div>
      <div class="quiz-opts">
        ${item.options.map((opt, i) => `<button type="button" class="quiz-opt" data-opt="${i}">${formatInlineCode(opt)}</button>`).join("")}
      </div>
      <div id="quizExpWrap"></div>
    `;
    $$("[data-opt]", panel).forEach((btn) =>
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const pick = Number(btn.dataset.opt);
        if (pick === item.ans) score++;
        $$("[data-opt]", panel).forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.opt);
          if (idx === item.ans) b.classList.add("correct");
          else if (idx === pick) b.classList.add("wrong");
        });
        $("#quizExpWrap").innerHTML = `
          <div class="quiz-exp"><strong>${pick === item.ans ? "Correct." : "Not quite."}</strong> ${formatInlineCode(item.exp)}</div>
          <div class="btn-row mt-3"><button id="nextQuizBtn" class="btn btn--prominent">${qIdx + 1 === deck.length ? "View Score" : "Next Question"}</button></div>
        `;
        $("#nextQuizBtn").addEventListener("click", () => {
          qIdx++;
          renderQuiz();
        });
      })
    );
  }

  function renderFlashcard() {
    flipped = false;
    flipSpring.to(0, { dampingRatio: 1.0, response: 0.3 });
    if (!deck.length) return;
    const item = deck[qIdx];
    $("#fcTopic").textContent = item.topic;
    $("#fcQuestion").innerHTML = formatInlineCode(item.q);
    $("#fcAnswer").innerHTML = `${formatInlineCode(item.options[item.ans])}: ${formatInlineCode(item.exp)}`;
    $("#fcCounter").textContent = `${qIdx + 1} / ${deck.length}`;
  }

  function toggleFlip() {
    haptic(7);
    flipped = !flipped;
    flipSpring.to(flipped ? 180 : 0, { dampingRatio: 0.85, response: 0.42 });
  }

  // Swipe left/right on flashcards (1:1 tracking, rubber-band, momentum projection)
  (function initCardSwipe() {
    const fc = $("#flashcard");
    let down = false;
    let moved = false;
    let startX = 0;
    let history = [];

    fc.addEventListener("pointerdown", (e) => {
      down = true;
      moved = false;
      startX = e.clientX;
      cardXSpring.stop();
      history = [{ x: e.clientX, t: performance.now() }];
    });
    fc.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 10) moved = true;
      if (!moved) return;
      cardXSpring.jump(rubberband(dx, 320, 0.72));
      const now = performance.now();
      history.push({ x: e.clientX, t: now });
      if (history.length > 6) history.shift();
    });
    function endSwipe() {
      if (!down) return;
      down = false;
      if (!moved) return;
      let vel = 0;
      if (history.length >= 2) {
        const dt = (history[history.length - 1].t - history[0].t) / 1000;
        if (dt > 0.005) vel = (history[history.length - 1].x - history[0].x) / dt;
      }
      const projected = dragX + projectMomentum(vel, 0.99);
      if (deck.length > 1 && (projected < -110 || vel < -550)) {
        haptic(9);
        qIdx = (qIdx + 1) % deck.length;
        renderFlashcard();
        cardXSpring.jump(160);
        cardXSpring.to(0, { dampingRatio: 0.82, response: 0.34 });
      } else if (deck.length > 1 && (projected > 110 || vel > 550)) {
        haptic(9);
        qIdx = (qIdx - 1 + deck.length) % deck.length;
        renderFlashcard();
        cardXSpring.jump(-160);
        cardXSpring.to(0, { dampingRatio: 0.82, response: 0.34 });
      } else {
        cardXSpring.to(0, { velocity: vel, dampingRatio: 0.82, response: 0.32 });
      }
      // Suppress synthetic click after drag
      fc.dataset.dragged = "1";
      setTimeout(() => delete fc.dataset.dragged, 80);
    }
    fc.addEventListener("pointerup", endSwipe);
    fc.addEventListener("pointercancel", endSwipe);
  })();

  function renderSpotBugs() {
    $("#bugsPanel").innerHTML = LIB.spotBugs
      .map(
        (b) => `
      <div class="card bug-card">
        <div class="card-head">
          <div>
            <span class="topic-pill">${escapeHtml(b.topic)}</span>
            <h3 class="t-headline mt-2">${escapeHtml(b.title)}</h3>
          </div>
          <button type="button" class="btn btn--tinted btn--compact" data-bug-toggle="${escapeHtml(b.id)}">Reveal Bug</button>
        </div>
        <pre>${escapeHtml(b.code)}</pre>
        <div class="bug-reveal hidden" id="bug-rev-${escapeHtml(b.id)}">
          <div><strong>Flaw:</strong> ${formatInlineCode(b.bug)}</div>
          <div><strong>Hardened Fix:</strong> ${formatInlineCode(b.fix)}</div>
        </div>
      </div>`
      )
      .join("");

    $$("[data-bug-toggle]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const rev = document.getElementById(`bug-rev-${btn.dataset.bugToggle}`);
        const show = rev.classList.toggle("hidden");
        btn.textContent = show ? "Reveal Bug" : "Hide Fix";
      })
    );
  }

  $$("[data-practice-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      practiceMode = btn.dataset.practiceTab;
      $("#quizPanel").classList.toggle("hidden", practiceMode !== "quiz");
      $("#flashcardsPanel").classList.toggle("hidden", practiceMode !== "flashcards");
      $("#bugsPanel").classList.toggle("hidden", practiceMode !== "bugs");
      qIdx = 0;
      if (practiceMode === "quiz") renderQuiz();
      else if (practiceMode === "flashcards") renderFlashcard();
      else renderSpotBugs();
    })
  );
  $("#practiceTopic").addEventListener("change", buildDeck);
  $("#restartPracticeBtn").addEventListener("click", buildDeck);
  $("#flashcard").addEventListener("click", () => {
    if ($("#flashcard").dataset.dragged) return;
    toggleFlip();
  });
  $("#flashcard").addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggleFlip();
    }
  });
  $("#fcPrev").addEventListener("click", () => {
    if (!deck.length) return;
    qIdx = (qIdx - 1 + deck.length) % deck.length;
    renderFlashcard();
  });
  $("#fcNext").addEventListener("click", () => {
    if (!deck.length) return;
    qIdx = (qIdx + 1) % deck.length;
    renderFlashcard();
  });

  /* ---------- PWA Service Worker & Chrome Install Prompt ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
  let deferredInstallPrompt = null;
  const installBtn = document.getElementById("installAppBtn");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.classList.remove("hidden");
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add("hidden");
    toast("AutoCyberLab installed!");
  });
  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === "accepted") installBtn.classList.add("hidden");
      deferredInstallPrompt = null;
    });
  }

  /* ---------- Init ---------- */
  applyTheme(localStorage.getItem(LS.theme) || "system");
  renderDashboard();
  renderRoadmap();
  renderLibrary();
  renderCheatsheets();
  renderNotes();
  renderEcuState();
  appendUdsLog("sys", "SYS: Virtual ECU ready on vcan0. Send 10 03 → 27 01 → Simulate Brute-Force.");
  decodeAndRenderCan();
  renderTara();
  buildDeck();
  renderSpotBugs();
  requestAnimationFrame(() => {
    sidebarPillCtrl.sync(true);
    tabbarPillCtrl.sync(true);
    segControllers.forEach((c) => c.sync(true));
  });
  setInterval(() => {
    if (ecu.lockoutUntil > Date.now() && $("#view-uds-lab").classList.contains("active")) {
      renderEcuState();
    }
  }, 1000);
})();
