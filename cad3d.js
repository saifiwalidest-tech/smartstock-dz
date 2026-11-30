// SAIFIDRIDI STOCK DZ - Interactive 3D CAD & Kinematic Viewport Engine
// Zero-dependency Web/Canvas 3D renderer with OrbitControls, Exploded Assembly, Wireframe, and Simulation

(function (window) {
  "use strict";

  function vec3(x, y, z) {
    return { x, y, z };
  }

  function sub(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }

  function cross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  function normalize(v) {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  }

  function dot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
  }

  function rotatePoint(p, yaw, pitch) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const x1 = p.x * cy - p.z * sy;
    const z1 = p.x * sy + p.z * cy;
    const y2 = p.y * cp - z1 * sp;
    const z2 = p.y * sp + z1 * cp;
    return { x: x1, y: y2, z: z2 };
  }

  function rotateZ(p, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeColor(hex, intensity) {
    const { r, g, b } = hexToRgb(hex);
    const k = Math.max(0.24, Math.min(1.18, intensity));
    return `rgb(${Math.min(255, Math.round(r * k))}, ${Math.min(255, Math.round(g * k))}, ${Math.min(255, Math.round(b * k))})`;
  }

  function pushBox(tris, cx, cy, cz, sx, sy, sz, color, rotZ = 0) {
    const hx = sx / 2;
    const hy = sy / 2;
    const hz = sz / 2;
    const local = [
      vec3(-hx, -hy, -hz), vec3(hx, -hy, -hz), vec3(hx, hy, -hz), vec3(-hx, hy, -hz),
      vec3(-hx, -hy, hz), vec3(hx, -hy, hz), vec3(hx, hy, hz), vec3(-hx, hy, hz)
    ].map((p) => {
      const rp = rotZ ? rotateZ(p, rotZ) : p;
      return vec3(rp.x + cx, rp.y + cy, rp.z + cz);
    });

    const quads = [
      [0, 3, 2, 1], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [1, 2, 6, 5], [3, 0, 4, 7]
    ];
    quads.forEach(([a, b, c, d]) => {
      tris.push({ pts: [local[a], local[b], local[c]], color });
      tris.push({ pts: [local[a], local[c], local[d]], color });
    });
  }

  function pushCylinder(tris, cx, cy, cz, rTop, rBot, length, segs, color, axis = "z", angleOffset = 0) {
    const half = length / 2;
    const ringA = [];
    const ringB = [];
    for (let i = 0; i < segs; i++) {
      const a = angleOffset + (i / segs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (axis === "z") {
        ringA.push(vec3(cx + rBot * ca, cy + rBot * sa, cz - half));
        ringB.push(vec3(cx + rTop * ca, cy + rTop * sa, cz + half));
      } else if (axis === "x") {
        ringA.push(vec3(cx - half, cy + rBot * ca, cz + rBot * sa));
        ringB.push(vec3(cx + half, cy + rTop * ca, cz + rTop * sa));
      } else {
        ringA.push(vec3(cx + rBot * ca, cy - half, cz + rBot * sa));
        ringB.push(vec3(cx + rTop * ca, cy + half, cz + rTop * sa));
      }
    }

    const centerA = axis === "z" ? vec3(cx, cy, cz - half) : axis === "x" ? vec3(cx - half, cy, cz) : vec3(cx, cy - half, cz);
    const centerB = axis === "z" ? vec3(cx, cy, cz + half) : axis === "x" ? vec3(cx + half, cy, cz) : vec3(cx, cy + half, cz);

    for (let i = 0; i < segs; i++) {
      const next = (i + 1) % segs;
      tris.push({ pts: [ringA[i], ringB[i], ringB[next]], color });
      tris.push({ pts: [ringA[i], ringB[next], ringA[next]], color });
      tris.push({ pts: [centerA, ringA[next], ringA[i]], color });
      tris.push({ pts: [centerB, ringB[i], ringB[next]], color });
    }
  }

  function pushGear(tris, cx, cy, cz, pitchR, teeth, thickness, color, spinAngle = 0) {
    pushCylinder(tris, cx, cy, cz, pitchR * 0.88, pitchR * 0.88, thickness, Math.max(14, teeth * 2), color, "z", spinAngle);
    for (let i = 0; i < teeth; i++) {
      const a = spinAngle + (i / teeth) * Math.PI * 2;
      const tx = cx + Math.cos(a) * pitchR;
      const ty = cy + Math.sin(a) * pitchR;
      pushBox(tris, tx, ty, cz, pitchR * 0.24, pitchR * 0.22, thickness * 0.96, color, a);
    }
  }

  function detectModelKind(item) {
    const code = String((item && item.code) || "").toUpperCase();
    const family = String((item && item.family) || "").toLowerCase();
    const text = `${(item && item.name) || ""} ${(item && item.arabicName) || ""}`.toLowerCase();

    if (code.startsWith("IGP") || family.includes("internal-gear") || text.includes("internal gear")) return "internal_gear_pump";
    if (code.startsWith("MTR") || family.includes("motor") || text.includes("openmotor") || text.includes("motor")) return "motor";
    if (code.startsWith("CNV") || family.includes("conveyor") || text.includes("conveyor") || text.includes("ناقل")) return "conveyor";
    if (code.startsWith("PMP-BRG") || code.startsWith("CMP-BRG") || text.includes("bearing") || text.includes("رولمان")) return "bearing";
    if (code.startsWith("PMP-SEAL") || text.includes("seal") || text.includes("أختام")) return "seal";
    if (code.startsWith("PMP-IMP") || text.includes("impeller") || text.includes("دفاع")) return "impeller";
    if (code.startsWith("PMP") || text.includes("pump") || text.includes("مضخة")) return "pump";
    if (code.startsWith("INS-CV") || code.startsWith("SFT-SCV") || code.startsWith("VAL") || text.includes("valve") || text.includes("صمام")) return "valve";
    if (code.startsWith("FST") || code.startsWith("GEN-FST") || text.includes("screw") || text.includes("bolt") || text.includes("برغي")) return "fastener";
    if (code.startsWith("ELC-BRK") || code.startsWith("INS-PLC") || text.includes("breaker") || text.includes("plc")) return "module";
    return "pump";
  }

  function buildGeometry(kind, explode, anim) {
    const tris = [];
    const e = explode * 48;

    if (kind === "internal_gear_pump") {
      // Casing Back Plate
      pushCylinder(tris, 0, 0, -34 - e, 78, 78, 12, 24, "#334155", "z");
      // Outer Ring Housing
      pushCylinder(tris, 0, 0, 0, 76, 76, 48, 24, "#1e293b", "z");
      // Outer Rotor Ring with Internal Teeth visual
      pushGear(tris, 0, 0, 0, 56, 13, 34, "#f59e0b", anim);
      // Eccentric Inner Pinion Gear (13:9 ratio meshing)
      pushGear(tris, 14, 0, 2, 34, 9, 36, "#cbd5e1", -anim * (13 / 9));
      // Crescent Divider
      pushBox(tris, -26, 0, 2, 16, 44, 34, "#0284c7", 0.25);
      // Drive Shaft
      pushCylinder(tris, 14, 0, 22 + e * 0.4, 12, 12, 76, 16, "#94a3b8", "z");
      // Front Cover Plate + Ports
      pushCylinder(tris, 0, 0, 34 + e, 78, 78, 12, 24, "#475569", "z");
      pushCylinder(tris, -34, 48, 34 + e, 14, 14, 24, 14, "#0284c7", "y");
      pushCylinder(tris, 34, 48, 34 + e, 14, 14, 24, 14, "#dc2626", "y");
      return tris;
    }

    if (kind === "motor") {
      // Stator Housing with radial cooling fins
      pushCylinder(tris, 0, 0, 0, 62, 62, 78, 24, "#1e293b", "z");
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        pushBox(tris, Math.cos(a) * 66, Math.sin(a) * 66, 0, 10, 6, 70, "#475569", a);
      }
      // Copper Stator Windings
      pushCylinder(tris, 0, 0, 0, 48, 48, 56, 20, "#d97706", "z");
      // Rotor + Magnets (spinning)
      pushCylinder(tris, 0, 0, e * 0.4, 34, 34, 52, 18, "#38bdf8", "z", anim);
      // Drive Shaft
      pushCylinder(tris, 0, 0, 26 + e * 0.7, 11, 11, 110, 16, "#e2e8f0", "z");
      // Front Mounting Flange & Rear Endbell
      pushCylinder(tris, 0, 0, 46 + e, 68, 68, 10, 24, "#94a3b8", "z");
      pushCylinder(tris, 0, 0, -46 - e, 64, 64, 10, 24, "#334155", "z");
      return tris;
    }

    if (kind === "conveyor") {
      // 3030 Extrusion Side Rails
      pushBox(tris, 0, -46 - e * 0.4, 0, 170, 12, 22, "#94a3b8");
      pushBox(tris, 0, 46 + e * 0.4, 0, 170, 12, 22, "#94a3b8");
      // Support Feet
      pushBox(tris, -64, -46 - e * 0.4, -22 - e * 0.3, 14, 12, 26, "#334155");
      pushBox(tris, 64, -46 - e * 0.4, -22 - e * 0.3, 14, 12, 26, "#334155");
      pushBox(tris, -64, 46 + e * 0.4, -22 - e * 0.3, 14, 12, 26, "#334155");
      pushBox(tris, 64, 46 + e * 0.4, -22 - e * 0.3, 14, 12, 26, "#334155");
      // Drive & Idler Rollers + Intermediate Rollers (spinning)
      [-68, -22, 22, 68].forEach((rx) => {
        pushCylinder(tris, rx, 0, 0, 13, 13, 82, 16, "#cbd5e1", "y", anim);
      });
      // Belt Surface
      pushBox(tris, 0, 0, 14 + e * 0.7, 146, 76, 5, "#0f766e");
      // 37mm DC Gearmotor + Flange Coupler
      pushCylinder(tris, 68, 68 + e * 0.8, 0, 16, 16, 36, 16, "#f59e0b", "y", anim);
      return tris;
    }

    if (kind === "bearing") {
      pushCylinder(tris, 0, 0, -e * 0.5, 68, 68, 24, 24, "#94a3b8", "z");
      pushCylinder(tris, 0, 0, e * 0.5, 34, 34, 24, 24, "#cbd5e1", "z");
      for (let i = 0; i < 8; i++) {
        const a = anim + (i / 8) * Math.PI * 2;
        const bx = Math.cos(a) * 51;
        const by = Math.sin(a) * 51;
        pushCylinder(tris, bx, by, 0, 11, 11, 16, 12, "#f8fafc", "z");
      }
      pushCylinder(tris, 0, 0, e * 0.25, 51, 51, 8, 24, "#f59e0b", "z");
      return tris;
    }

    if (kind === "seal") {
      pushCylinder(tris, 0, 0, 0, 22, 22, 125, 20, "#cbd5e1", "z");
      pushCylinder(tris, 0, 0, -34 - e, 42, 42, 20, 20, "#1e293b", "z");
      pushCylinder(tris, 0, 0, -8 - e * 0.4, 38, 38, 16, 20, "#f59e0b", "z", anim);
      pushCylinder(tris, 0, 0, 12 + e * 0.4, 38, 38, 16, 20, "#0284c7", "z");
      pushCylinder(tris, 0, 0, 38 + e, 58, 58, 22, 22, "#475569", "z");
      return tris;
    }

    if (kind === "impeller") {
      pushCylinder(tris, 0, 0, -14 - e * 0.4, 68, 68, 10, 24, "#334155", "z");
      pushCylinder(tris, 0, 0, 4, 24, 24, 32, 18, "#cbd5e1", "z", anim);
      for (let i = 0; i < 6; i++) {
        const a = anim + (i / 6) * Math.PI * 2;
        pushBox(tris, Math.cos(a) * 44, Math.sin(a) * 44, 4, 42, 9, 20, "#f59e0b", a + 0.35);
      }
      pushCylinder(tris, 0, 0, 18 + e * 0.6, 52, 52, 8, 24, "#d97706", "z");
      return tris;
    }

    if (kind === "valve") {
      pushBox(tris, 0, 0, -16, 92, 54, 44, "#0284c7");
      pushCylinder(tris, -52 - e * 0.4, 0, -16, 36, 36, 12, 18, "#94a3b8", "x");
      pushCylinder(tris, 52 + e * 0.4, 0, -16, 36, 36, 12, 18, "#94a3b8", "x");
      pushCylinder(tris, 0, 0, 22, 10, 10, 56, 14, "#cbd5e1", "z");
      pushCylinder(tris, 0, 0, 56 + e * 0.8, 46, 46, 18, 20, "#334155", "z");
      return tris;
    }

    if (kind === "fastener") {
      pushCylinder(tris, 0, 0, 38 + e * 0.5, 28, 28, 22, 6, "#475569", "z");
      pushCylinder(tris, 0, 0, 22 + e * 0.25, 32, 32, 6, 20, "#f59e0b", "z");
      pushCylinder(tris, 0, 0, -12, 15, 15, 76, 16, "#cbd5e1", "z");
      pushCylinder(tris, 0, 0, -34 - e * 0.5, 28, 28, 18, 6, "#334155", "z");
      return tris;
    }

    if (kind === "module") {
      pushBox(tris, 0, 0, 0, 88, 56, 92, "#1e293b");
      pushBox(tris, 0, 30 + e * 0.6, 6, 72, 8, 64, "#0284c7");
      pushBox(tris, 0, 34 + e * 0.8, -22, 56, 10, 18, "#dc2626");
      return tris;
    }

    // Default Centrifugal Pump Assembly
    pushBox(tris, 0, 0, -54 - e * 0.4, 140, 68, 14, "#1e293b");
    pushCylinder(tris, -26, 0, 0, 48, 48, 36, 22, "#0284c7", "z");
    pushCylinder(tris, -26, 0, 48 + e * 0.3, 24, 24, 34, 16, "#94a3b8", "z");
    pushCylinder(tris, -70 - e * 0.4, 0, 0, 24, 24, 34, 16, "#94a3b8", "x");
    pushBox(tris, 32 + e * 0.4, 0, 0, 56, 40, 42, "#334155");
    pushCylinder(tris, 20, 0, 0, 10, 10, 100, 14, "#cbd5e1", "x", anim);
    return tris;
  }

  function createViewport(container, item) {
    if (!container) return null;
    container.innerHTML = "";

    const canvas = document.createElement("canvas");
    canvas.className = "cad3d-canvas";
    canvas.width = 680;
    canvas.height = 360;
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const kind = detectModelKind(item);
    const state = {
      yaw: 0.65,
      pitch: 0.45,
      zoom: 1.0,
      explode: 0.0,
      autoRotate: true,
      wireframe: false,
      animate: true,
      animPhase: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      rafId: 0,
      destroyed: false
    };

    const lightDir = normalize({ x: -0.45, y: 0.72, z: 0.55 });

    function project(p) {
      const rp = rotatePoint(p, state.yaw, state.pitch);
      const fov = 460;
      const dist = 290;
      const scale = (fov / (dist - rp.z)) * state.zoom;
      return {
        x: canvas.width / 2 + rp.x * scale,
        y: canvas.height / 2 - rp.y * scale,
        z: rp.z
      };
    }

    function drawGrid() {
      ctx.save();
      ctx.strokeStyle = "rgba(15, 118, 110, 0.14)";
      ctx.lineWidth = 1;
      for (let g = -90; g <= 90; g += 30) {
        const a = project(vec3(g, -65, -90));
        const b = project(vec3(g, -65, 90));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = project(vec3(-90, -65, g));
        const d = project(vec3(90, -65, g));
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAxes() {
      const origin = project(vec3(-105, -60, -85));
      const axes = [
        { p: project(vec3(-78, -60, -85)), c: "#dc2626", label: "X" },
        { p: project(vec3(-105, -33, -85)), c: "#16a34a", label: "Y" },
        { p: project(vec3(-105, -60, -58)), c: "#2563eb", label: "Z" }
      ];
      ctx.save();
      ctx.font = "bold 10px monospace";
      axes.forEach((ax) => {
        ctx.strokeStyle = ax.c;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(ax.p.x, ax.p.y);
        ctx.stroke();
        ctx.fillStyle = ax.c;
        ctx.fillText(ax.label, ax.p.x + 4, ax.p.y + 3);
      });
      ctx.restore();
    }

    function render() {
      if (state.destroyed) return;
      if (state.autoRotate && !state.dragging) state.yaw += 0.008;
      if (state.animate) state.animPhase += 0.045;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#f8fafc");
      grad.addColorStop(1, "#e2edf2");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawGrid();

      const tris = buildGeometry(kind, state.explode, state.animPhase);
      const projected = [];

      for (const tri of tris) {
        const rPts = tri.pts.map((pt) => rotatePoint(pt, state.yaw, state.pitch));
        const normal = normalize(cross(sub(rPts[1], rPts[0]), sub(rPts[2], rPts[0])));
        if (!state.wireframe && normal.z < -0.18) continue;
        const pPts = tri.pts.map(project);
        const avgZ = (rPts[0].z + rPts[1].z + rPts[2].z) / 3;
        const lum = 0.42 + Math.max(0, dot(normal, lightDir)) * 0.72;
        projected.push({ pPts, avgZ, color: tri.color, lum });
      }

      projected.sort((a, b) => a.avgZ - b.avgZ);

      for (const itemTri of projected) {
        ctx.beginPath();
        ctx.moveTo(itemTri.pPts[0].x, itemTri.pPts[0].y);
        ctx.lineTo(itemTri.pPts[1].x, itemTri.pPts[1].y);
        ctx.lineTo(itemTri.pPts[2].x, itemTri.pPts[2].y);
        ctx.closePath();

        if (state.wireframe) {
          ctx.fillStyle = "rgba(15, 118, 110, 0.08)";
          ctx.fill();
          ctx.strokeStyle = "#0f766e";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        } else {
          ctx.fillStyle = shadeColor(itemTri.color, itemTri.lum);
          ctx.fill();
          ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
      }

      drawAxes();

      // CAD HUD overlay
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.font = "11px monospace";
      ctx.fillText(`STEP AP214 · ${kind.toUpperCase()} · ZOOM ${Math.round(state.zoom * 100)}%`, 14, 22);

      state.rafId = requestAnimationFrame(render);
    }

    canvas.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.yaw += dx * 0.01;
      state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch + dy * 0.01));
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });
    canvas.addEventListener("pointerup", () => {
      state.dragging = false;
    });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      state.zoom = Math.max(0.55, Math.min(2.2, state.zoom - e.deltaY * 0.001));
    });

    state.rafId = requestAnimationFrame(render);

    return {
      setExplode(val) {
        state.explode = Math.max(0, Math.min(1, Number(val) || 0));
      },
      toggleAutoRotate() {
        state.autoRotate = !state.autoRotate;
        return state.autoRotate;
      },
      toggleWireframe() {
        state.wireframe = !state.wireframe;
        return state.wireframe;
      },
      toggleSimulation() {
        state.animate = !state.animate;
        return state.animate;
      },
      resetCamera() {
        state.yaw = 0.65;
        state.pitch = 0.45;
        state.zoom = 1.0;
        state.explode = 0.0;
      },
      destroy() {
        state.destroyed = true;
        cancelAnimationFrame(state.rafId);
      }
    };
  }

  window.SmartStockCad3D = {
    createViewport,
    detectModelKind
  };
})(window);
