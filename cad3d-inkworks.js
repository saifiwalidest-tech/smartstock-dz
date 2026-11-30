// Inkworks 3D WebGL Rendering Kit & Viewport Engine for SAIFIDRIDI STOCK DZ
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildInkworksModel, detectModelKind } from "./cad3d-models.js";

export { detectModelKind };

export const D2R = Math.PI / 180;
export const mod = (a, n) => ((a % n) + n) % n;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const INK_HEX = "#161b26";
export const PAPER_HEX = "#f8f9fb";
export const HUES = { blue: "#2f7de1", ochre: "#d98e04", red: "#e5482f", grey: "#7b8494" };

function makeKit(canvas) {
  const INK = new THREE.Color(INK_HEX);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.autoRotateSpeed = 0.75;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96aa, 1.55));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  const ramp = new THREE.DataTexture(
    new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]),
    3,
    1
  );
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;

  const toon = (hex, extra = {}) =>
    new THREE.MeshToonMaterial({
      color: hex,
      gradientMap: ramp,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      ...extra,
    });

  const M = {
    steel: toon("#c3ccd8"),
    alloy: toon("#eef1f5"),
    dark: toon("#a4afbe"),
    valve: toon("#dde3ec"),
    ceramic: toon("#ffffff"),
    rubber: toon("#8f98a7"),
    copper: toon("#d39a63"),
    glass: toon("#8dbcf2", { transparent: true, opacity: 0.26, depthWrite: false, polygonOffset: false }),
  };

  const lineMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.85 });
  const ghostLine = new THREE.LineDashedMaterial({
    color: INK,
    transparent: true,
    opacity: 0.45,
    dashSize: 0.09,
    gapSize: 0.07,
  });
  const ghostFill = new THREE.MeshBasicMaterial({
    color: 0x6b8ab0,
    transparent: true,
    opacity: 0.035,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const outlineMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: INK.clone() }, uPx: { value: 0.0022 } },
    vertexShader: `
      uniform float uPx;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        mv.xyz += n * uPx * max(-mv.z, 0.1);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }`,
    side: THREE.BackSide,
  });

  function part(geo, mat, { edges = 30, outline = true } = {}) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (edges) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), lineMat));
    if (outline) g.add(new THREE.Mesh(geo, outlineMat));
    return g;
  }

  function ghost(geo, threshold = 30) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, ghostFill));
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, threshold), ghostLine);
    l.computeLineDistances();
    g.add(l);
    return g;
  }

  function ghostRings(curve, r, count = 4) {
    const g = new THREE.Group();
    const frames = curve.computeFrenetFrames(24, false);
    for (let i = 0; i < count; i++) {
      const k = Math.round((i / Math.max(1, count - 1)) * 24);
      const c = curve.getPointAt(k / 24);
      const n = frames.normals[k];
      const b = frames.binormals[k];
      const ring = [];
      for (let j = 0; j <= 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        ring.push(c.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r));
      }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring), ghostLine);
      l.computeLineDistances();
      g.add(l);
    }
    return g;
  }

  function markLine(len, r0, color = 0xe5482f) {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, r0, 0),
      new THREE.Vector3(0, r0 + len, 0),
    ]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color }));
  }

  function inkRing(r, y = 0, mat = lineMat, seg = 48) {
    return new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from(
          { length: seg },
          (_, k) => new THREE.Vector3(Math.cos((k / seg) * Math.PI * 2) * r, y, Math.sin((k / seg) * Math.PI * 2) * r)
        )
      ),
      mat
    );
  }

  const xCyl = (r, len, seg = 32, open = false) =>
    new THREE.CylinderGeometry(r, r, len, seg, 1, open).rotateZ(Math.PI / 2);

  function gearGeometry(r, teeth, depth, hole = 0.18, toothH = 0.09) {
    const s = new THREE.Shape();
    for (let k = 0; k <= teeth * 4; k++) {
      const a = (k / (teeth * 4)) * Math.PI * 2;
      const rr = k % 4 < 2 ? r : r - toothH;
      k === 0 ? s.moveTo(rr * Math.cos(a), rr * Math.sin(a)) : s.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    if (hole) {
      const h = new THREE.Path();
      h.absarc(0, 0, hole, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 });
    g.rotateY(Math.PI / 2);
    g.translate(-depth / 2, 0, 0);
    return g;
  }

  function springGeometry(r = 0.08, turns = 5, wire = 0.015) {
    const pts = [];
    const N = turns * 20;
    for (let k = 0; k <= N; k++) {
      const a = (k / N) * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, k / N, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, wire, 5);
  }

  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [];
    const up = [];
    for (const p of pts) {
      while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (let k = pts.length - 1; k >= 0; k--) {
      const p = pts[k];
      while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    up.pop();
    lo.pop();
    return lo.concat(up);
  }

  let flashTex = null;
  function flashTexture() {
    if (flashTex) return flashTex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const x = cv.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,252,235,1)");
    g.addColorStop(0.24, "rgba(255,201,58,.95)");
    g.addColorStop(0.6, "rgba(229,72,47,.38)");
    g.addColorStop(1, "rgba(229,72,47,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    x.strokeStyle = "rgba(229,72,47,.95)";
    x.lineWidth = 3.5;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const r = k % 2 ? 34 : 60;
      x.beginPath();
      x.moveTo(64, 64);
      x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      x.stroke();
    }
    flashTex = new THREE.CanvasTexture(cv);
    flashTex.colorSpace = THREE.SRGBColorSpace;
    return flashTex;
  }

  function flash(size = 0.01) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flashTexture(),
        color: 0xffffff,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      })
    );
    sp.scale.setScalar(size);
    sp.renderOrder = 5;
    return sp;
  }

  const dotTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 32;
    const x = cv.getContext("2d");
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(16, 16, 13, 0, Math.PI * 2);
    x.fill();
    return new THREE.CanvasTexture(cv);
  })();

  const tmp = new THREE.Vector3();
  function stream(points, color, { count = 24, size = 6, parent = null } = {}) {
    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
    const geo = new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3)
    );
    const mat = new THREE.PointsMaterial({
      color,
      size,
      sizeAttenuation: false,
      map: dotTex,
      alphaTest: 0.01,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.renderOrder = 3;
    if (parent) parent.add(pts);
    const t = Array.from({ length: count }, (_, k) => (k + Math.random() * 0.5) / count);
    const s = {
      points: pts,
      curve,
      mat,
      t,
      advance(dt) {
        const pos = geo.attributes.position;
        for (let k = 0; k < count; k++) {
          t[k] = mod(t[k] + dt, 1);
          curve.getPointAt(t[k], tmp);
          pos.setXYZ(k, tmp.x, tmp.y, tmp.z);
        }
        pos.needsUpdate = true;
      },
    };
    s.advance(0);
    return s;
  }

  return {
    THREE,
    renderer,
    scene,
    camera,
    controls,
    INK,
    toon,
    M,
    lineMat,
    ghostLine,
    ghostFill,
    outlineMat,
    part,
    ghost,
    ghostRings,
    markLine,
    inkRing,
    xCyl,
    gearGeometry,
    springGeometry,
    hull,
    flash,
    stream,
    D2R,
    mod,
    clamp01,
    smooth,
    HUES,
  };
}

export function mountInkworksViewport({ container, canvas, hud, item, initialState, onCalloutSelect }) {
  const kind = detectModelKind(item);
  let kit;
  try {
    kit = makeKit(canvas);
  } catch (err) {
    hud.showError("تعذر تهيئة WebGL للرسم ثلاثي الأبعاد على هذا المتصفح.");
    return null;
  }

  const { THREE, renderer, scene, camera, controls, outlineMat } = kit;
  const model = buildInkworksModel(kind, kit, item);
  scene.add(model.root);

  const CYCLE = model.cycle || 360;
  const P = model.phases || [];
  const bounds = () => (model.bounds ? model.bounds(state) : P.map((_, k) => (k * CYCLE) / P.length));
  const phaseOf = (phi, b = bounds()) => {
    let k = 0;
    for (let j = 0; j < b.length; j++) if (phi >= b[j]) k = j;
    return k;
  };

  const state = {
    theta: 24,
    playing: initialState.animate !== false,
    slow: initialState.slow || 2,
    explode: initialState.explode || 0,
    wireframe: !!initialState.wireframe,
    autoRotate: initialState.autoRotate !== false,
    layers: { ghost: true, callouts: true, flow: true, orbit: initialState.autoRotate !== false },
    tween: null,
    scrubbing: false,
    activeCallout: null,
    destroyed: false,
  };

  controls.autoRotate = state.layers.orbit;
  model.setExplode(state.explode);
  if (state.wireframe) model.setWireframe(true);

  const V = model.view;
  const TARGET = new THREE.Vector3(...V.target);
  const VIEW_DIR = new THREE.Vector3(...V.dir).normalize();
  controls.target.copy(TARGET);
  controls.minDistance = 2.4;
  controls.maxDistance = 18;

  let viewW = 680;
  let viewH = 380;
  let lastCalloutsData = [];

  function fitCamera() {
    const rect = hud.stageEl.getBoundingClientRect();
    viewW = Math.max(320, Math.round(rect.width || 680));
    viewH = Math.max(240, Math.round(rect.height || 380));
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / viewH;
    camera.clearViewOffset();

    const halfFov = (camera.fov * D2R) / 2;
    const dist = Math.max(
      V.radius / Math.tan(halfFov),
      V.radius / (Math.tan(halfFov) * Math.max(0.85, camera.aspect * 0.72))
    );
    camera.position.copy(TARGET).addScaledVector(VIEW_DIR, dist * 1.15);
    camera.updateProjectionMatrix();
    controls.update();
    outlineMat.uniforms.uPx.value = (2.1 / Math.max(viewH, 320)) * (2 * Math.tan(halfFov));
  }

  fitCamera();
  const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fitCamera) : null;
  if (resizeObserver) resizeObserver.observe(hud.stageEl);

  // Build projected drafting callout balloons & SVG elbow leaders
  const SVGNS = "http://www.w3.org/2000/svg";
  const calloutItems = (model.callouts || []).map((c) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "ink-callout";
    el.innerHTML = `<span class="ink-bn">${c.n}</span><span class="ink-nm"></span>`;
    el.querySelector(".ink-nm").textContent = c.name;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      state.activeCallout = state.activeCallout === c.n ? null : c.n;
      calloutItems.forEach((ci) => ci.el.classList.toggle("active", ci.n === state.activeCallout));
      if (onCalloutSelect) onCalloutSelect(c.n);
    });
    hud.calloutsLayer.appendChild(el);

    const line = document.createElementNS(SVGNS, "polyline");
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "rgba(22,27,38,.58)");
    line.setAttribute("stroke-width", "1.1");
    hud.leadersSvg.appendChild(line);

    const dot = document.createElementNS(SVGNS, "circle");
    dot.setAttribute("r", "2.6");
    dot.setAttribute("fill", INK_HEX);
    hud.leadersSvg.appendChild(dot);

    return { ...c, el, line, dot, ax: 0, ay: 0, ly: 0 };
  });

  const cv3 = new THREE.Vector3();
  const BOX = [];
  const [bmin, bmax] = V.box;
  for (const x of [bmin[0], bmax[0]]) {
    for (const y of [bmin[1], bmax[1]]) {
      for (const z of [bmin[2], bmax[2]]) {
        BOX.push(new THREE.Vector3(x, y, z));
      }
    }
  }
  const toScreen = (v, W, H) => [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];

  function footprint(W, H) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of BOX) {
      cv3.copy(p).project(camera);
      const [x, y] = toScreen(cv3, W, H);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    return { minX, maxX, minY, maxY };
  }

  function placeCallouts(W, H) {
    lastCalloutsData = [];
    if (!state.layers.callouts) {
      calloutItems.forEach((c) => {
        c.el.style.opacity = "0";
        c.line.style.opacity = "0";
        c.dot.style.opacity = "0";
      });
      return;
    }

    const { minX, maxX, minY, maxY } = footprint(W, H);
    const shown = [];
    for (const c of calloutItems) {
      c.at(cv3, state);
      cv3.project(camera);
      if (cv3.z >= 1) {
        c.el.style.opacity = "0";
        c.line.style.opacity = "0";
        c.dot.style.opacity = "0";
        continue;
      }
      [c.ax, c.ay] = toScreen(cv3, W, H);
      shown.push(c);
    }

    shown.sort((a, b) => a.ax - b.ax);
    const half = Math.ceil(shown.length / 2);
    const sides = { L: shown.slice(0, half), R: shown.slice(half) };
    const gap = 28;
    const padX = 12;
    const wL = Math.max(84, ...sides.L.map((c) => c.el.offsetWidth || 110));
    const wR = Math.max(84, ...sides.R.map((c) => c.el.offsetWidth || 110));
    const colL = Math.max(padX + wL, minX - 24);
    const colR = Math.min(W - padX - wR, maxX + 24);
    const yTop = 50;
    const yBot = H - 56;

    for (const [key, list] of Object.entries(sides)) {
      list.sort((a, b) => a.ay - b.ay);
      let y = -Infinity;
      for (const c of list) {
        c.ly = Math.max(c.ay, y + gap, yTop);
        y = c.ly;
      }
      const over = y - Math.min(yBot, Math.max(maxY, minY + list.length * gap));
      if (over > 0) for (const c of list) c.ly -= over;
      for (let k = list.length - 2; k >= 0; k--) {
        list[k].ly = Math.min(list[k].ly, list[k + 1].ly - gap);
      }
      for (const c of list) {
        c.ly = Math.max(yTop, Math.min(yBot, c.ly));
        const left = key === "L";
        const colX = left ? colL : colR;
        c.el.classList.toggle("left", left);
        c.el.style.left = `${colX}px`;
        c.el.style.top = `${c.ly}px`;
        c.el.style.opacity = "1";

        const elbowX = colX + (left ? 14 : -14);
        const ptsStr = `${c.ax.toFixed(1)},${c.ay.toFixed(1)} ${elbowX.toFixed(1)},${c.ly.toFixed(1)} ${colX.toFixed(1)},${c.ly.toFixed(1)}`;
        c.line.setAttribute("points", ptsStr);
        c.line.style.opacity = "1";
        c.dot.setAttribute("cx", c.ax.toFixed(1));
        c.dot.setAttribute("cy", c.ay.toFixed(1));
        c.dot.style.opacity = "1";

        lastCalloutsData.push({
          n: c.n,
          name: c.name,
          ax: c.ax,
          ay: c.ay,
          elbowX,
          colX,
          ly: c.ly,
          left,
        });
      }
    }
  }

  // Render phase track segments
  hud.renderPhaseTrack(P, bounds(), CYCLE);

  let lastTheta = state.theta;
  let lastTs = performance.now();
  let rafId = 0;

  function updateHud(phi, phaseIdx) {
    const ph = P[phaseIdx] || P[0];
    const readouts = (model.readouts || []).map((r) => {
      const v = r.value({ phi, phase: phaseIdx, state });
      return typeof v === "string" ? { label: r.label, text: v, cls: "" } : { label: r.label, text: v.text, cls: v.cls || "" };
    });
    hud.update({
      phi,
      cycle: CYCLE,
      phaseIdx,
      phase: ph,
      playing: state.playing,
      slow: state.slow,
      readouts,
    });
  }

  function frame(now) {
    if (state.destroyed) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (state.tween) {
      state.tween.t += dt / state.tween.dur;
      if (state.tween.t >= 1) {
        state.theta = state.tween.to;
        state.tween = null;
      } else {
        const u = state.tween.t;
        const ease = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        state.theta = state.tween.from + (state.tween.to - state.tween.from) * ease;
      }
    } else if (state.playing && !state.scrubbing) {
      state.theta += (115 / state.slow) * dt;
    }

    const dTheta = state.theta - lastTheta;
    lastTheta = state.theta;
    model.pose(state.theta, dTheta, state);
    controls.update();
    renderer.render(scene, camera);

    const phi = mod(state.theta, CYCLE);
    const phaseIdx = phaseOf(phi);
    updateHud(phi, phaseIdx);
    placeCallouts(viewW, viewH);

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);

  return {
    setExplode(val) {
      state.explode = clamp01(Number(val) || 0);
      model.setExplode(state.explode);
    },
    toggleAutoRotate() {
      state.layers.orbit = !state.layers.orbit;
      state.autoRotate = state.layers.orbit;
      controls.autoRotate = state.layers.orbit;
      return state.layers.orbit;
    },
    toggleWireframe() {
      state.wireframe = !state.wireframe;
      model.setWireframe(state.wireframe);
      return state.wireframe;
    },
    toggleSimulation() {
      state.tween = null;
      state.playing = !state.playing;
      return state.playing;
    },
    stepPhase(dir) {
      const b = bounds();
      const phi = mod(state.theta, CYCLE);
      const k = phaseOf(phi, b);
      const eps = CYCLE / 120;
      const targetIdx = dir > 0 ? (k + 1) % b.length : mod(phi - b[k], CYCLE) > CYCLE / 20 ? k : (k - 1 + b.length) % b.length;
      const targetPhi = b[targetIdx] + eps;
      let d = mod(targetPhi - phi, CYCLE);
      if (dir < 0 && d > 0) d -= CYCLE;
      state.tween = { from: state.theta, to: state.theta + d, t: 0, dur: 0.45 };
      state.playing = false;
    },
    setSpeed(slow) {
      state.slow = slow;
    },
    scrubTo(fraction) {
      const targetPhi = clamp01(fraction) * CYCLE;
      let d = targetPhi - mod(state.theta, CYCLE);
      if (d > CYCLE / 2) d -= CYCLE;
      if (d < -CYCLE / 2) d += CYCLE;
      state.theta += d;
    },
    setScrubbing(on) {
      state.scrubbing = on;
      if (on) {
        state.tween = null;
        state.playing = false;
      }
    },
    setLayer(key, on) {
      state.layers[key] = on;
      if (key === "orbit") {
        state.autoRotate = on;
        controls.autoRotate = on;
      } else {
        model.setLayer(key, on);
      }
    },
    highlightCallout(n) {
      state.activeCallout = Number(n) || null;
      calloutItems.forEach((ci) => ci.el.classList.toggle("active", ci.n === state.activeCallout));
    },
    resetCamera() {
      state.explode = 0;
      model.setExplode(0);
      controls.target.copy(TARGET);
      fitCamera();
    },
    exportPng(filename) {
      renderer.render(scene, camera);
      const W = 1400;
      const H = 860;
      const out = document.createElement("canvas");
      out.width = W;
      out.height = H;
      const ctx = out.getContext("2d");

      // Paper background + engineering grid
      ctx.fillStyle = PAPER_HEX;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(70,110,160,0.08)";
      ctx.lineWidth = 1;
      for (let x = 20; x < W; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 20; y < H; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(70,110,160,0.16)";
      for (let x = 100; x < W; x += 100) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 100; y < H; y += 100) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Outer drafting border
      ctx.strokeStyle = INK_HEX;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      // Draw WebGL frame scaled cleanly
      const scale = Math.min((W - 120) / viewW, (H - 140) / viewH);
      const dw = viewW * scale;
      const dh = viewH * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      ctx.drawImage(canvas, dx, dy, dw, dh);

      // Draw projected callout leaders & balloons
      ctx.font = "600 15px 'Segoe UI', Tahoma, sans-serif";
      ctx.textBaseline = "middle";
      for (const c of lastCalloutsData) {
        const ax = dx + c.ax * scale;
        const ay = dy + c.ay * scale;
        const ex = dx + c.elbowX * scale;
        const cx = dx + c.colX * scale;
        const cy = dy + c.ly * scale;
        ctx.strokeStyle = "rgba(22,27,38,0.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ex, cy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.fillStyle = INK_HEX;
        ctx.beginPath();
        ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
        ctx.fill();

        const label = `${c.n} · ${c.name}`;
        const tw = ctx.measureText(label).width + 20;
        const bx = c.left ? cx - tw : cx;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = INK_HEX;
        ctx.lineWidth = 1.4;
        ctx.fillRect(bx, cy - 14, tw, 28);
        ctx.strokeRect(bx, cy - 14, tw, 28);
        ctx.fillStyle = INK_HEX;
        ctx.fillText(label, bx + 10, cy);
      }

      // Title block stamp
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK_HEX;
      ctx.lineWidth = 1.6;
      ctx.fillRect(42, H - 96, 460, 56);
      ctx.strokeRect(42, H - 96, 460, 56);
      ctx.fillStyle = INK_HEX;
      ctx.font = "bold 16px monospace";
      ctx.fillText(`INKWORKS 3D · ${(item && item.code) || kind.toUpperCase()}`, 58, H - 76);
      ctx.font = "13px 'Segoe UI', Tahoma, sans-serif";
      ctx.fillText((item && (item.arabicName || item.name)) || "", 58, H - 54);

      const link = document.createElement("a");
      link.download = filename || `${(item && item.code) || "cad3d"}-inkworks.png`;
      link.href = out.toDataURL("image/png");
      link.click();
    },
    destroy() {
      state.destroyed = true;
      cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
