// SAIFIDRIDI STOCK DZ - Interactive 3D CAD & Inkworks Technical Sheet Viewport
// Classic script wrapper that preserves synchronous SmartStockCad3D API and passes `node --check`.

(function (window) {
  "use strict";

  let inkworksPromise = null;
  function loadInkworksEngine() {
    if (!inkworksPromise) {
      inkworksPromise = import("./cad3d-inkworks.js");
    }
    return inkworksPromise;
  }

  // Pre-warm module load in browser environments
  if (typeof document !== "undefined") {
    try {
      loadInkworksEngine().catch(() => {});
    } catch {
      // Ignore in non-module environments
    }
  }

  function detectModelKind(item) {
    const code = String((item && item.code) || "").toUpperCase();
    const family = String((item && item.family) || "").toLowerCase();
    const text = `${(item && item.name) || ""} ${(item && item.arabicName) || ""}`.toLowerCase();

    if (code.startsWith("IGP") || family.includes("internal-gear") || text.includes("internal gear")) return "internal_gear_pump";
    if (code.startsWith("MTR") || family.includes("motor") || text.includes("openmotor") || text.includes("motor")) return "motor";
    if (code.startsWith("CNV") || family.includes("conveyor") || text.includes("conveyor") || text.includes("ناقل")) return "conveyor";
    if (code.startsWith("CMP-TUR") || text.includes("turbine") || text.includes("توربين")) return "turbine";
    if (code.startsWith("PMP-BRG") || code.startsWith("CMP-BRG") || text.includes("bearing") || text.includes("رولمان") || text.includes("محمل")) return "bearing";
    if (code.startsWith("PMP-CPL") || text.includes("coupling") || text.includes("وصلة")) return "coupling";
    if (code.startsWith("PMP-SEAL") || code.startsWith("PMP-PACK") || code.startsWith("PMP-GSK") || code.startsWith("CMP-ORG") || code.startsWith("GEN-SEA") || text.includes("seal") || text.includes("gasket") || text.includes("packing") || text.includes("أختام") || text.includes("حشوات") || text.includes("حوابك")) return "seal";
    if (code.startsWith("PMP-IMP") || code.startsWith("PMP-WR") || text.includes("impeller") || text.includes("دفاع")) return "impeller";
    if (code.startsWith("PMP-FLT") || code.startsWith("CMP-FLT") || code.startsWith("UTL-AIR") || text.includes("filter") || text.includes("strainer") || text.includes("فلتر")) return "filter";
    if (code.startsWith("CMP-VLV") || code.startsWith("INS-CV") || code.startsWith("SFT-SCV") || code.startsWith("VAL") || text.includes("valve") || text.includes("صمام")) return "valve";
    if (code.startsWith("CMP") || text.includes("compressor") || text.includes("ضاغط")) return "compressor";
    if (code.startsWith("INS-PRS") || code.startsWith("INS-TMP") || code.startsWith("INS-LVL") || code.startsWith("INS-GAU") || text.includes("transmitter") || text.includes("gauge") || text.includes("sensor") || text.includes("حساس") || text.includes("مقياس")) return "transmitter";
    if (code.startsWith("PMP") || code.startsWith("SFT-FP") || text.includes("pump") || text.includes("مضخة")) return "pump";
    if (code.startsWith("FST") || code.startsWith("GEN-FST") || text.includes("screw") || text.includes("bolt") || text.includes("برغي")) return "fastener";
    if (code.startsWith("ELC") || code.startsWith("INS-PLC") || code.startsWith("INS-PSU") || text.includes("breaker") || text.includes("plc") || text.includes("relay") || text.includes("contactor")) return "module";
    return "pump";
  }

  function createViewport(container, item) {
    if (!container) return null;
    container.innerHTML = "";

    const kind = detectModelKind(item);
    const sheet = document.createElement("div");
    sheet.className = "ink-sheet";
    sheet.setAttribute("dir", "ltr");

    sheet.innerHTML = `
      <div class="ink-sheet-head">
        <div class="ink-stamp">
          <span class="ink-fig-tag">FIG · 3D</span>
          <span class="ink-fig-code">${escapeText((item && item.code) || kind.toUpperCase())}</span>
          <span class="ink-fig-std">${escapeText((item && item.standard) || kind.replace(/_/g, " ").toUpperCase())}</span>
        </div>
        <div class="ink-layer-bar">
          <button type="button" class="ink-tog on" data-layer="ghost">الغلاف</button>
          <button type="button" class="ink-tog on" data-layer="callouts">الأرقام</button>
          <button type="button" class="ink-tog on" data-layer="flow">التدفق</button>
          <button type="button" class="ink-tog on" data-layer="orbit">دوران</button>
        </div>
      </div>

      <div class="ink-stage">
        <canvas class="cad3d-canvas"></canvas>
        <svg class="ink-leaders-svg"></svg>
        <div class="ink-callouts-layer"></div>
        <div class="ink-phase-pill" dir="rtl">
          <span class="ink-phase-dot"></span>
          <div class="ink-phase-copy">
            <strong class="ink-phase-name">تهيئة النموذج...</strong>
            <small class="ink-phase-desc"></small>
          </div>
          <div class="ink-readouts"></div>
        </div>
        <div class="ink-orbit-hint">اسحب للتدوير · عجلة التكبير</div>
      </div>

      <div class="ink-strip">
        <div class="ink-transport">
          <button type="button" class="ink-btn ink-prev" title="المرحلة السابقة">⟨</button>
          <button type="button" class="ink-btn ink-play on" title="تشغيل / إيقاف">❚❚</button>
          <button type="button" class="ink-btn ink-next" title="المرحلة التالية">⟩</button>
        </div>
        <div class="ink-scrubber-wrap">
          <div class="ink-scrubber">
            <div class="ink-scrubber-segs"></div>
            <div class="ink-scrubber-cursor"></div>
          </div>
        </div>
        <div class="ink-speed-seg">
          <button type="button" class="ink-spd" data-slow="4">1/4</button>
          <button type="button" class="ink-spd on" data-slow="2">1/2</button>
          <button type="button" class="ink-spd" data-slow="1">1x</button>
        </div>
        <span class="ink-theta-readout">0°</span>
      </div>
    `;
    container.appendChild(sheet);

    const stageEl = sheet.querySelector(".ink-stage");
    const canvas = sheet.querySelector(".cad3d-canvas");
    const leadersSvg = sheet.querySelector(".ink-leaders-svg");
    const calloutsLayer = sheet.querySelector(".ink-callouts-layer");
    const phaseDot = sheet.querySelector(".ink-phase-dot");
    const phaseNameEl = sheet.querySelector(".ink-phase-name");
    const phaseDescEl = sheet.querySelector(".ink-phase-desc");
    const readoutsEl = sheet.querySelector(".ink-readouts");
    const scrubberEl = sheet.querySelector(".ink-scrubber");
    const scrubberSegsEl = sheet.querySelector(".ink-scrubber-segs");
    const scrubberCursorEl = sheet.querySelector(".ink-scrubber-cursor");
    const thetaEl = sheet.querySelector(".ink-theta-readout");
    const playBtn = sheet.querySelector(".ink-play");
    const prevBtn = sheet.querySelector(".ink-prev");
    const nextBtn = sheet.querySelector(".ink-next");

    const queued = {
      explode: 0,
      wireframe: false,
      animate: true,
      autoRotate: true,
      slow: 2,
      destroyed: false,
    };

    let engine = null;
    let lastPhaseIdx = -1;

    const hud = {
      stageEl,
      leadersSvg,
      calloutsLayer,
      showError(msg) {
        phaseNameEl.textContent = msg;
      },
      renderPhaseTrack(phases, bounds, cycle) {
        scrubberSegsEl.innerHTML = "";
        phases.forEach((ph, idx) => {
          const start = bounds[idx] ?? (idx * cycle) / phases.length;
          const next = bounds[(idx + 1) % phases.length] ?? cycle;
          const len = ((next - start + cycle) % cycle) || cycle;
          const seg = document.createElement("span");
          seg.className = "ink-seg";
          seg.style.width = `${(len / cycle) * 100}%`;
          seg.style.background = ph.color;
          seg.title = ph.name;
          scrubberSegsEl.appendChild(seg);
        });
      },
      update({ phi, cycle, phaseIdx, phase, playing, readouts }) {
        if (phaseIdx !== lastPhaseIdx && phase) {
          lastPhaseIdx = phaseIdx;
          phaseDot.style.background = phase.color;
          phaseNameEl.textContent = `${String(phaseIdx + 1).padStart(2, "0")} · ${phase.name}`;
          phaseDescEl.textContent = phase.desc || "";
        }
        thetaEl.textContent = `${Math.round(phi)}°`;
        scrubberCursorEl.style.left = `${(phi / cycle) * 100}%`;
        playBtn.textContent = playing ? "❚❚" : "▶";
        playBtn.classList.toggle("on", playing);

        if (readouts && readouts.length) {
          readoutsEl.innerHTML = readouts
            .map((r) => `<span class="ink-ro ${r.cls || ""}"><em>${escapeText(r.label)}:</em> <b>${escapeText(r.text)}</b></span>`)
            .join("");
        }
      },
    };

    // Wire Inkworks sheet toolbar buttons
    sheet.querySelectorAll(".ink-tog").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.layer;
        const on = !btn.classList.contains("on");
        btn.classList.toggle("on", on);
        if (key === "orbit") queued.autoRotate = on;
        if (engine) engine.setLayer(key, on);
      });
    });

    playBtn.addEventListener("click", () => {
      if (engine) {
        const playing = engine.toggleSimulation();
        queued.animate = playing;
        const simBtn = document.getElementById("cadSimBtn");
        if (simBtn) simBtn.classList.toggle("active", playing);
      }
    });
    prevBtn.addEventListener("click", () => { if (engine) engine.stepPhase(-1); });
    nextBtn.addEventListener("click", () => { if (engine) engine.stepPhase(1); });

    sheet.querySelectorAll(".ink-spd").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slow = Number(btn.dataset.slow) || 2;
        queued.slow = slow;
        sheet.querySelectorAll(".ink-spd").forEach((b) => b.classList.toggle("on", b === btn));
        if (engine) engine.setSpeed(slow);
      });
    });

    function scrubEvent(e) {
      if (!engine) return;
      const r = scrubberEl.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      engine.scrubTo(frac);
    }
    let scrubbing = false;
    scrubberEl.addEventListener("pointerdown", (e) => {
      scrubbing = true;
      scrubberEl.setPointerCapture(e.pointerId);
      if (engine) engine.setScrubbing(true);
      scrubEvent(e);
    });
    scrubberEl.addEventListener("pointermove", (e) => {
      if (scrubbing) scrubEvent(e);
    });
    const endScrub = () => {
      if (!scrubbing) return;
      scrubbing = false;
      if (engine) engine.setScrubbing(false);
    };
    scrubberEl.addEventListener("pointerup", endScrub);
    scrubberEl.addEventListener("pointercancel", endScrub);

    loadInkworksEngine()
      .then((mod) => {
        if (queued.destroyed) return;
        engine = mod.mountInkworksViewport({
          container,
          canvas,
          hud,
          item,
          initialState: queued,
          onCalloutSelect(n) {
            const tag = document.querySelector(`#drawingHotspotsList .hotspot-tag[data-spot-id="${n}"]`);
            if (tag) tag.click();
          },
        });
      })
      .catch((err) => {
        hud.showError("تعذر تحميل محرك Inkworks 3D.");
        console.error("Inkworks 3D load error:", err);
      });

    return {
      setExplode(val) {
        queued.explode = Math.max(0, Math.min(1, Number(val) || 0));
        if (engine) engine.setExplode(queued.explode);
      },
      toggleAutoRotate() {
        queued.autoRotate = !queued.autoRotate;
        const orbBtn = sheet.querySelector('.ink-tog[data-layer="orbit"]');
        if (orbBtn) orbBtn.classList.toggle("on", queued.autoRotate);
        if (engine) return engine.toggleAutoRotate();
        return queued.autoRotate;
      },
      toggleWireframe() {
        queued.wireframe = !queued.wireframe;
        if (engine) return engine.toggleWireframe();
        return queued.wireframe;
      },
      toggleSimulation() {
        queued.animate = !queued.animate;
        if (engine) return engine.toggleSimulation();
        return queued.animate;
      },
      highlightCallout(n) {
        if (engine) engine.highlightCallout(n);
      },
      exportPng(filename) {
        if (engine) {
          engine.exportPng(filename);
          return true;
        }
        return false;
      },
      resetCamera() {
        queued.explode = 0;
        if (engine) engine.resetCamera();
      },
      destroy() {
        queued.destroyed = true;
        if (engine) engine.destroy();
      },
    };
  }

  function escapeText(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.SmartStockCad3D = {
    createViewport,
    detectModelKind,
  };
})(window);
