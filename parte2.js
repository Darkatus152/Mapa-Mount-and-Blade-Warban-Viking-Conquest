(() => {
  // ==================== ESTILOS DE LA PARTE 2 ====================
  const style = document.createElement("style");
  style.textContent = `
    .mode-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 8px; }
    .mode-pill {
      background: #121a22; border: 1px solid var(--border); color: var(--muted);
      padding: 6px 4px; border-radius: 6px; font-size: 11px; font-weight: 600;
      cursor: pointer; text-align: center; transition: .15s;
    }
    .mode-pill.active { background: rgba(217,164,65,.2); border-color: var(--gold); color: var(--gold-soft); }
    .legend-grid { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; max-height: 135px; overflow-y: auto; }
    .legend-chip {
      display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px;
      background: #121a22; border: 1px solid var(--border); border-radius: 999px;
      padding: 3px 7px; color: var(--text); cursor: pointer; transition: .15s;
    }
    .legend-chip:hover { border-color: var(--gold); }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .heat-legend { display: flex; gap: 10px; font-size: 11px; margin: 7px 0; color: var(--muted); }
    .heat-badge { display: inline-flex; align-items: center; gap: 5px; }
    @keyframes heatPulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 0.9; }
    }
    .heat-ring { animation: heatPulse 2.4s ease-in-out infinite; }
  `;
  document.head.appendChild(style);

  // ==================== CAPAS SVG NUEVAS ====================
  const viewport = el("viewport");
  const dangerAreas = el("dangerAreasLayer");
  const kingdomGlowLayer = mk("g", { id: "kingdomGlowLayer", style: "pointer-events:none; display:none;" });
  const tradeHeatLayer = mk("g", { id: "tradeHeatLayer", style: "pointer-events:none;" });
  viewport.insertBefore(kingdomGlowLayer, dangerAreas);
  viewport.insertBefore(tradeHeatLayer, dangerAreas);

  // ==================== 1. COLORES POR REINO (21) Y CULTURA (6) ====================
  const KINGDOM_COLORS = {
    "Alban": "#48dbfb",
    "Alt Clut": "#ff9f43",
    "Brycheiniog": "#f368e0",
    "Connachta": "#7f8ff4",
    "Cornubia": "#c8d6e5",
    "Danmark": "#f9ca24",
    "East Engle": "#1dd1a1",
    "Friese": "#ff7f50",
    "Glywyssing": "#00d2d3",
    "Gwynedd": "#a29bfe",
    "Laigin": "#54a0ff",
    "Laithlind": "#e056fd",
    "Mide": "#feca57",
    "Mierce": "#ff6b6b",
    "Mumain": "#7bed9f",
    "Northhymbre": "#ffd32a",
    "Northvegr": "#ff5252",
    "Uladh": "#ff9ff3",
    "West Seaxe": "#45aaf2",
    "Osraige": "#eb4d4b",
    "Aileach": "#10ac84"
  };

  const CULTURES = [
    { id: "norse", name: "Nórdicos", color: "#ff5e57", kingdoms: ["Danmark", "Northvegr", "Laithlind"] },
    { id: "saxon", name: "Anglosajones", color: "#ffd32a", kingdoms: ["West Seaxe", "Mierce", "East Engle", "Northhymbre"] },
    { id: "irish", name: "Irlandeses", color: "#2ed573", kingdoms: ["Aileach", "Uladh", "Mide", "Connachta", "Laigin", "Mumain", "Osraige"] },
    { id: "briton", name: "Britanos / Galeses", color: "#45aaf2", kingdoms: ["Gwynedd", "Brycheiniog", "Glywyssing", "Cornubia", "Alt Clut"] },
    { id: "pict", name: "Pictos / Escoceses", color: "#be7bff", kingdoms: ["Alban"] },
    { id: "frisian", name: "Frisios", color: "#ff9f43", kingdoms: ["Friese"] }
  ];

  const KINGDOM_TO_CULTURE = {};
  CULTURES.forEach(c => c.kingdoms.forEach(k => KINGDOM_TO_CULTURE[k] = c));

  let colorMode = "type"; // "type" | "kingdom" | "culture"

  function applyColorMode(mode) {
    colorMode = mode;
    document.querySelectorAll(".mode-pill").forEach(b => b.classList.toggle("active", b.dataset.cmode === mode));

    kingdomGlowLayer.innerHTML = "";
    kingdomGlowLayer.style.display = mode === "type" ? "none" : "";

    const politicalTypes = ["town", "castle", "village"];
    ALL_PLACES.forEach(p => {
      if (!politicalTypes.includes(p.type)) return;
      const node = document.querySelector(`.marker-node[data-id="${p.id}"]`);
      if (!node) return;
      const shape = node.firstElementChild;
      if (!shape) return;

      if (!shape.hasAttribute("data-orig-fill")) {
        shape.setAttribute("data-orig-fill", shape.getAttribute("fill") || "");
      }

      if (mode === "type") {
        shape.setAttribute("fill", shape.getAttribute("data-orig-fill"));
      } else {
        const col = mode === "kingdom"
          ? (KINGDOM_COLORS[p.kingdom] || "#d9a441")
          : (KINGDOM_TO_CULTURE[p.kingdom]?.color || "#d9a441");
        shape.setAttribute("fill", col);

        // Halo suave de territorio en ciudades y castillos para distinguir fronteras
        if (p.type === "town" || p.type === "castle") {
          kingdomGlowLayer.appendChild(mk("circle", {
            cx: p.x, cy: p.y, r: p.type === "town" ? 24 : 15,
            fill: col, opacity: p.type === "town" ? 0.22 : 0.14
          }));
        }
      }
    });

    renderColorLegend();
  }

  function renderColorLegend() {
    const box = el("colorLegendBox");
    box.innerHTML = "";
    if (colorMode === "type") {
      box.innerHTML = `<span style="font-size:11px; color:var(--muted);">Mostrando colores originales por tipo (ciudad, castillo, aldea).</span>`;
      return;
    }

    if (colorMode === "culture") {
      CULTURES.forEach(c => {
        const chip = document.createElement("span");
        chip.className = "legend-chip";
        chip.title = c.kingdoms.map(kLabel).join(", ");
        chip.innerHTML = `<span class="legend-dot" style="background:${c.color}"></span>${c.name} (${c.kingdoms.length})`;
        chip.onclick = () => {
          const sample = ALL_PLACES.find(p => p.type === "town" && c.kingdoms.includes(p.kingdom));
          if (sample) focusCoords(sample.x, sample.y, 1.5);
        };
        box.appendChild(chip);
      });
    } else {
      KINGDOMS.forEach(k => {
        const col = KINGDOM_COLORS[k.id] || "#d9a441";
        const chip = document.createElement("span");
        chip.className = "legend-chip";
        chip.title = `Enfocar ${k.name}`;
        chip.innerHTML = `<span class="legend-dot" style="background:${col}"></span>${k.short}`;
        chip.onclick = () => {
          focusCoords(k.x, k.y, 2.0);
          el("kingdomSelect").value = k.id;
          el("kingdomSelect").dispatchEvent(new Event("change"));
        };
        box.appendChild(chip);
      });
    }
  }

  // ==================== 2. MAPA DE CALOR COMERCIAL ====================
  const TRADE_GOODS = {
    lana: {
      label: "🐑 Lana (oro rápido)",
      buyTip: "Compra barato en aldeas inglesas (Anglia Oriental, Mercia, Northumbria y Wessex).",
      sellTip: "Vende caro en Dorestad (Frisia), Ribe (Dinamarca) y Tunsberg (Noruega).",
      isBuy: p => (p.type === "village" && ["East Engle", "Mierce", "Northhymbre", "West Seaxe"].includes(p.kingdom)) || ["Dunwic", "Jorvik", "Cirren Ceaster"].includes(p.name),
      isSell: p => ["Dorestad", "Ribe", "Tunsberg"].includes(p.name)
    },
    madera: {
      label: "🪵 Madera y alquitrán",
      buyTip: "Compra en aldeas de Noruega y Dinamarca, o directo en Aserraderos.",
      sellTip: "Vende en puertos ingleses (Dunwic, Lundenwic, Jorvik, Cantwaraburh) y en Dorestad.",
      isBuy: p => (p.type === "resource" && p.name.startsWith("Aserradero")) || (["town", "village"].includes(p.type) && ["Northvegr", "Danmark"].includes(p.kingdom)),
      isSell: p => ["Dunwic", "Lundenwic", "Jorvik", "Dorestad", "Cantwaraburh", "Dubh Linn"].includes(p.name)
    },
    hierro: {
      label: "⛏ Hierro y esteatita",
      buyTip: "Abundante y barato en Noruega (Tunsberg y alrededores), Gales (Caer Dyf / Brycheiniog) y Tomtun.",
      sellTip: "Excelente margen en Ribe, Dorestad, Lundenwic, Dunwic y Dubh Linn.",
      isBuy: p => ["Tunsberg", "Skiringssalr", "Rogaland", "Hordaland", "Caer Dyf", "Brycheiniog", "Tomtun"].includes(p.name) || (p.type === "village" && p.kingdom === "Northvegr"),
      isSell: p => ["Ribe", "Dorestad", "Lundenwic", "Dunwic", "Cantwaraburh", "Dubh Linn"].includes(p.name)
    },
    sal: {
      label: "🧂 Sal",
      buyTip: "Compra barato en las 4 Minas de Sal o en grandes puertos salineros (Dorestad, Lundenwic, Jorvik).",
      sellTip: "Vende caro en puertos del norte (Tunsberg, Ribe, Scuin, Cell Rigmonaid) y el interior de Irlanda.",
      isBuy: p => (p.type === "resource" && p.name.startsWith("Mina de Sal")) || ["Dorestad", "Lundenwic", "Jorvik"].includes(p.name),
      isSell: p => ["Tunsberg", "Ribe", "Scuin", "Cell Rigmonaid", "Cruaghan", "Caiseal", "Aileach", "Temair"].includes(p.name)
    },
    vino: {
      label: "🍷 Vino y artículos de lujo",
      buyTip: "Más barato en Dorestad (Frisia), Cantwaraburh y Lundenwic.",
      sellTip: "Se paga muy caro en el norte: Ribe, Tunsberg, Jorvik, Bebbanburh, Eidynburh y Dubh Linn.",
      isBuy: p => ["Dorestad", "Cantwaraburh", "Lundenwic"].includes(p.name),
      isSell: p => ["Ribe", "Tunsberg", "Jorvik", "Bebbanburh", "Eidynburh", "Scuin", "Dubh Linn", "Aileach"].includes(p.name)
    },
    pieles: {
      label: "🦊 Pieles y cueros",
      buyTip: "Baratas en Noruega, Escocia (Alban), Ribe e Irlanda (Cruaghan / Caiseal).",
      sellTip: "Vende caro en Dorestad, Lundenwic, Dunwic, Cantwaraburh y Witan Ceaster.",
      isBuy: p => ["Tunsberg", "Ribe", "Scuin", "Dun Breatann", "Dubh Linn", "Cruaghan", "Caiseal"].includes(p.name) || (p.type === "village" && ["Northvegr", "Alban"].includes(p.kingdom)),
      isSell: p => ["Dorestad", "Lundenwic", "Dunwic", "Cantwaraburh", "Witan Ceaster"].includes(p.name)
    }
  };

  function renderTradeHeat(goodKey) {
    tradeHeatLayer.innerHTML = "";
    const info = el("tradeHeatInfo");
    if (!goodKey || !TRADE_GOODS[goodKey]) {
      info.innerHTML = "";
      return;
    }

    const g = TRADE_GOODS[goodKey];
    let buyCount = 0, sellCount = 0;

    ALL_PLACES.forEach(p => {
      if (g.isBuy(p)) {
        buyCount++;
        const r = p.type === "village" ? 9 : 16;
        tradeHeatLayer.appendChild(mk("circle", {
          cx: p.x, cy: p.y, r,
          fill: "rgba(46, 213, 115, 0.28)", stroke: "#2ed573",
          "stroke-width": p.type === "village" ? 1 : 1.6
        }));
      }
      if (g.isSell(p)) {
        sellCount++;
        tradeHeatLayer.appendChild(mk("circle", {
          cx: p.x, cy: p.y, r: 22, class: "heat-ring",
          fill: "rgba(255, 202, 88, 0.25)", stroke: "#ffca58",
          "stroke-width": 2, "stroke-dasharray": "5 3"
        }));
      }
    });

    info.innerHTML = `
      <div class="alert alert-ok" style="margin-top:6px;">
        <strong>🟢 Comprar barato (${buyCount} puntos):</strong> ${g.buyTip}
      </div>
      <div class="alert alert-warn" style="margin-top:6px;">
        <strong>🟡 Vender caro (${sellCount} puertos):</strong> ${g.sellTip}
      </div>
    `;
  }

  // ==================== 3. INYECTAR CONTROLES EN "CAPAS Y GUÍA" ====================
  const campaignTab = el("tab-campaign");

  const tradeCard = document.createElement("div");
  tradeCard.className = "card";
  tradeCard.innerHTML = `
    <h3>💰 Mapa de calor comercial</h3>
    <select id="tradeGoodSelect">
      <option value="">— Desactivado —</option>
      ${Object.entries(TRADE_GOODS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
    </select>
    <div class="heat-legend">
      <span class="heat-badge"><span class="legend-dot" style="background:#2ed573"></span>Comprar barato</span>
      <span class="heat-badge"><span class="legend-dot" style="background:#ffca58"></span>Vender caro</span>
    </div>
    <div id="tradeHeatInfo"></div>
  `;

  const colorCard = document.createElement("div");
  colorCard.className = "card";
  colorCard.innerHTML = `
    <h3>🎨 Colorear mapa por reino / cultura</h3>
    <div class="mode-pills">
      <button class="mode-pill active" data-cmode="type">Por tipo</button>
      <button class="mode-pill" data-cmode="kingdom">21 Reinos</button>
      <button class="mode-pill" data-cmode="culture">6 Culturas</button>
    </div>
    <div class="legend-grid" id="colorLegendBox"></div>
  `;

  // Insertar ambos arriba en la pestaña "Capas y Guía"
  campaignTab.insertBefore(tradeCard, campaignTab.firstChild);
  campaignTab.insertBefore(colorCard, campaignTab.firstChild);

  colorCard.querySelectorAll(".mode-pill").forEach(btn => {
    btn.onclick = () => applyColorMode(btn.dataset.cmode);
  });

  el("tradeGoodSelect").addEventListener("change", e => {
    const val = e.target.value;
    if (val === "sal" || val === "madera") {
      el("chkResources").checked = true;
      applyLayerVisibility();
    }
    renderTradeHeat(val);
  });

  renderColorLegend();
})();