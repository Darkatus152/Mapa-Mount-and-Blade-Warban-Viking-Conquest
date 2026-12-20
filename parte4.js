(() => {
  // ==================== ESTILOS DE LA PARTE 4 ====================
  const style = document.createElement("style");
  style.textContent = `
    #stage { touch-action: none; }
    .legend-wrap {
      position: absolute; top: 12px; left: 12px; z-index: 16;
      display: flex; flex-direction: column; align-items: flex-start; gap: 6px;
    }
    .legend-btn {
      height: 34px; padding: 0 11px; border-radius: 8px;
      border: 1px solid var(--border); background: rgba(18,26,34,.92);
      color: var(--text); font-size: 12px; font-weight: 600; cursor: pointer;
      display: inline-flex; align-items: center; gap: 6px;
    }
    .legend-btn:hover, .legend-btn.open { border-color: var(--gold); color: var(--gold-soft); }
    .legend-panel {
      width: 245px; max-width: calc(100vw - 28px);
      background: rgba(18,26,34,.96); border: 1px solid var(--border);
      border-radius: 10px; padding: 10px 12px; font-size: 11.5px;
      display: none; box-shadow: 0 10px 26px rgba(0,0,0,.55);
    }
    .legend-panel.open { display: block; }
    .legend-panel h4 {
      margin: 0 0 7px 0; font-size: 12px; color: var(--gold-soft);
      display: flex; justify-content: space-between; align-items: center;
    }
    .leg-row {
      display: flex; align-items: center; gap: 8px; padding: 3px 0; color: var(--text);
    }
    .leg-ico { width: 16px; height: 16px; display: inline-grid; place-items: center; flex-shrink: 0; }
    .leg-keys {
      margin-top: 8px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,.08);
      font-size: 10.5px; color: var(--muted); line-height: 1.55;
    }
    .leg-keys kbd {
      background: #0e151c; border: 1px solid var(--border); border-radius: 4px;
      padding: 1px 5px; font-family: inherit; color: var(--gold-soft); font-size: 10px;
    }
    .toast-pill {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%);
      background: rgba(18,26,34,.96); border: 1px solid var(--gold);
      color: var(--gold-soft); padding: 7px 14px; border-radius: 999px;
      font-size: 12px; font-weight: 600; z-index: 99; pointer-events: none;
      opacity: 0; transition: opacity .2s ease; box-shadow: 0 8px 20px rgba(0,0,0,.45);
    }
    .toast-pill.show { opacity: 1; }
    @media (max-width: 820px) {
      .legend-wrap { left: 56px; }
    }
  `;
  document.head.appendChild(style);

  // Aviso flotante (toast)
  const toast = document.createElement("div");
  toast.className = "toast-pill";
  document.body.appendChild(toast);
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // ==================== 1. OCULTAR MODO EDITOR AL PÚBLICO (SALVO ?editor=1) ====================
  const params = new URLSearchParams(window.location.search);
  const isEditorEnabled = params.get("editor") === "1";

  if (!isEditorEnabled) {
    const fabEdit = el("fabEditBtn");
    if (fabEdit) fabEdit.style.display = "none";
    const editCard = el("toggleEditBtn")?.closest(".card");
    if (editCard) editCard.style.display = "none";
  }

  // ==================== 2. ENLACES DIRECTOS POR UBICACIÓN (#Nombre) ====================
  const infoActions = el("infoCard")?.querySelector(".info-actions");
  if (infoActions) {
    const shareBtn = document.createElement("button");
    shareBtn.className = "btn-ghost";
    shareBtn.id = "btnCopyLink";
    shareBtn.title = "Copiar enlace directo a esta ubicación";
    shareBtn.textContent = "🔗 Enlace";
    shareBtn.onclick = () => {
      if (!state.selected) return;
      const base = window.location.href.split("#")[0];
      const url = `${base}#${encodeURIComponent(state.selected.name)}`;
      const ok = () => showToast(`🔗 Enlace copiado: #${state.selected.name}`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(ok).catch(() => fallbackCopy(url, ok));
      } else {
        fallbackCopy(url, ok);
      }
    };
    infoActions.appendChild(shareBtn);
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    if (cb) cb();
  }

  // Actualizar el hash al seleccionar un lugar sin ensuciar el historial
  const _prevSelectPlace = selectPlace;
  selectPlace = function(p, doFocus = true) {
    _prevSelectPlace(p, doFocus);
    if (p && p.name && !state.editMode) {
      const targetHash = "#" + encodeURIComponent(p.name);
      if (window.location.hash !== targetHash) {
        history.replaceState(null, "", targetHash);
      }
    }
  };

  function openFromHash() {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;
    let decoded = raw;
    try { decoded = decodeURIComponent(raw); } catch {}
    const q = norm(decoded);
    const match =
      ALL_PLACES.find(p => norm(p.name) === q) ||
      ALL_PLACES.find(p => norm(p.origName || "") === q) ||
      ALL_PLACES.find(p => norm(p.name).includes(q));
    if (match) {
      selectPlace(match, true);
      if (window.innerWidth <= 820) el("sidebar").classList.add("collapsed");
    }
  }

  window.addEventListener("hashchange", openFromHash);
  // Ejecutar al abrir la página si ya trae un #hash
  setTimeout(openFromHash, 120);

  // ==================== 3. LEYENDA VISUAL COMPACTA Y PLEGABLE ====================
  const legendWrap = document.createElement("div");
  legendWrap.className = "legend-wrap";
  legendWrap.innerHTML = `
    <button class="legend-btn" id="legendToggleBtn" title="Ver leyenda y atajos">ℹ Leyenda</button>
    <div class="legend-panel" id="legendPanel">
      <h4><span>Símbolos del mapa</span><button class="info-close" id="legendCloseBtn" style="font-size:15px;">×</button></h4>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#d9a441" stroke="#0b1218" stroke-width="1.5"/></svg></span><span>Ciudad (aro azul = puerto ⚓)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><rect x="3" y="3" width="8" height="8" rx="1.5" fill="#58b9e6" stroke="#0b1218" stroke-width="1.3"/></svg></span><span>Castillo / Fortaleza</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><circle cx="7" cy="7" r="3.6" fill="#67d69e" stroke="#0b1218" stroke-width="1"/></svg></span><span>Aldea (visible al acercar ≥220%)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><polygon points="7,1.5 12.5,7 7,12.5 1.5,7" fill="#f2b48d" stroke="#0b1218" stroke-width="1.2"/></svg></span><span>Monasterio</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><polygon points="7,1.5 12.5,7 7,12.5 1.5,7" fill="#c292f2" stroke="#0b1218" stroke-width="1.2"/></svg></span><span>Lugar especial (rojo = Templo Hof)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><rect x="3.5" y="3.5" width="7" height="7" fill="#b8cad9" stroke="#0b1218" stroke-width="1"/></svg></span><span>Cantera / Mina / Aserradero / Ferry</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><polygon points="7,2 12,11.5 2,11.5" fill="#6eb4ff" stroke="#0b1218" stroke-width="1.2"/></svg></span><span>Entrenamiento (verde claro = Granja)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><rect x="2" y="5" width="10" height="4.5" rx="1" fill="#d99b66" stroke="#0b1218" stroke-width="1"/></svg></span><span>Puente (rombo turquesa = Muelle)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><circle cx="7" cy="7" r="5.5" fill="#8c2222" stroke="#ff9c9c" stroke-width="1.2"/></svg></span><span>Zona de bandidos (⚔) o piratas (☠)</span></div>
      <div class="leg-row"><span class="leg-ico"><svg width="14" height="14"><circle cx="7" cy="7" r="4.8" fill="#ff6b9d" stroke="#fff" stroke-width="1.3"/></svg></span><span>Marcador personalizado (⚑)</span></div>
      <div class="leg-keys">
        <strong>Atajos de teclado:</strong><br>
        <kbd>/</kbd> Buscar · <kbd>Esc</kbd> Cerrar ficha<br>
        <kbd>+</kbd> / <kbd>-</kbd> Zoom · <kbd>0</kbd> Reiniciar vista
      </div>
    </div>
  `;
  stage.appendChild(legendWrap);

  const legBtn = el("legendToggleBtn");
  const legPanel = el("legendPanel");
  const toggleLegend = force => {
    const open = typeof force === "boolean" ? force : !legPanel.classList.contains("open");
    legPanel.classList.toggle("open", open);
    legBtn.classList.toggle("open", open);
  };
  legBtn.onclick = () => toggleLegend();
  el("legendCloseBtn").onclick = () => toggleLegend(false);

  // ==================== 4. SOPORTE TÁCTIL (PANEO 1 DEDO + PINCH-TO-ZOOM 2 DEDOS) ====================
  const mapSvg = el("mapSvg");

  function clientToSvgRoot(cx, cy) {
    const pt = mapSvg.createSVGPoint();
    pt.x = cx;
    pt.y = cy;
    const ctm = mapSvg.getScreenCTM();
    if (!ctm) return { x: 500, y: 560 };
    const res = pt.matrixTransform(ctm.inverse());
    return { x: res.x, y: res.y };
  }

  let touchMode = null; // "pan" | "pinch"
  let lastTouchSvg = null;
  let lastPinchDist = 0;
  let lastTapTime = 0;

  stage.addEventListener("touchstart", e => {
    // No interferir con botones, leyenda ni tarjeta informativa
    if (!e.target.closest("#mapSvg")) return;

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const now = Date.now();
      // Doble toque rápido para acercar suavemente
      if (now - lastTapTime < 280 && !e.target.closest(".marker-node")) {
        const s = clientToSvgRoot(t.clientX, t.clientY);
        const nextZoom = Math.min(20, state.zoom * 1.7);
        state.panX = s.x - (s.x - state.panX) * (nextZoom / state.zoom);
        state.panY = s.y - (s.y - state.panY) * (nextZoom / state.zoom);
        state.zoom = nextZoom;
        updateTransform();
        lastTapTime = 0;
        return;
      }
      lastTapTime = now;
      touchMode = "pan";
      lastTouchSvg = clientToSvgRoot(t.clientX, t.clientY);
    } else if (e.touches.length === 2) {
      e.preventDefault();
      touchMode = "pinch";
      const [a, b] = e.touches;
      lastPinchDist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      lastTouchSvg = clientToSvgRoot((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    }
  }, { passive: false });

  stage.addEventListener("touchmove", e => {
    if (!touchMode) return;
    if (touchMode === "pan" && e.touches.length === 1) {
      e.preventDefault();
      const t = e.touches[0];
      const cur = clientToSvgRoot(t.clientX, t.clientY);
      state.panX += cur.x - lastTouchSvg.x;
      state.panY += cur.y - lastTouchSvg.y;
      lastTouchSvg = cur;
      updateTransform();
    } else if (e.touches.length === 2) {
      e.preventDefault();
      const [a, b] = e.touches;
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const mid = clientToSvgRoot((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      if (lastPinchDist > 0) {
        const factor = dist / lastPinchDist;
        const nextZoom = Math.max(0.75, Math.min(20, state.zoom * factor));
        state.panX = mid.x - (mid.x - state.panX) * (nextZoom / state.zoom) + (mid.x - lastTouchSvg.x);
        state.panY = mid.y - (mid.y - state.panY) * (nextZoom / state.zoom) + (mid.y - lastTouchSvg.y);
        state.zoom = nextZoom;
        updateTransform();
      }
      lastPinchDist = dist;
      lastTouchSvg = mid;
    }
  }, { passive: false });

  stage.addEventListener("touchend", e => {
    if (e.touches.length === 0) {
      touchMode = null;
      lastTouchSvg = null;
      lastPinchDist = 0;
    } else if (e.touches.length === 1) {
      touchMode = "pan";
      lastTouchSvg = clientToSvgRoot(e.touches[0].clientX, e.touches[0].clientY);
    }
  });

  // ==================== 5. ATAJOS DE TECLADO ====================
  window.addEventListener("keydown", e => {
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select";

    if (e.key === "Escape") {
      el("infoCard").classList.remove("open");
      toggleLegend(false);
      if (state.addPinMode) {
        state.addPinMode = false;
        el("addPinModeBtn").textContent = "Colocar marcador (clic en el mapa)";
      }
      if (typing) document.activeElement.blur();
      return;
    }

    if (typing) return;

    if (e.key === "/") {
      e.preventDefault();
      el("sidebar").classList.remove("collapsed");
      document.querySelector('.tab-btn[data-tab="search"]')?.click();
      el("searchInput").focus();
      el("searchInput").select();
    } else if (e.key === "+" || e.key === "=") {
      el("zoomInBtn").click();
    } else if (e.key === "-") {
      el("zoomOutBtn").click();
    } else if (e.key === "0") {
      el("resetViewBtn").click();
      showToast("Vista reiniciada");
    }
  });
})();