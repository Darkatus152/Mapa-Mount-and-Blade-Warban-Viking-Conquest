(() => {
  // ==================== ESTILOS DE LA PARTE 3 ====================
  const style = document.createElement("style");
  style.textContent = `
    .info-card { max-height: 78vh; overflow-y: auto; }
    .info-section {
      border-top: 1px solid rgba(255,255,255,.08);
      margin-top: 8px; padding-top: 8px; font-size: 11.5px;
    }
    .info-section-title {
      font-weight: 700; color: var(--gold-soft); margin-bottom: 5px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .journal-btns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 6px; }
    .j-btn {
      background: #121a22; border: 1px solid var(--border); color: var(--muted);
      padding: 5px 4px; border-radius: 6px; font-size: 11px; font-weight: 600;
      cursor: pointer; text-align: center; transition: .15s;
    }
    .j-btn:hover { border-color: var(--gold); color: var(--text); }
    .j-btn.on-visited { background: rgba(72,184,133,.22); border-color: var(--safe); color: #9be8c2; }
    .j-btn.on-workshop { background: rgba(217,164,65,.24); border-color: var(--gold); color: var(--gold-soft); }
    .j-btn.on-completed { background: rgba(181,137,230,.24); border-color: var(--purple); color: #e0c7ff; }
    .j-note {
      width: 100%; background: #0e151c; border: 1px solid var(--border); color: var(--text);
      border-radius: 6px; padding: 6px 8px; font-size: 11.5px; resize: vertical;
      min-height: 44px; font-family: inherit; outline: none;
    }
    .j-note:focus { border-color: var(--gold); }
    .troop-box {
      background: #121a22; border: 1px solid var(--border); border-radius: 6px;
      padding: 7px 9px; line-height: 1.45; color: var(--muted);
    }
    .troop-box strong { color: var(--text); }
    .stop-row {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      background: #121a22; border: 1px solid var(--border); border-radius: 6px;
      padding: 5px 7px; font-size: 11.5px;
    }
    .stop-num {
      width: 18px; height: 18px; border-radius: 50%; background: var(--gold); color: #111;
      font-weight: 800; font-size: 10.5px; display: inline-grid; place-items: center; flex-shrink: 0;
    }
    .stop-mini-btn {
      background: transparent; border: 1px solid var(--border); color: var(--muted);
      border-radius: 4px; padding: 1px 5px; font-size: 10px; cursor: pointer;
    }
    .stop-mini-btn:hover { border-color: var(--gold); color: var(--gold-soft); }
    .journal-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 8px; }
    .j-stat {
      background: #121a22; border: 1px solid var(--border); border-radius: 6px;
      padding: 6px 4px; text-align: center; cursor: pointer; transition: .15s;
    }
    .j-stat:hover, .j-stat.active { border-color: var(--gold); background: #1c2836; }
    .j-stat b { display: block; font-size: 14px; color: var(--gold-soft); }
    .j-stat span { font-size: 10px; color: var(--muted); }
    .j-list { display: flex; flex-direction: column; gap: 4px; max-height: 150px; overflow-y: auto; margin-bottom: 8px; }
    .j-list-row {
      display: flex; justify-content: space-between; align-items: center; gap: 6px;
      background: #121a22; padding: 5px 8px; border-radius: 5px; font-size: 11px; cursor: pointer;
    }
    .j-list-row:hover { background: #1e2c3a; }
    .comp-item {
      background: #121a22; border: 1px solid var(--border); border-radius: 6px;
      padding: 6px 8px; margin-top: 5px; font-size: 11px; line-height: 1.4;
    }
    .preset-row { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
  `;
  document.head.appendChild(style);

  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  // ==================== CAPA SVG PARA EL DIARIO ====================
  const journalLayer = mk("g", { id: "journalLayer", style: "pointer-events:none;" });
  el("viewport").insertBefore(journalLayer, el("focusLayer"));

  // ==================== 1. GUÍA DE TROPAS Y COMPAÑEROS ====================
  const TROOP_GUIDES = {
    norse: {
      name: "Nórdicos (Dinamarca, Noruega, Laithlind)",
      kingdoms: ["Danmark", "Northvegr", "Laithlind"],
      infantry: "Boandi (Campesino libre) → Vikingr / Drengr → Hirðmaðr → Huskarl / Berserker",
      ranged: "Skirmisher / Arquero nórdico (jabalinas y arcos cortos)",
      cavalry: "Sin caballería pesada (enfoque 100% muro de escudos y combate naval)",
      tip: "La mejor infantería pesada y naval del juego. Recuerda reclutar Berserkers también en el Templo de Odín y el Templo de Thor."
    },
    saxon: {
      name: "Anglosajones (Wessex, Mercia, Anglia Oriental, Northumbria)",
      kingdoms: ["West Seaxe", "Mierce", "East Engle", "Northhymbre"],
      infantry: "Gebur → Fyrdman → Hearthweru / Thegn → Huskarl sajón",
      ranged: "Hostigadores con jabalina y arqueros sajones",
      cavalry: "Jinetes ligeros (útiles para flanquear, no para cargas frontales)",
      tip: "Muy equilibrados y con excelente armadura en niveles altos. Sus muros de escudos aguantan muy bien contra ataques vikingos."
    },
    irish: {
      name: "Irlandeses (Aileach, Uladh, Mide, Connachta, Laigin, Mumain, Osraige)",
      kingdoms: ["Aileach", "Uladh", "Mide", "Connachta", "Laigin", "Mumain", "Osraige"],
      infantry: "Ceithern → Ostman / Curaidh → Campeón irlandés (alta movilidad)",
      ranged: "Excelentes lanzadores de jabalinas (hostigadores muy letales)",
      cavalry: "Jinetes ligeros con jabalina",
      tip: "Tienen menos armadura pesada que nórdicos o sajones, pero destrozan formaciones con lluvias de jabalinas antes del choque."
    },
    briton: {
      name: "Britanos y Galeses (Gwynedd, Brycheiniog, Glywyssing, Cornubia, Alt Clut)",
      kingdoms: ["Gwynedd", "Brycheiniog", "Glywyssing", "Cornubia", "Alt Clut"],
      infantry: "Lanceros britanos → Teulu (buena defensa contra caballería)",
      ranged: "Saethydd (arqueros largos galeses — los mejores arqueros del mapa)",
      cavalry: "Caballería media/pesada britana (la mejor de las islas)",
      tip: "Si buscas arqueros de largo alcance para asedios y batallas campales, recluta en aldeas galesas (Gwynedd / Brycheiniog)."
    },
    pict: {
      name: "Pictos / Escoceses (Alban)",
      kingdoms: ["Alban"],
      infantry: "Guerreros pictos ligeros y lanceros rápidos",
      ranged: "Ballesteros pictos (única cultura con ballestas) y hostigadores",
      cavalry: "Caballería ligera de acoso",
      tip: "Sus ballesteros perforan armaduras pesadas a distancia, ideales para ablandar muros de escudos enemigos."
    },
    frisian: {
      name: "Frisios (Frisia)",
      kingdoms: ["Friese"],
      infantry: "Campesino frisio → Wigand (Guerrero) → Veterano frisio",
      ranged: "Hostigadores y lanceros ligeros",
      cavalry: "Riddere (Jinete frisio — caballería rápida y versátil)",
      tip: "Buena combinación de infantería sólida (Wigand) y caballería (Riddere) para flanquear en tierra, aunque cara en salarios."
    }
  };

  const KINGDOM_TO_TROOP = {};
  Object.values(TROOP_GUIDES).forEach(g => g.kingdoms.forEach(k => KINGDOM_TO_TROOP[k] = g));

  const SPECIAL_RECRUITS = {
    "Muro de Adriano": "Recluta fijo: entrega 8 sacos de trigo al viejo romano para unir al compañero Caio (gran explorador).",
    "Templo de Odín": "Permite reclutar Berserkers nórdicos tras hacer ofrendas y ganar favor pagano.",
    "Templo de Thor": "Permite reclutar Berserkers nórdicos tras hacer ofrendas y ganar favor pagano.",
    "Jorvik": "En Modo Historia aquí se recluta el compañero Helgi.",
    "Dunwic": "Aquí se encuentra el armero maestro Aedwine para fabricar equipo a medida."
  };

  const COMPANIONS = [
    { name:"Beda", role:"Médico / Erudito", skills:"Cirugía, Primeros auxilios, Tratamiento de heridas", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Caio", role:"Explorador", skills:"Orientación, Rastreo, Oteo", faith:"Pagano", where:"Fijo en el Muro de Adriano (lleva 8 de trigo)", place:"Muro de Adriano" },
    { name:"Bodo", role:"Explorador / Táctico", skills:"Orientación, Rastreo, Persuasión", faith:"Cristiano", where:"Modo Historia / Tabernas" },
    { name:"Reinhard", role:"Comercio / Apoyo", skills:"Comercio, Habilidades de grupo", faith:"Cristiano", where:"Modo Historia / Tabernas" },
    { name:"Brunhild", role:"Combate", skills:"Primera línea, Muro de escudos", faith:"Pagano", where:"Modo Historia / Tabernas" },
    { name:"Egil", role:"Combate", skills:"Infantería pesada nórdica", faith:"Pagano", where:"Modo Historia / Tabernas" },
    { name:"Solveig", role:"Combate", skills:"Escudera nórdica, Entrenamiento", faith:"Pagano", where:"Modo Historia / Tabernas" },
    { name:"Helgi", role:"Combate", skills:"Guerrero nórdico", faith:"Pagano", where:"Jorvik (Modo Historia) / Tabernas", place:"Jorvik" },
    { name:"Asbjorn", role:"Combate", skills:"Infantería pesada, Saqueo", faith:"Pagano", where:"Tabernas (rotativo)" },
    { name:"Clovis", role:"Combate / Noble", skills:"Táctica, Combate pesado", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Dwywei", role:"Combate / Proyectiles", skills:"Arco, Agilidad", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Morgant", role:"Combate / Proyectiles", skills:"Jabalinas, Hostigamiento", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Donnchadh", role:"Combate", skills:"Luchador irlandés rápido", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Ailchu", role:"Combate", skills:"Combate cuerpo a cuerpo", faith:"Cristiano", where:"Tabernas (rotativo)" },
    { name:"Ceawlin", role:"Combate", skills:"Infantería sajona", faith:"Cristiano", where:"Tabernas (rotativo)" }
  ];

  // ==================== 2. DIARIO DE PROGRESO Y TALLERES PROPIOS ====================
  let journal = JSON.parse(localStorage.getItem("vc_journal_v1") || "{}");
  let journalFilter = "all"; // "all" | "visited" | "workshop" | "completed"

  function saveJournal() {
    localStorage.setItem("vc_journal_v1", JSON.stringify(journal));
    renderJournalLayer();
    renderJournalPanel();
  }

  function getEntry(name) {
    return journal[name] || { visited: false, workshop: false, workshopType: "Cervecería", completed: false, note: "" };
  }

  function updateEntry(name, patch) {
    const cur = { ...getEntry(name), ...patch };
    if (!cur.visited && !cur.workshop && !cur.completed && !cur.note.trim()) {
      delete journal[name];
    } else {
      journal[name] = cur;
    }
    saveJournal();
  }

  function renderJournalLayer() {
    journalLayer.innerHTML = "";
    ALL_PLACES.forEach(p => {
      const e = journal[p.name];
      if (!e) return;
      if (!e.visited && !e.workshop && !e.completed) return;

      const g = mk("g", { class: "keep-size", "data-x": p.x, "data-y": p.y, style: "pointer-events:none;" });
      if (e.workshop) {
        g.appendChild(mk("circle", { cx: 8, cy: -8, r: 5.3, fill: "#132e22", stroke: "#48b885", "stroke-width": 1.3 }));
        const t = mk("text", { x: 8, y: -5.3, "text-anchor": "middle", fill: "#9be8c2", "font-size": "7px" });
        t.textContent = "⚒";
        g.appendChild(t);
      }
      if (e.completed) {
        g.appendChild(mk("circle", { cx: 8, cy: 7.5, r: 4.8, fill: "#281a38", stroke: "#c292f2", "stroke-width": 1.2 }));
        const t = mk("text", { x: 8, y: 10.1, "text-anchor": "middle", fill: "#e6d0ff", "font-size": "7px" });
        t.textContent = "★";
        g.appendChild(t);
      } else if (e.visited) {
        g.appendChild(mk("circle", { cx: 8, cy: 7.5, r: 4.5, fill: "#10281d", stroke: "#48b885", "stroke-width": 1.2 }));
        const t = mk("text", { x: 8, y: 10, "text-anchor": "middle", fill: "#7be0b0", "font-size": "6.8px" });
        t.textContent = "✓";
        g.appendChild(t);
      }
      journalLayer.appendChild(g);
    });
    updateTransform();
  }

  // ==================== 3. PLANIFICADOR DE RUTAS MULTIPARADA ====================
  let routeStops = []; // array de IDs de ALL_PLACES

  function renderMultiRoute() {
    const ml = el("measureLayer");
    ml.innerHTML = "";
    const listBox = el("multiStopsList");
    const outBox = el("multiRouteOutput");
    listBox.innerHTML = "";
    outBox.innerHTML = "";

    const stops = routeStops.map(id => ALL_PLACES.find(p => p.id === id)).filter(Boolean);
    if (!stops.length) {
      listBox.innerHTML = `<div style="font-size:11px; color:var(--muted); padding:4px 0;">Añade 2 o más paradas desde el selector o desde la tarjeta de cualquier lugar.</div>`;
      return;
    }

    let totalSea = 0, totalLand = 0, missingPort = false;
    const legs = [];

    stops.forEach((p, idx) => {
      if (!p.port) missingPort = true;

      // Lista en sidebar
      const row = document.createElement("div");
      row.className = "stop-row";
      row.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px; min-width:0;">
          <span class="stop-num">${idx + 1}</span>
          <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer;" title="${esc(p.name)}">${esc(p.name)}${p.port ? " ⚓" : ""}</span>
        </div>
        <div style="display:flex; gap:3px; flex-shrink:0;">
          <button class="stop-mini-btn" data-act="up" title="Subir">↑</button>
          <button class="stop-mini-btn" data-act="down" title="Bajar">↓</button>
          <button class="stop-mini-btn" data-act="del" title="Quitar">✕</button>
        </div>
      `;
      row.querySelector("span[title]").onclick = () => focusCoords(p.x, p.y, 2.8);
      row.querySelector('[data-act="up"]').onclick = () => {
        if (idx === 0) return;
        [routeStops[idx - 1], routeStops[idx]] = [routeStops[idx], routeStops[idx - 1]];
        renderMultiRoute();
      };
      row.querySelector('[data-act="down"]').onclick = () => {
        if (idx === stops.length - 1) return;
        [routeStops[idx + 1], routeStops[idx]] = [routeStops[idx], routeStops[idx + 1]];
        renderMultiRoute();
      };
      row.querySelector('[data-act="del"]').onclick = () => {
        routeStops.splice(idx, 1);
        renderMultiRoute();
      };
      listBox.appendChild(row);

      // Segmento al siguiente punto
      if (idx > 0) {
        const prev = stops[idx - 1];
        const dist = Math.hypot(p.x - prev.x, p.y - prev.y);
        const sDays = dist / 245;
        const lDays = dist / 130;
        totalSea += sDays;
        totalLand += lDays;
        legs.push(`${idx}. ${prev.name} → ${p.name}: <strong>${sDays.toFixed(1)}d</strong> barco / ${lDays.toFixed(1)}d tierra`);

        ml.appendChild(mk("line", {
          x1: prev.x, y1: prev.y, x2: p.x, y2: p.y,
          stroke: "#ffca58", "stroke-width": 2.6, "stroke-dasharray": "6 4",
          "marker-end": "url(#arrowGold)"
        }));
      }

      // Insignia numerada en el mapa
      const bg = mk("g", { class: "keep-size", "data-x": p.x, "data-y": p.y, style: "pointer-events:none;" });
      bg.appendChild(mk("circle", { cx: 0, cy: -11, r: 6.2, fill: idx === 0 ? "#48b885" : "#ffca58", stroke: "#091017", "stroke-width": 1.4 }));
      const nt = mk("text", { x: 0, y: -8.3, "text-anchor": "middle", fill: "#091017", "font-size": "8px", "font-weight": "800" });
      nt.textContent = String(idx + 1);
      bg.appendChild(nt);
      ml.appendChild(bg);
    });

    if (stops.length >= 2) {
      let html = `<div class="alert alert-ok">
        <strong>Total (${stops.length - 1} tramos):</strong><br>
        ⚓ En barco: <strong>~${totalSea.toFixed(1)} días</strong> · 🥾 Por tierra: <strong>~${totalLand.toFixed(1)} días</strong>
        <div style="margin-top:5px; font-size:10.5px; opacity:.9; line-height:1.45;">${legs.join("<br>")}</div>
      </div>`;
      if (missingPort) {
        html += `<div class="alert alert-warn">Alguna parada no tiene puerto directo: requerirá desembarco costero y tramo a pie.</div>`;
      }
      outBox.innerHTML = html;
    }

    updateTransform();
  }

  function addStopById(id) {
    if (!id) return;
    routeStops.push(Number(id));
    renderMultiRoute();
  }

  function loadPreset(names) {
    routeStops = names.map(n => ALL_PLACES.find(p => p.name === n)?.id).filter(Boolean);
    renderMultiRoute();
    const first = ALL_PLACES.find(p => p.id === routeStops[0]);
    if (first) focusCoords(first.x, first.y, 1.35);
  }

  // ==================== 4. CONSTRUIR UI EN #infoCard, #tab-tools Y #tab-campaign ====================

  // 4A. Enriquecer la tarjeta flotante (#infoCard)
  const infoCard = el("infoCard");
  const infoActions = infoCard.querySelector(".info-actions");

  const troopSection = document.createElement("div");
  troopSection.className = "info-section";
  troopSection.id = "infoTroopSection";

  const journalSection = document.createElement("div");
  journalSection.className = "info-section";
  journalSection.id = "infoJournalSection";

  infoCard.insertBefore(troopSection, infoActions);
  infoCard.insertBefore(journalSection, infoActions);

  // Actualizar textos y comportamiento de botones de ruta en #infoCard
  el("btnSetFrom").textContent = "🚩 Iniciar ruta aquí";
  el("btnSetTo").textContent = "+ Añadir parada";
  el("btnSetFrom").onclick = () => {
    if (!state.selected) return;
    routeStops = [state.selected.id];
    renderMultiRoute();
    document.querySelector('.tab-btn[data-tab="tools"]').click();
  };
  el("btnSetTo").onclick = () => {
    if (!state.selected) return;
    addStopById(state.selected.id);
    document.querySelector('.tab-btn[data-tab="tools"]').click();
  };

  function updateInfoCardExtras(p) {
    if (!p) return;

    // 1) Tropas del reino y recluta especial
    const tg = KINGDOM_TO_TROOP[p.kingdom];
    const specRecruit = SPECIAL_RECRUITS[p.name] || "";
    if (tg || specRecruit) {
      troopSection.style.display = "";
      troopSection.innerHTML = `
        <div class="info-section-title"><span>⚔ Tropas y reclutas (${esc(kLabel(p.kingdom))})</span></div>
        <div class="troop-box">
          ${specRecruit ? `<div style="color:var(--gold-soft); margin-bottom:4px;">★ ${esc(specRecruit)}</div>` : ""}
          ${tg ? `
            <div><strong>Infantería:</strong> ${esc(tg.infantry)}</div>
            <div><strong>Distancia:</strong> ${esc(tg.ranged)}</div>
            <div style="margin-top:3px; font-size:11px;">${esc(tg.tip)}</div>
          ` : ""}
        </div>
      `;
    } else {
      troopSection.style.display = "none";
    }

    // 2) Diario de progreso en la tarjeta
    const entry = getEntry(p.name);
    const showWorkshopType = entry.workshop;
    journalSection.innerHTML = `
      <div class="info-section-title"><span>📓 Mi progreso aquí</span></div>
      <div class="journal-btns">
        <button class="j-btn ${entry.visited ? "on-visited" : ""}" id="jBtnVis">✓ Visitado</button>
        <button class="j-btn ${entry.workshop ? "on-workshop" : ""}" id="jBtnShop">⚒ Mi taller</button>
        <button class="j-btn ${entry.completed ? "on-completed" : ""}" id="jBtnComp">★ Completado</button>
      </div>
      ${showWorkshopType ? `
        <select id="jShopType" style="margin-bottom:6px; padding:5px 8px; font-size:11.5px;">
          ${["Cervecería","Herrería","Telar de lana","Curtiduría","Prensa de aceite","Prensa de vino","Otro taller"].map(t =>
            `<option value="${t}" ${entry.workshopType === t ? "selected" : ""}>Negocio: ${t}</option>`
          ).join("")}
        </select>
      ` : ""}
      <textarea class="j-note" id="jNoteInput" placeholder="Nota personal (ej: lana barata, misión pendiente, relación)...">${esc(entry.note)}</textarea>
    `;

    el("jBtnVis").onclick = () => { updateEntry(p.name, { visited: !getEntry(p.name).visited }); updateInfoCardExtras(p); };
    el("jBtnShop").onclick = () => { updateEntry(p.name, { workshop: !getEntry(p.name).workshop }); updateInfoCardExtras(p); };
    el("jBtnComp").onclick = () => { updateEntry(p.name, { completed: !getEntry(p.name).completed }); updateInfoCardExtras(p); };
    const st = el("jShopType");
    if (st) st.onchange = e => updateEntry(p.name, { workshopType: e.target.value });
    el("jNoteInput").oninput = e => updateEntry(p.name, { note: e.target.value });
  }

  // Interceptar selectPlace global
  const _origSelectPlace = selectPlace;
  selectPlace = function(p, doFocus = true) {
    _origSelectPlace(p, doFocus);
    updateInfoCardExtras(p);
  };

  // 4B. Reemplazar el medidor simple en #tab-tools por el Planificador Multiparada + Diario
  const toolsTab = el("tab-tools");
  const oldRouteCard = el("routeFrom")?.closest(".card");
  if (oldRouteCard) oldRouteCard.style.display = "none";

  const multiCard = document.createElement("div");
  multiCard.className = "card";
  multiCard.innerHTML = `
    <h3>🧭 Planificador de rutas (multiparada)</h3>
    <div class="preset-row">
      <span class="chip" id="preNorth">Mar del Norte</span>
      <span class="chip" id="preWool">Ruta de la Lana</span>
      <span class="chip" id="preIrish">Mar de Irlanda</span>
    </div>
    <div style="display:flex; gap:6px; margin-bottom:8px;">
      <select id="multiStopSelect" style="flex:1;"></select>
      <button class="btn" id="btnAddStop" style="width:auto; padding:8px 11px;">+ Parada</button>
    </div>
    <div id="multiStopsList" style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;"></div>
    <div style="display:flex; gap:6px;">
      <button class="btn-ghost" id="btnCloseLoop" style="flex:1">↩ Cerrar circuito</button>
      <button class="btn-ghost" id="btnClearMulti">Limpiar</button>
    </div>
    <div id="multiRouteOutput"></div>
  `;

  const journalCard = document.createElement("div");
  journalCard.className = "card";
  journalCard.innerHTML = `
    <h3>📓 Mi diario y talleres propios</h3>
    <div class="journal-stats" id="journalStats">
      <div class="j-stat" data-jf="visited"><b id="cntVis">0</b><span>Visitados</span></div>
      <div class="j-stat" data-jf="workshop"><b id="cntShop">0</b><span>Mis talleres</span></div>
      <div class="j-stat" data-jf="completed"><b id="cntComp">0</b><span>Completados</span></div>
    </div>
    <div class="j-list" id="journalList"></div>
    <div style="display:flex; gap:6px;">
      <button class="btn-ghost" id="btnExportJournal" style="flex:1">💾 Exportar respaldo</button>
      <button class="btn-ghost" id="btnImportJournal" style="flex:1">📂 Importar</button>
      <input type="file" id="journalFileInput" accept=".json" style="display:none;" />
    </div>
    <div id="journalMsg" style="font-size:11px; color:#9be8c2; margin-top:5px;"></div>
  `;

  toolsTab.insertBefore(journalCard, toolsTab.firstChild);
  toolsTab.insertBefore(multiCard, toolsTab.firstChild);

  // Poblar selector de paradas
  const stopSel = el("multiStopSelect");
  [...ALL_PLACES].filter(p => p.type !== "danger").sort((a,b) => a.name.localeCompare(b.name, "es")).forEach(p => {
    stopSel.add(new Option(`${p.name} (${kLabel(p.kingdom)})${p.port ? " ⚓" : ""}`, p.id));
  });

  el("btnAddStop").onclick = () => addStopById(stopSel.value);
  el("btnCloseLoop").onclick = () => {
    if (routeStops.length >= 2 && routeStops[routeStops.length - 1] !== routeStops[0]) {
      routeStops.push(routeStops[0]);
      renderMultiRoute();
    }
  };
  el("btnClearMulti").onclick = () => { routeStops = []; renderMultiRoute(); };
  el("preNorth").onclick = () => loadPreset(["Ribe", "Tunsberg", "Dunwic", "Dorestad", "Ribe"]);
  el("preWool").onclick = () => loadPreset(["Dunwic", "Lundenwic", "Jorvik", "Ribe", "Tunsberg"]);
  el("preIrish").onclick = () => loadPreset(["Dubh Linn", "Ynys Mon", "Caer Dyf", "Bosvenegh", "Dubh Linn"]);

  function renderJournalPanel() {
    const entries = Object.entries(journal);
    el("cntVis").textContent = entries.filter(([,e]) => e.visited).length;
    el("cntShop").textContent = entries.filter(([,e]) => e.workshop).length;
    el("cntComp").textContent = entries.filter(([,e]) => e.completed).length;

    document.querySelectorAll("#journalStats .j-stat").forEach(s => {
      s.classList.toggle("active", s.dataset.jf === journalFilter);
    });

    const list = el("journalList");
    list.innerHTML = "";
    const filtered = entries.filter(([,e]) => journalFilter === "all" ? true : !!e[journalFilter]);

    if (!filtered.length) {
      list.innerHTML = `<div style="font-size:11px; color:var(--muted); padding:4px 0;">Haz clic en cualquier lugar del mapa para marcarlo como Visitado, Mi taller o Completado.</div>`;
      return;
    }

    filtered.sort((a,b) => a[0].localeCompare(b[0], "es")).forEach(([name, e]) => {
      const p = ALL_PLACES.find(x => x.name === name);
      if (!p) return;
      const icons = `${e.visited ? "✓" : ""}${e.workshop ? " ⚒" : ""}${e.completed ? " ★" : ""}`.trim();
      const row = document.createElement("div");
      row.className = "j-list-row";
      row.innerHTML = `<span><strong>${esc(name)}</strong>${e.workshop ? ` <small style="color:var(--gold-soft)">(${esc(e.workshopType)})</small>` : ""}</span><span>${icons}</span>`;
      row.onclick = () => selectPlace(p, true);
      list.appendChild(row);
    });
  }

  document.querySelectorAll("#journalStats .j-stat").forEach(s => {
    s.onclick = () => {
      journalFilter = journalFilter === s.dataset.jf ? "all" : s.dataset.jf;
      renderJournalPanel();
    };
  });

  // Exportar / Importar respaldo JSON (incluye diario y marcadores personalizados)
  el("btnExportJournal").onclick = () => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      journal,
      customPins: state.customPins
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "respaldo_atlas_viking_conquest.json";
    a.click();
    URL.revokeObjectURL(a.href);
    el("journalMsg").textContent = "✔ Respaldo descargado (diario y marcadores).";
    setTimeout(() => el("journalMsg").textContent = "", 4000);
  };

  el("btnImportJournal").onclick = () => el("journalFileInput").click();
  el("journalFileInput").onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.journal && typeof data.journal === "object") {
          journal = { ...journal, ...data.journal };
          localStorage.setItem("vc_journal_v1", JSON.stringify(journal));
        }
        if (Array.isArray(data.customPins)) {
          state.customPins = data.customPins;
          localStorage.setItem("vc_custom_pins_v2", JSON.stringify(state.customPins));
          renderCustomPins();
        }
        renderJournalLayer();
        renderJournalPanel();
        el("journalMsg").textContent = "✔ Respaldo restaurado correctamente.";
      } catch {
        el("journalMsg").textContent = "⚠ El archivo no es un respaldo válido.";
      }
      setTimeout(() => el("journalMsg").textContent = "", 4500);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // 4C. Añadir interruptor de capa "Mi progreso y talleres" y tarjeta Guía de Tropas/Compañeros en #tab-campaign
  const customChkRow = el("chkCustom")?.closest(".toggle-row");
  if (customChkRow) {
    const jRow = document.createElement("div");
    jRow.className = "toggle-row";
    jRow.innerHTML = `<span>Mi progreso y talleres propios</span><input type="checkbox" id="chkJournal" checked>`;
    customChkRow.parentElement.appendChild(jRow);
    el("chkJournal").addEventListener("change", () => applyLayerVisibility());
  }

  const _origApplyVis = applyLayerVisibility;
  applyLayerVisibility = function() {
    _origApplyVis();
    const chkJ = el("chkJournal");
    if (chkJ) journalLayer.style.display = chkJ.checked ? "" : "none";
  };

  const guideCard = document.createElement("div");
  guideCard.className = "card";
  guideCard.innerHTML = `
    <h3>🛡 Guía de tropas y compañeros</h3>
    <select id="troopGuideSelect" style="margin-bottom:6px;">
      ${Object.entries(TROOP_GUIDES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}
    </select>
    <div class="troop-box" id="troopGuideOut" style="margin-bottom:8px;"></div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
      <strong style="color:var(--gold-soft); font-size:12px;">Compañeros (15)</strong>
      <select id="compFilterSelect" style="width:auto; padding:3px 6px; font-size:11px;">
        <option value="all">Todos</option>
        <option value="Médico">Médico / Apoyo</option>
        <option value="Explorador">Explorador</option>
        <option value="Pagano">Paganos</option>
        <option value="Cristiano">Cristianos</option>
      </select>
    </div>
    <div id="compGuideList" style="max-height:175px; overflow-y:auto;"></div>
  `;
  el("tab-campaign").appendChild(guideCard);

  function renderTroopGuide() {
    const g = TROOP_GUIDES[el("troopGuideSelect").value];
    if (!g) return;
    el("troopGuideOut").innerHTML = `
      <div><strong>Infantería:</strong> ${esc(g.infantry)}</div>
      <div><strong>A distancia:</strong> ${esc(g.ranged)}</div>
      <div><strong>Caballería:</strong> ${esc(g.cavalry)}</div>
      <div style="margin-top:4px; color:var(--gold-soft);">💡 ${esc(g.tip)}</div>
    `;
  }

  function renderCompanions() {
    const f = el("compFilterSelect").value;
    const list = el("compGuideList");
    list.innerHTML = "";
    COMPANIONS.filter(c => {
      if (f === "all") return true;
      if (f === "Pagano" || f === "Cristiano") return c.faith === f;
      if (f === "Médico") return c.role.includes("Médico") || c.role.includes("Comercio");
      return c.role.includes(f);
    }).forEach(c => {
      const div = document.createElement("div");
      div.className = "comp-item";
      div.innerHTML = `
        <div style="display:flex; justify-content:space-between;">
          <strong style="color:#fff;">${esc(c.name)}</strong>
          <span style="color:var(--gold-soft); font-size:10px;">${esc(c.role)} · ${esc(c.faith)}</span>
        </div>
        <div style="color:var(--muted);">${esc(c.skills)}</div>
        <div style="color:#9bcaff; font-size:10.5px;">📍 ${esc(c.where)}</div>
      `;
      if (c.place) {
        div.style.cursor = "pointer";
        div.onclick = () => {
          const target = ALL_PLACES.find(p => p.name === c.place);
          if (target) selectPlace(target, true);
        };
      }
      list.appendChild(div);
    });
  }

  el("troopGuideSelect").onchange = renderTroopGuide;
  el("compFilterSelect").onchange = renderCompanions;

  // Inicializar todo
  renderTroopGuide();
  renderCompanions();
  renderJournalPanel();
  renderJournalLayer();
  renderMultiRoute();
})();