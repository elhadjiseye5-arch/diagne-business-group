/* ==========================================================
   Diagne Business Group — interactions
   Tout est en JS vanilla, sans dépendance.
   Pour changer les prix, horaires ou numéros : section CONFIG.
   ========================================================== */
(() => {
  "use strict";

  /* ---------------- CONFIG ---------------- */
  const WHATSAPP = "221772845935"; // numéro qui reçoit les réservations
  const HOME_FEE = 2000; // supplément lavage à domicile (F CFA)
  const HOURS = {
    // 0 = dimanche … 6 = samedi : [ouverture, fermeture) en heures
    0: [9, 14], 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 19],
  };
  const DAYS_AHEAD = 14;

  const VEHICLES = [
    { id: "moto", name: "Moto / scooter", k: 0.5,
      svg: '<svg viewBox="0 0 70 34"><circle cx="14" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="56" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24 L28 12 H40 L48 24 M36 12 L44 6 H52" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>' },
    { id: "citadine", name: "Citadine", k: 1,
      svg: '<svg viewBox="0 0 70 34"><path d="M6 24 V18 Q6 14 12 13 L22 6 H44 L54 13 Q64 14 64 20 V24 Z" fill="currentColor"/><circle cx="18" cy="25" r="6" fill="#0b1b4d"/><circle cx="52" cy="25" r="6" fill="#0b1b4d"/></svg>' },
    { id: "berline", name: "Berline", k: 1.3,
      svg: '<svg viewBox="0 0 70 34"><path d="M2 24 V19 Q2 15 9 14 L20 7 H44 L54 14 L64 15 Q68 16 68 20 V24 Z" fill="currentColor"/><circle cx="16" cy="25" r="6" fill="#0b1b4d"/><circle cx="55" cy="25" r="6" fill="#0b1b4d"/></svg>' },
    { id: "suv", name: "SUV / 4x4", k: 1.6,
      svg: '<svg viewBox="0 0 70 34"><path d="M3 25 V14 Q3 10 8 10 L16 3 H54 Q58 3 60 6 L64 11 Q67 12 67 16 V25 Z" fill="currentColor"/><circle cx="17" cy="26" r="7" fill="#0b1b4d"/><circle cx="53" cy="26" r="7" fill="#0b1b4d"/></svg>' },
    { id: "minibus", name: "Minibus / pick-up", k: 2,
      svg: '<svg viewBox="0 0 70 34"><path d="M2 26 V6 Q2 2 6 2 H56 Q62 2 64 8 L68 18 V26 Z" fill="currentColor"/><rect x="8" y="7" width="12" height="8" fill="#cfefff"/><rect x="24" y="7" width="12" height="8" fill="#cfefff"/><rect x="40" y="7" width="12" height="8" fill="#cfefff"/><circle cx="16" cy="27" r="6" fill="#0b1b4d"/><circle cx="54" cy="27" r="6" fill="#0b1b4d"/></svg>' },
  ];

  // base = prix pour une citadine ; multiplié par le coefficient du véhicule, arrondi à 500 F
  const SERVICES = [
    { id: "express", name: "Express", ico: "◔", dur: 30, base: 2000,
      desc: "Extérieur : prélavage, shampoing carrosserie, rinçage, jantes et séchage microfibre." },
    { id: "complet", name: "Complet", ico: "◑", dur: 60, base: 4000, tag: "Le plus demandé",
      desc: "L'Express + aspiration intérieure, tableau de bord, portières, vitres intérieures et tapis de sol." },
    { id: "prestige", name: "Prestige", ico: "●", dur: 120, base: 10000,
      desc: "Le Complet + lustrage carrosserie, rénovation des plastiques, pneus brillants et parfum au choix." },
    { id: "moquette", name: "Moquette & sièges", ico: "▦", dur: 240, base: 15000,
      desc: "Shampoing en profondeur des sièges, moquettes et ciel de toit par injection-extraction. Séchage inclus." },
    { id: "tapis", name: "Tapis & fauteuils (maison)", ico: "⌂", dur: 180, base: null, home: true,
      desc: "Nettoyage de vos tapis, fauteuils et canapés, à la station ou chez vous. Prix sur devis selon la taille." },
  ];

  const EXTRAS = [
    { id: "moteur", name: "Lavage moteur", price: 3000 },
    { id: "cire", name: "Cire de protection", price: 5000 },
    { id: "odeur", name: "Désodorisation", price: 2000 },
    { id: "jantes", name: "Jantes en profondeur", price: 2000 },
  ];

  /* ---------------- helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ") + " F";
  const round500 = (n) => Math.round(n / 500) * 500;
  const priceOf = (svc, veh) => (svc.base == null ? null : round500(svc.base * (veh ? veh.k : 1)));
  const pad = (n) => String(n).padStart(2, "0");
  const DAYN = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
  const MONTHN = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  $("#year").textContent = new Date().getFullYear();
  $("#homeFee").textContent = HOME_FEE.toLocaleString("fr-FR").replace(/ | /g, " ");

  /* ---------------- header ---------------- */
  const top = $("#top");
  const onScroll = () => top.classList.toggle("is-scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $("#burger"), nav = $("#nav");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }));

  // open / closed badge
  (() => {
    const now = new Date(), [o, c] = HOURS[now.getDay()];
    const h = now.getHours() + now.getMinutes() / 60;
    const open = h >= o && h < c;
    const el = $(".eyebrow");
    el.classList.toggle("is-closed", !open);
    el.lastChild.textContent = open
      ? ` Ouvert maintenant jusqu'à ${c}h · Parcelles Assainies U16`
      : ` Fermé pour l'instant · réservez pour ${h < o ? "aujourd'hui " + o + "h" : "demain"}`;
  })();

  /* ---------------- hero: dirty car ---------------- */
  (() => {
    const canvas = $("#mud"), stage = $("#stage"), bay = $("#bay"), pctEl = $("#cleanPct"), hint = $("#hint");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let w = 0, h = 0, dpr = 1, done = false, last = null, checkT = 0;

    // pseudo-random with a fixed seed so the dirt looks the same on resize
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    function paintMud() {
      seed = 7;
      const r = stage.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      // car silhouette area roughly: we just cover the car region with mud blobs
      const car = $(".car").getBoundingClientRect();
      const ox = car.left - r.left, oy = car.top - r.top, cw = car.width, ch = car.height;
      const tones = ["#6b4f2f", "#7d5f3a", "#5a4026", "#8a6b45", "#4b3520", "#9b7b52"];
      // clip the dirt to the car silhouette (same path as the SVG body + wheels)
      const sc = cw / 620;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(sc, sc);
      const body = new Path2D($(".car path").getAttribute("d"));
      body.moveTo(194, 198);
      body.arc(154, 198, 40, 0, Math.PI * 2);
      body.moveTo(518, 198);
      body.arc(478, 198, 40, 0, Math.PI * 2);
      ctx.clip(body);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // dusty film
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = "#a88a62";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) {
        const x = ox + cw * (0.04 + rnd() * 0.92);
        const y = oy + ch * (0.2 + rnd() * 0.7);
        const rad = (4 + rnd() * 18) * sc;
        ctx.globalAlpha = 0.18 + rnd() * 0.4;
        ctx.fillStyle = tones[(rnd() * tones.length) | 0];
        ctx.beginPath();
        ctx.ellipse(x, y, rad * (0.8 + rnd()), rad, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // splatter drips
      for (let i = 0; i < 60; i++) {
        const x = ox + cw * (0.1 + rnd() * 0.8), y = oy + ch * (0.45 + rnd() * 0.3);
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = tones[4];
        ctx.fillRect(x, y, 2 + rnd() * 3, 8 + rnd() * 30);
      }
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      done = false; bay.classList.remove("is-clean");
      pctEl.textContent = "Saleté : 100 %";
    }

    function scrub(x, y) {
      ctx.globalCompositeOperation = "destination-out";
      const R = Math.max(26, w * 0.055);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = R * 2;
      ctx.beginPath();
      if (last) ctx.moveTo(last.x, last.y); else ctx.moveTo(x - 0.1, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      last = { x, y };
      if (!reduce && Math.random() < 0.35) bubble(x, y);
      const now = performance.now();
      if (now - checkT > 180) { checkT = now; measure(); }
    }

    function bubble(x, y) {
      const b = document.createElement("span");
      const s = 8 + Math.random() * 18;
      b.className = "bubble";
      b.style.cssText = `width:${s}px;height:${s}px;left:${x - s / 2 + (Math.random() * 30 - 15)}px;top:${y - s / 2}px`;
      stage.appendChild(b);
      setTimeout(() => b.remove(), 1400);
    }

    let initialDirt = null;
    function dirtCount() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4 * 24) if (data[i] > 40) n++;
      return n;
    }
    function measure() {
      if (done) return;
      const n = dirtCount();
      if (initialDirt == null) initialDirt = n || 1;
      const left = Math.max(0, Math.round((n / initialDirt) * 100));
      pctEl.textContent = `Saleté : ${left} %`;
      if (left <= 22) finish();
    }
    function finish() {
      done = true;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      pctEl.textContent = "Brillant ✦ 0 %";
      bay.classList.add("is-clean");
      hint.innerHTML = 'Comme neuve. La vôtre aussi ? <a href="#reserver" style="color:#ffc93c;font-weight:700">Réservez →</a>';
      sparkle();
    }
    function sparkle() {
      const box = $("#sparkles");
      for (let i = 0; i < 14; i++) {
        const s = document.createElement("i");
        s.textContent = "✦";
        s.style.left = 10 + Math.random() * 80 + "%";
        s.style.top = 20 + Math.random() * 55 + "%";
        s.style.animationDelay = Math.random() * 0.6 + "s";
        box.appendChild(s);
        setTimeout(() => s.remove(), 2400);
      }
    }

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    let down = false;
    canvas.addEventListener("pointerdown", (e) => { down = true; last = null; canvas.setPointerCapture(e.pointerId); const p = pos(e); scrub(p.x, p.y); });
    canvas.addEventListener("pointermove", (e) => {
      // on desktop, plain hover also scrubs (it feels like a sponge)
      if (!down && e.pointerType !== "mouse") return;
      const p = pos(e); scrub(p.x, p.y);
    });
    const up = () => { down = false; last = null; measure(); };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointerleave", () => { last = null; });

    // automatic squeegee
    $("#autoWash").addEventListener("click", () => {
      if (done) { initialDirt = null; paintMud(); hint.innerHTML = '<span class="hand" aria-hidden="true">☝︎</span> Frottez la voiture avec la souris ou le doigt'; return; }
      const bar = document.createElement("div");
      bar.className = "squeegee";
      stage.appendChild(bar);
      const t0 = performance.now(), D = reduce ? 1 : 1300;
      (function step(t) {
        const k = Math.min(1, (t - t0) / D);
        const x = k * w;
        bar.style.left = x - 7 + "px";
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillRect(0, 0, x, h);
        pctEl.textContent = `Saleté : ${Math.round((1 - k) * 100)} %`;
        if (k < 1) requestAnimationFrame(step);
        else { bar.remove(); finish(); $("#autoWash").textContent = "Resalir ↺"; }
      })(t0);
    });

    // (re)paint whenever the stage gets its real size: first layout, fonts, resize
    let rt, lastW = 0;
    new ResizeObserver(([en]) => {
      const nw = Math.round(en.contentRect.width);
      if (!nw || nw === lastW) return;
      lastW = nw;
      clearTimeout(rt);
      rt = setTimeout(() => { if (!done) { initialDirt = null; paintMud(); } }, 80);
    }).observe(stage);
  })();

  /* ---------------- menu board ---------------- */
  let menuVeh = VEHICLES[1];
  function renderMenu() {
    $("#menuVehicles").innerHTML = VEHICLES.map((v) =>
      `<button class="chip ${v.id === menuVeh.id ? "is-on" : ""}" role="radio" aria-checked="${v.id === menuVeh.id}" data-v="${v.id}">${v.name}</button>`).join("");
    $("#menuList").innerHTML = SERVICES.map((s) => {
      const p = priceOf(s, s.home ? null : menuVeh);
      return `<article class="dish">
        <div class="dish__name">${s.name} ${s.tag ? `<span class="dish__tag">${s.tag}</span>` : ""}<span class="mono">≈ ${s.dur >= 60 ? s.dur / 60 + " h" : s.dur + " min"}</span></div>
        <div class="dish__price">${p == null ? "<small>sur devis</small>" : `<small>dès</small> ${fmt(p)}`}</div>
        <p class="dish__desc">${s.desc}</p>
        <button class="dish__book" data-book="${s.id}">Réserver ${s.home ? "ce nettoyage" : "ce lavage"}</button>
      </article>`;
    }).join("");
    $("#menuExtras").innerHTML = EXTRAS.map((e) => `<li><span>${e.name}</span><span>${fmt(e.price)}</span></li>`).join("");
  }
  $("#menuVehicles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    menuVeh = VEHICLES.find((v) => v.id === b.dataset.v);
    renderMenu();
  });
  $("#menuList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-book]"); if (!b) return;
    preselect(b.dataset.book, menuVeh.id);
  });
  renderMenu();

  /* ---------------- booking wizard ---------------- */
  const state = { svc: null, extras: new Set(), veh: null, model: "", where: null, address: "", day: null, slot: null, name: "", phone: "", note: "" };
  let step = 0;
  const steps = $$(".step");
  const stepperLis = $$("#stepper li");

  // tiles
  $("#svcTiles").innerHTML = SERVICES.map((s) =>
    `<button type="button" class="tile" data-svc="${s.id}" aria-pressed="false">
      <span class="tile__ico" aria-hidden="true">${s.ico}</span><b>${s.name}</b>
      <small>${s.desc.split(".")[0]}.</small>
      <span class="tile__price">${s.base == null ? "sur devis" : "dès " + fmt(priceOf(s, VEHICLES[1]))}</span>
    </button>`).join("");
  $("#extraChecks").innerHTML = EXTRAS.map((e) =>
    `<label><input type="checkbox" value="${e.id}" /><span>${e.name} · +${fmt(e.price)}</span></label>`).join("");
  $("#vehTiles").innerHTML = VEHICLES.map((v) =>
    `<button type="button" class="tile" data-veh="${v.id}" aria-pressed="false">${v.svg}<b>${v.name}</b></button>`).join("");

  const setPressed = (wrap, attr, val) => $$(`[${attr}]`, wrap).forEach((t) => t.setAttribute("aria-pressed", String(t.getAttribute(attr) === val)));

  $("#svcTiles").addEventListener("click", (e) => {
    const t = e.target.closest("[data-svc]"); if (!t) return;
    state.svc = SERVICES.find((s) => s.id === t.dataset.svc);
    setPressed($("#svcTiles"), "data-svc", state.svc.id);
    $("#extraChecks").closest(".step").querySelector(".sublegend").hidden = !!state.svc.home;
    $("#extraChecks").hidden = !!state.svc.home;
    if (state.svc.home) { state.extras.clear(); $$("#extraChecks input").forEach((i) => (i.checked = false)); }
    update();
  });
  $("#extraChecks").addEventListener("change", (e) => {
    if (e.target.checked) state.extras.add(e.target.value); else state.extras.delete(e.target.value);
    update();
  });
  $("#vehTiles").addEventListener("click", (e) => {
    const t = e.target.closest("[data-veh]"); if (!t) return;
    state.veh = VEHICLES.find((v) => v.id === t.dataset.veh);
    setPressed($("#vehTiles"), "data-veh", state.veh.id);
    update();
  });
  $("#whereTiles").addEventListener("click", (e) => {
    const t = e.target.closest("[data-where]"); if (!t) return;
    state.where = t.dataset.where;
    setPressed($("#whereTiles"), "data-where", state.where);
    $("#addrField").hidden = state.where !== "domicile";
    if (state.where === "domicile") setTimeout(() => $("#address").focus(), 50);
    update();
  });
  [["model", "model"], ["address", "address"], ["name", "name"], ["phone", "phone"], ["note", "note"]].forEach(([id, k]) =>
    $("#" + id).addEventListener("input", (e) => { state[k] = e.target.value.trim(); e.target.classList.remove("is-bad"); update(); }));

  // dates
  function buildDays() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const out = [];
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      const lbl = i === 0 ? "auj." : i === 1 ? "dem." : DAYN[d.getDay()];
      out.push(`<button type="button" class="day" role="option" aria-selected="false" data-day="${d.toISOString()}"><small>${lbl}</small><b>${d.getDate()}</b><small>${MONTHN[d.getMonth()]}</small></button>`);
    }
    $("#days").innerHTML = out.join("");
  }
  function buildSlots() {
    const box = $("#slots");
    if (!state.day) { box.innerHTML = ""; $("#hoursNote").textContent = "Choisissez un jour pour voir les heures."; return; }
    const d = new Date(state.day), [o, c] = HOURS[d.getDay()];
    const now = new Date();
    const dur = state.svc ? state.svc.dur : 60;
    const lastStart = c - Math.min(dur, 120) / 60; // on accepte les longues prestations jusqu'à 2h avant la fermeture
    const slots = [];
    for (let t = o; t <= lastStart; t += 0.5) {
      const hh = Math.floor(t), mm = t % 1 ? 30 : 0;
      const at = new Date(d); at.setHours(hh, mm, 0, 0);
      const past = at.getTime() < now.getTime() + 45 * 60000; // au moins 45 min de délai
      const label = `${pad(hh)}:${pad(mm)}`;
      slots.push(`<button type="button" class="slot" role="option" aria-selected="${state.slot === label}" data-slot="${label}" ${past ? "disabled" : ""}>${label}</button>`);
    }
    box.innerHTML = slots.join("");
    const anyFree = $$(".slot:not(:disabled)", box).length;
    $("#hoursNote").textContent = anyFree
      ? `Ouvert de ${o}h à ${c}h ce jour-là.`
      : "Plus de créneau disponible ce jour-là, choisissez un autre jour.";
  }
  $("#days").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]"); if (!b) return;
    state.day = b.dataset.day; state.slot = null;
    $$(".day").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    buildSlots(); update();
  });
  $("#slots").addEventListener("click", (e) => {
    const b = e.target.closest("[data-slot]"); if (!b || b.disabled) return;
    state.slot = b.dataset.slot;
    $$(".slot").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    update();
  });
  buildDays(); buildSlots();

  // totals & ticket
  function total() {
    if (!state.svc) return null;
    if (state.svc.base == null) return null;
    let t = priceOf(state.svc, state.veh || VEHICLES[1]);
    state.extras.forEach((id) => (t += EXTRAS.find((e) => e.id === id).price));
    if (state.where === "domicile") t += HOME_FEE;
    return t;
  }
  function whenLabel() {
    if (!state.day) return "—";
    const d = new Date(state.day);
    return `${DAYN[d.getDay()]} ${d.getDate()} ${MONTHN[d.getMonth()]}${state.slot ? " · " + state.slot : ""}`;
  }
  let code = null;
  function update() {
    const t = $("#ticket");
    $("#tSvc").textContent = state.svc ? state.svc.name : "—";
    $("#tExt").textContent = state.extras.size ? [...state.extras].map((id) => EXTRAS.find((e) => e.id === id).name).join(", ") : "—";
    $("#tVeh").textContent = state.svc && state.svc.home ? "—" : state.veh ? state.veh.name + (state.model ? ` (${state.model})` : "") : "—";
    $("#tWhere").textContent = state.where === "station" ? "Station Parcelles U16" : state.where === "domicile" ? "À domicile" + (state.address ? ` · ${state.address}` : "") : "—";
    $("#tWhen").textContent = whenLabel();
    $("#tWho").textContent = state.name || "—";
    const tot = total();
    $("#tTotal").textContent = state.svc && state.svc.base == null ? "Sur devis" : tot == null ? "0 F" : fmt(tot);
    if (!reduce) { t.classList.remove("bump"); void t.offsetWidth; t.classList.add("bump"); }
  }

  // navigation
  const skipVeh = () => state.svc && state.svc.home;
  function go(n) {
    if (n === 1 && skipVeh()) n = step < 1 ? 2 : 0;
    step = n;
    steps.forEach((s, i) => s.classList.toggle("is-on", i === step));
    stepperLis.forEach((li, i) => { li.classList.toggle("is-on", i === step); li.classList.toggle("is-done", i < step); });
    $("#prev").style.visibility = step === 0 ? "hidden" : "visible";
    $("#next").textContent = step === steps.length - 1 ? "Valider mon ticket ✓" : "Continuer →";
    $("#err").textContent = "";
    if (step === 3) buildSlots();
  }
  function validate() {
    const err = (m, el) => { $("#err").textContent = m; if (el) { el.classList.add("is-bad"); el.focus(); } return false; };
    if (step === 0 && !state.svc) return err("Choisissez une prestation pour continuer.");
    if (step === 1 && !state.veh) return err("Indiquez le type de véhicule.");
    if (step === 2) {
      if (!state.where) return err("Dites-nous où réaliser la prestation.");
      if (state.where === "domicile" && state.address.length < 3) return err("Indiquez votre adresse ou votre quartier.", $("#address"));
    }
    if (step === 3) {
      if (!state.day) return err("Choisissez un jour.");
      if (!state.slot) return err("Choisissez une heure.");
    }
    if (step === 4) {
      if (state.name.length < 2) return err("Indiquez votre nom.", $("#name"));
      const digits = state.phone.replace(/\D/g, "");
      if (digits.length < 9) return err("Indiquez un numéro de téléphone valide (9 chiffres).", $("#phone"));
    }
    return true;
  }
  $("#next").addEventListener("click", () => {
    if (!validate()) return;
    if (step < steps.length - 1) { go(step + 1); scrollWizard(); }
    else confirmBooking();
  });
  $("#prev").addEventListener("click", () => { go(step === 2 && skipVeh() ? 0 : step - 1); scrollWizard(); });
  function scrollWizard() {
    const r = $("#wizard").getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.5) $("#wizard").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  go(0);

  function makeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = ""; for (let i = 0; i < 4; i++) s += chars[(Math.random() * chars.length) | 0];
    return "DBG-" + s;
  }
  function message() {
    const tot = total();
    const lines = [
      `Bonjour Diagne Business Group 👋`,
      `Je souhaite réserver :`,
      ``,
      `🎫 Ticket : ${code}`,
      `🧽 Prestation : ${state.svc.name}`,
      state.extras.size ? `➕ Options : ${[...state.extras].map((id) => EXTRAS.find((e) => e.id === id).name).join(", ")}` : null,
      !state.svc.home ? `🚗 Véhicule : ${state.veh.name}${state.model ? " — " + state.model : ""}` : null,
      `📍 Lieu : ${state.where === "station" ? "à la station (Parcelles Assainies U16)" : "à domicile — " + state.address}`,
      `📅 Créneau : ${whenLabel()}`,
      `💰 Total estimé : ${tot == null ? "sur devis" : fmt(tot)}`,
      ``,
      `👤 ${state.name} — ${state.phone}`,
      state.note ? `📝 ${state.note}` : null,
      ``,
      `Merci de me confirmer le créneau.`,
    ];
    return lines.filter((l) => l !== null).join("\n");
  }
  function slotDate() {
    const d = new Date(state.day); const [hh, mm] = state.slot.split(":").map(Number);
    d.setHours(hh, mm, 0, 0); return d;
  }

  function confirmBooking() {
    code = makeCode();
    $("#tCode").textContent = "N° " + code;
    const msg = message();
    $("#waLink").href = wa(msg);
    $("#smsLink").href = `sms:+${WHATSAPP}?&body=${encodeURIComponent(msg)}`;
    $("#doneName").textContent = state.name.split(" ")[0] + " !";
    $("#doneCode").textContent = code;
    $("#done").hidden = false;
    $("#wizard").style.display = "none";
    saveMine();
    $("#done").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  // .ics calendar file
  $("#icsBtn").addEventListener("click", () => {
    const start = slotDate();
    const end = new Date(start.getTime() + (state.svc.dur || 60) * 60000);
    const f = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const loc = state.where === "station" ? "Diagne Business Group, Parcelles Assainies Unité 16, Dakar" : state.address;
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Diagne Business Group//Reservation//FR", "BEGIN:VEVENT",
      `UID:${code}@diagnebusinessgroup`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
      `SUMMARY:${state.svc.name} — Diagne Business Group (${code})`, `LOCATION:${loc}`,
      `DESCRIPTION:Réservation ${code}. Contact : +221 77 284 59 35`,
      "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:Lavage DBG dans 1 heure", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = `${code}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $("#restart").addEventListener("click", () => {
    Object.assign(state, { svc: null, veh: null, where: null, day: null, slot: null, address: "", model: "", note: "" });
    state.extras.clear();
    $$(".tile").forEach((t) => t.setAttribute("aria-pressed", "false"));
    $$("#extraChecks input").forEach((i) => (i.checked = false));
    $$(".day").forEach((x) => x.setAttribute("aria-selected", "false"));
    ["model", "address", "note"].forEach((id) => ($("#" + id).value = ""));
    $("#addrField").hidden = true;
    $("#extraChecks").hidden = false;
    $("#tCode").textContent = "N° — — — —";
    $("#done").hidden = true;
    $("#wizard").style.display = "";
    go(0); update();
    $("#wizard").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  // pre-select from other parts of the page
  function preselect(svcId, vehId) {
    if (!$("#done").hidden) $("#restart").click();
    const t = $(`#svcTiles [data-svc="${svcId}"]`);
    if (t) t.click();
    if (vehId && svcId !== "tapis") { const v = $(`#vehTiles [data-veh="${vehId}"]`); if (v) v.click(); }
    go(0);
    $("#reserver").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  $$("[data-pick]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); preselect(a.dataset.pick); }));

  // my tickets (localStorage)
  const KEY = "dbg-tickets";
  const readMine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  function saveMine() {
    const list = readMine().filter((x) => new Date(x.at).getTime() > Date.now() - 86400000);
    list.unshift({ code, svc: state.svc.name, at: slotDate().toISOString(), when: whenLabel(), msg: message() });
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 6))); } catch {}
    renderMine();
  }
  function renderMine() {
    const list = readMine().filter((x) => new Date(x.at).getTime() > Date.now() - 86400000);
    $("#mine").hidden = !list.length;
    $("#mineList").innerHTML = list.map((x, i) =>
      `<li><span><b>${x.code}</b> · ${x.svc}</span><span>${x.when}</span><span><a href="${wa(x.msg)}" target="_blank" rel="noopener" style="color:#8fd3ff">Renvoyer</a> · <button data-del="${i}">Retirer</button></span></li>`).join("");
  }
  $("#mineList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const list = readMine(); list.splice(+b.dataset.del, 1);
    localStorage.setItem(KEY, JSON.stringify(list)); renderMine();
  });
  renderMine();
  update();

  /* ---------------- quick WhatsApp links ---------------- */
  $$("[data-wa]").forEach((a) => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  $("#aibdForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const when = f.get("when") ? new Date(f.get("when")) : null;
    const whenTxt = when ? `${DAYN[when.getDay()]} ${when.getDate()} ${MONTHN[when.getMonth()]} à ${pad(when.getHours())}:${pad(when.getMinutes())}` : "";
    const msg = `Bonjour DBG ✈️\nJe souhaite un transfert ${f.get("dir")}.\n📍 Quartier : ${f.get("place")}\n📅 ${whenTxt}\n👥 ${f.get("pax")}\nMerci de me donner le tarif et de confirmer.`;
    open(wa(msg), "_blank", "noopener");
  });
  // min date for AIBD = now
  (() => {
    const n = new Date(Date.now() + 60 * 60000);
    $('#aibdForm [name="when"]').min = `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}T${pad(n.getHours())}:${pad(n.getMinutes())}`;
  })();

  /* ---------------- tips ---------------- */
  const TIPS = [
    { c: "ext", t: "Ne lavez jamais en plein soleil", p: "Entre 12h et 16h, l'eau sèche trop vite et laisse des traces calcaires sur la carrosserie et les vitres.", pro: "Lavez tôt le matin ou en fin d'après-midi, à l'ombre." },
    { c: "saison", t: "Harmattan : dépoussiérez, ne frottez pas", p: "La poussière fine du désert agit comme du papier de verre. Un chiffon sec la fait rayer la peinture.", pro: "Rincez d'abord à grande eau, puis essuyez à la microfibre humide." },
    { c: "ext", t: "Le sel marin, ennemi silencieux", p: "Corniche, Ngor, Yoff : l'air salin attaque le dessous de caisse et les joints de portière.", pro: "Un rinçage du bas de caisse toutes les 2 semaines suffit à limiter la rouille." },
    { c: "int", t: "Protégez le tableau de bord", p: "Le soleil sénégalais craquelle les plastiques et décolore les sièges en quelques mois.", pro: "Pare-soleil + produit plastique anti-UV une fois par mois." },
    { c: "saison", t: "Après l'hivernage, pensez moquette", p: "Chaussures mouillées et boue : l'humidité s'installe sous les tapis et donne une odeur de moisi.", pro: "Un shampoing moquette en fin de saison des pluies évite les mauvaises odeurs toute l'année." },
    { c: "int", t: "Deux seaux, zéro rayure", p: "Un seau pour le savon, un seau pour rincer l'éponge : le sable reste au fond au lieu de retourner sur la voiture.", pro: "C'est la règle n°1 de notre équipe." },
    { c: "ext", t: "Les jantes en dernier… avec une autre éponge", p: "La poussière de frein est abrasive et grasse. Ne la promenez pas sur la peinture.", pro: "Éponge dédiée et brosse souple pour les jantes." },
    { c: "maison", t: "Tapis : aspirez dans les deux sens", p: "Le sable s'enfonce entre les fibres. Aspirer dans le sens du poil puis à contre-poil remonte les grains.", pro: "Un nettoyage en profondeur 2 fois par an ravive les couleurs." },
    { c: "maison", t: "Tache sur le canapé ? Tamponnez", p: "Frotter étale la tache et abîme le tissu. Tamponnez avec un linge blanc et de l'eau froide.", pro: "Évitez l'eau chaude sur le sang et les sauces : elle fixe la tache." },
    { c: "int", t: "La clim sent mauvais ?", p: "Le filtre d'habitacle s'encrasse vite avec la poussière de Dakar et devient un nid à bactéries.", pro: "Changez-le une fois par an, et faites une désodorisation." },
  ];
  $("#tipCards").innerHTML = TIPS.map((t, i) => {
    const cat = { ext: "Carrosserie", int: "Intérieur", saison: "Saisons", maison: "Maison" }[t.c];
    return `<article class="card reveal" data-c="${t.c}"><span class="card__n">${pad(i + 1)}</span><span class="card__cat mono">${cat}</span><h3>${t.t}</h3><p>${t.p}</p><p class="pro"><b>L'ASTUCE DBG ·</b> ${t.pro}</p></article>`;
  }).join("");
  $(".tips__filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    $$(".tips__filters .chip").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", String(x === b)); });
    $$("#tipCards .card").forEach((c) => (c.hidden = b.dataset.f !== "all" && c.dataset.c !== b.dataset.f));
  });

  /* ---------------- stamps & reveal ---------------- */
  const stamps = $$(".stamps .s:not(.s--free)");
  stamps.forEach((s, i) => s.style.setProperty("--r", `${(i % 2 ? 6 : -8) + i}deg`));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      if (en.target.classList.contains("stamps")) {
        stamps.forEach((s, i) => setTimeout(() => s.classList.add("is-stamped"), reduce ? 0 : 250 * i));
      } else en.target.classList.add("is-in");
      io.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  $$(".sec-head, .dish, .b, .card, details, .loyal__card").forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  io.observe($(".stamps"));
})();
