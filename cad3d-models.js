// Inkworks-inspired 3D Mechanical Assembly & Kinematic Models for SAIFIDRIDI STOCK DZ
// Every mechanism is driven deterministically by a single driver angle `theta` in degrees.

export function detectModelKind(item) {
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

function createAssemblyHelper(kit) {
  const { THREE } = kit;
  const explodables = [];
  const ghosts = [];
  const flows = [];
  const solids = [];

  function trackSolid(obj) {
    solids.push(obj);
    return obj;
  }

  function makePart(geo, mat, opts) {
    return trackSolid(kit.part(geo, mat, opts));
  }

  function makeGhost(geo, threshold) {
    const g = kit.ghost(geo, threshold);
    ghosts.push(g);
    return g;
  }

  function addExplode(obj, basePos, offsetVec) {
    obj.position.set(basePos[0], basePos[1], basePos[2]);
    explodables.push({
      obj,
      base: new THREE.Vector3(basePos[0], basePos[1], basePos[2]),
      offset: new THREE.Vector3(offsetVec[0], offsetVec[1], offsetVec[2]),
    });
    return obj;
  }

  function addStream(points, color, opts = {}) {
    const s = kit.stream(points, color, opts);
    flows.push(s);
    return s;
  }

  function applyExplode(amount) {
    for (const item of explodables) {
      item.obj.position.copy(item.base).addScaledVector(item.offset, amount);
    }
  }

  function setLayer(key, on) {
    if (key === "ghost") {
      ghosts.forEach((g) => { g.visible = on; });
    } else if (key === "flow") {
      flows.forEach((s) => { s.points.visible = on; });
    }
  }

  function setWireframe(on) {
    for (const grp of solids) {
      grp.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (child.material.isShaderMaterial) {
          child.visible = !on;
          return;
        }
        if (!child.userData._origMat) {
          child.userData._origMat = {
            transparent: child.material.transparent,
            opacity: child.material.opacity,
            wireframe: child.material.wireframe,
          };
        }
        if (child.material === kit.M.glass) {
          child.material.wireframe = on;
        } else if (on) {
          child.material = child.material.clone();
          child.material.wireframe = true;
          child.material.opacity = 0.32;
          child.material.transparent = true;
        } else if (child.userData._baseMatRef) {
          child.material = child.userData._baseMatRef;
        }
      });
    }
  }

  // Track original material references before any wireframe clone happens
  function snapshotMaterials(root) {
    root.traverse((child) => {
      if (child.isMesh && child.material && !child.material.isShaderMaterial && !child.userData._baseMatRef) {
        child.userData._baseMatRef = child.material;
      }
    });
  }

  const zCyl = (rTop, rBot, len, seg = 32, open = false) =>
    new THREE.CylinderGeometry(rTop, rBot, len, seg, 1, open).rotateX(Math.PI / 2);

  return {
    makePart,
    makeGhost,
    addExplode,
    addStream,
    applyExplode,
    setLayer,
    setWireframe,
    snapshotMaterials,
    zCyl,
    flows,
    ghosts,
  };
}

export function buildInkworksModel(kind, kit, item) {
  const { THREE, part, ghost, ghostRings, markLine, inkRing, flash, xCyl, gearGeometry, springGeometry, hull, toon, M, HUES, D2R, mod, clamp01, smooth } = kit;
  const H = createAssemblyHelper(kit);
  const root = new THREE.Group();

  const C_BLUE = new THREE.Color(HUES.blue);
  const C_OCHRE = new THREE.Color(HUES.ochre);
  const C_RED = new THREE.Color(HUES.red);
  const C_COPPER = new THREE.Color("#d39a63");

  // Explosion axis helper lines
  const axisGroup = new THREE.Group();
  axisGroup.visible = false;
  root.add(axisGroup);
  function addAxisLine(p0, p1) {
    const l = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p0), new THREE.Vector3(...p1)]),
      kit.ghostLine
    );
    l.computeLineDistances();
    axisGroup.add(l);
  }

  let explodeVal = 0;
  let flowVisible = true;
  let modelSpec = null;

  // =========================================================================
  // 1. PARAMETRIC INTERNAL GEAR PUMP (Z13 / Z9 Crescent Gerotor)
  // =========================================================================
  if (kind === "internal_gear_pump") {
    addAxisLine([0, 0, -2.8], [0, 0, 2.8]);
    const backCover = H.makePart(H.zCyl(1.75, 1.75, 0.24, 36), M.dark);
    H.addExplode(backCover, [0, 0, -0.72], [0, 0, -1.35]);
    root.add(backCover);

    const housing = H.makeGhost(H.zCyl(1.74, 1.74, 1.15, 36));
    root.add(housing);

    // Outer 13-tooth ring gear
    const outerRing = new THREE.Group();
    const ringBody = H.makePart(
      new THREE.ExtrudeGeometry((() => {
        const s = new THREE.Shape();
        s.absarc(0, 0, 1.56, 0, Math.PI * 2, false);
        const hole = new THREE.Path();
        const teeth = 13;
        for (let k = 0; k <= teeth * 4; k++) {
          const a = (k / (teeth * 4)) * Math.PI * 2;
          const rr = k % 4 < 2 ? 1.24 : 1.08;
          k === 0 ? hole.moveTo(rr * Math.cos(a), rr * Math.sin(a)) : hole.lineTo(rr * Math.cos(a), rr * Math.sin(a));
        }
        s.holes.push(hole);
        return s;
      })(), { depth: 0.72, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -0.36),
      M.copper
    );
    outerRing.add(ringBody);
    const ringMark = markLine(0.32, 1.18);
    ringMark.position.z = 0.37;
    outerRing.add(ringMark);
    root.add(outerRing);

    // Inner eccentric 9-tooth pinion
    const pinionGroup = new THREE.Group();
    const pinionGeo = gearGeometry(0.84, 9, 0.74, 0.22, 0.14).rotateY(-Math.PI / 2);
    pinionGroup.add(H.makePart(pinionGeo, M.alloy));
    const pinMark = markLine(0.38, 0.28);
    pinMark.position.z = 0.38;
    pinionGroup.add(pinMark);
    H.addExplode(pinionGroup, [0.34, 0, 0], [0, 0, 0.45]);
    root.add(pinionGroup);

    // Crescent divider seal
    const crescentShape = new THREE.Shape();
    crescentShape.absarc(0, 0, 1.02, Math.PI * 0.62, Math.PI * 1.38, false);
    crescentShape.absarc(0.34, 0, 0.84, Math.PI * 1.32, Math.PI * 0.68, true);
    crescentShape.closePath();
    const crescent = H.makePart(
      new THREE.ExtrudeGeometry(crescentShape, { depth: 0.7, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -0.35),
      M.steel
    );
    H.addExplode(crescent, [0, 0, 0], [-0.45, 0, 0.7]);
    root.add(crescent);

    // Drive shaft
    const shaft = H.makePart(H.zCyl(0.22, 0.22, 2.35, 24), M.steel);
    H.addExplode(shaft, [0.34, 0, 0.48], [0, 0, 1.1]);
    root.add(shaft);

    // Front cover + translucent ports
    const frontCover = H.makePart(H.zCyl(1.75, 1.75, 0.22, 36), M.steel);
    H.addExplode(frontCover, [0, 0, 0.7], [0, 0, 1.35]);
    root.add(frontCover);

    const portIn = H.makePart(new THREE.CylinderGeometry(0.26, 0.26, 0.75, 20), M.glass, { edges: false, outline: false });
    portIn.position.set(-0.78, 1.15, 0.92);
    H.addExplode(portIn, [-0.78, 1.15, 0.92], [0, 0.4, 1.35]);
    root.add(portIn);
    root.add(ghostRings(new THREE.LineCurve3(new THREE.Vector3(-0.78, 0.78, 0.92), new THREE.Vector3(-0.78, 1.52, 0.92)), 0.26, 4));

    const portOut = H.makePart(new THREE.CylinderGeometry(0.26, 0.26, 0.75, 20), M.glass, { edges: false, outline: false });
    portOut.position.set(0.78, 1.15, 0.92);
    H.addExplode(portOut, [0.78, 1.15, 0.92], [0, 0.4, 1.35]);
    root.add(portOut);
    root.add(ghostRings(new THREE.LineCurve3(new THREE.Vector3(0.78, 0.78, 0.92), new THREE.Vector3(0.78, 1.52, 0.92)), 0.26, 4));

    const suctionFlow = H.addStream(
      [new THREE.Vector3(-0.78, 1.65, 0.92), new THREE.Vector3(-0.78, 0.85, 0.4), new THREE.Vector3(-0.92, -0.15, 0), new THREE.Vector3(-0.4, -0.95, 0)],
      HUES.blue, { count: 22, size: 6, parent: root }
    );
    const dischargeFlow = H.addStream(
      [new THREE.Vector3(0.25, -0.95, 0), new THREE.Vector3(0.95, -0.2, 0), new THREE.Vector3(0.78, 0.85, 0.45), new THREE.Vector3(0.78, 1.65, 0.92)],
      HUES.red, { count: 22, size: 6, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "سحب المائع", nick: "suction", color: HUES.blue, desc: "انفراج أسنان الترس القائد والحلقة يولّد تخلخلاً يسحب الزيت إلى حجيرات النقل." },
        { name: "النقل حول الهلال", nick: "carry", color: HUES.ochre, desc: "تنتقل الجيوب المملوءة بين الأسنان مع عزل تام عبر الحاجز الهلالي لمنع الارتداد." },
        { name: "التفريغ بالضغط", nick: "deliver", color: HUES.red, desc: "تتداخل الأسنان في منطقة الانضغاط وتدفع المائع بضغط منتظم نحو مخرج التفريغ." },
      ],
      view: { target: [0, 0.1, 0], dir: [2.2, 1.6, 4.6], radius: 2.55, box: [[-1.8, -1.8, -1.2], [1.8, 1.8, 1.6]] },
      callouts: [
        { n: 1, name: "الترس الحلقي (Z13)", at: (v) => outerRing.localToWorld(v.set(0, 1.38, 0.2)) },
        { n: 2, name: "الترس القائد (Z9)", at: (v) => pinionGroup.localToWorld(v.set(0, -0.68, 0.25)) },
        { n: 3, name: "الحاجز الهلالي", at: (v) => crescent.localToWorld(v.set(-0.92, 0, 0.2)) },
        { n: 4, name: "عمود الإدارة", at: (v) => shaft.localToWorld(v.set(0, 0, 1.05)) },
        { n: 5, name: "منفذ السحب والتفريغ", at: (v) => portOut.localToWorld(v.set(0, 0.35, 0)) },
      ],
      readouts: [
        { label: "النسبة", value: () => "13 : 9" },
        { label: "الخلوص", value: () => "0.08 mm" },
        { label: "الإزاحة", value: () => "18.4 cc/rev" },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        outerRing.rotation.z = a;
        pinionGroup.rotation.z = a * (13 / 9);
        shaft.rotation.z = a * (13 / 9);
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        if (flowVisible) {
          suctionFlow.mat.opacity = 0.85;
          dischargeFlow.mat.opacity = 0.85;
          suctionFlow.advance(fStep * 1.4);
          dischargeFlow.advance(fStep * 1.4);
        } else {
          suctionFlow.mat.opacity = 0;
          dischargeFlow.mat.opacity = 0;
        }
      },
    };
  }

  // =========================================================================
  // 2. OPENMOTOR PROPULSION UNIT (CIANO_1_42 125_40)
  // =========================================================================
  else if (kind === "motor") {
    addAxisLine([0, 0, -2.9], [0, 0, 2.9]);
    const statorGhost = H.makeGhost(H.zCyl(1.55, 1.55, 1.8, 36));
    root.add(statorGhost);

    // 14 radial cooling fins
    const finGroup = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const fin = H.makePart(new THREE.BoxGeometry(0.14, 0.28, 1.68), M.alloy);
      fin.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, 0);
      fin.rotation.z = a + Math.PI / 2;
      finGroup.add(fin);
    }
    H.addExplode(finGroup, [0, 0, 0], [0, 0.55, 0]);
    root.add(finGroup);

    // 12 concentrated copper stator windings (heat-reactive)
    const coilMat = toon("#d39a63");
    const coilGroup = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const coil = H.makePart(new THREE.BoxGeometry(0.24, 0.34, 1.32), coilMat);
      coil.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
      coil.rotation.z = a + Math.PI / 2;
      coilGroup.add(coil);
    }
    H.addExplode(coilGroup, [0, 0, 0], [0, 0, -0.5]);
    root.add(coilGroup);

    // Spinning 42-pole silicon-steel inrunner rotor
    const rotor = new THREE.Group();
    rotor.add(H.makePart(H.zCyl(0.84, 0.84, 1.24, 28), M.steel));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const mag = H.makePart(new THREE.BoxGeometry(0.08, 0.16, 1.16), i % 2 ? M.dark : M.valve, { outline: false });
      mag.position.set(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0);
      mag.rotation.z = a;
      rotor.add(mag);
    }
    const rotorMark = markLine(0.36, 0.45);
    rotorMark.position.z = 0.63;
    rotor.add(rotorMark);
    H.addExplode(rotor, [0, 0, 0], [0, 0, 0.65]);
    root.add(rotor);

    // Precision shaft + front/rear endbells
    const shaft = H.makePart(H.zCyl(0.24, 0.24, 2.95, 24), M.alloy);
    H.addExplode(shaft, [0, 0, 0.32], [0, 0, 1.35]);
    root.add(shaft);

    const frontBell = H.makePart(H.zCyl(1.62, 1.62, 0.2, 32), M.steel);
    H.addExplode(frontBell, [0, 0, 1.02], [0, 0, 1.65]);
    root.add(frontBell);

    const rearBell = H.makePart(H.zCyl(1.56, 1.56, 0.2, 32), M.dark);
    H.addExplode(rearBell, [0, 0, -1.02], [0, 0, -1.45]);
    root.add(rearBell);

    const airFlowTop = H.addStream(
      [new THREE.Vector3(0, 1.25, -1.5), new THREE.Vector3(0, 1.28, 0), new THREE.Vector3(0, 1.25, 1.5)],
      HUES.blue, { count: 16, size: 5.5, parent: root }
    );
    const airFlowBot = H.addStream(
      [new THREE.Vector3(0, -1.25, -1.5), new THREE.Vector3(0, -1.28, 0), new THREE.Vector3(0, -1.25, 1.5)],
      HUES.blue, { count: 16, size: 5.5, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "تحريض الملفات", nick: "excite", color: HUES.blue, desc: "يغذي التيار ثلاثي الطور ملفات النحاس المركزة لتوليد مجال مغناطيسي دوّار." },
        { name: "توليد العزم", nick: "torque", color: HUES.ochre, desc: "يتفاعل المجال مع أقطاب الدوار الـ 42 لتدوير عمود الخرج بكفاءة عالية." },
        { name: "التبريد الهوائي", nick: "cool", color: HUES.red, desc: "يمر تيار الهواء عبر زعانف الألومنيوم لتبديد الحرارة والحفاظ على العزل." },
      ],
      view: { target: [0, 0, 0.1], dir: [2.5, 1.5, 4.4], radius: 2.55, box: [[-1.8, -1.8, -1.5], [1.8, 1.8, 1.9]] },
      callouts: [
        { n: 1, name: "زعانف التبريد الهوائي", at: (v) => finGroup.localToWorld(v.set(0, 1.75, 0)) },
        { n: 2, name: "لفائف النحاس المركزة", at: (v) => coilGroup.localToWorld(v.set(1.18, 0.3, 0.4)) },
        { n: 3, name: "الدوار 42 قطب", at: (v) => rotor.localToWorld(v.set(-0.7, 0.5, 0.5)) },
        { n: 4, name: "عمود نقل الحركة", at: (v) => shaft.localToWorld(v.set(0, 0, 1.35)) },
      ],
      readouts: [
        { label: "القدرة", value: () => "4.5 kW" },
        { label: "السرعة", value: () => "1900 RPM" },
        { label: "حرارة اللفائف", value: ({ phase }) => phase === 2 ? { text: "78 °C", cls: "hot" } : "62 °C" },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        rotor.rotation.z = a;
        shaft.rotation.z = a;
        const heat = 0.15 + 0.35 * (0.5 - 0.5 * Math.cos(a));
        coilMat.color.copy(C_COPPER).lerp(C_RED, heat * 0.45);
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        const op = flowVisible ? 0.78 : 0;
        airFlowTop.mat.opacity = op;
        airFlowBot.mat.opacity = op;
        airFlowTop.advance(fStep * 1.2);
        airFlowBot.advance(fStep * 1.2);
      },
    };
  }

  // =========================================================================
  // 3. MODULAR 3030 CONVEYOR BELT ASSEMBLY
  // =========================================================================
  else if (kind === "conveyor") {
    addAxisLine([0, -1.2, 0], [0, 1.6, 0]);
    const railFront = H.makePart(new THREE.BoxGeometry(4.4, 0.28, 0.28), M.alloy);
    H.addExplode(railFront, [0, 0, 1.05], [0, 0, 0.9]);
    const railBack = H.makePart(new THREE.BoxGeometry(4.4, 0.28, 0.28), M.alloy);
    H.addExplode(railBack, [0, 0, -1.05], [0, 0, -0.9]);
    root.add(railFront, railBack);

    // 4 support legs
    [[-1.7, 1.05], [1.7, 1.05], [-1.7, -1.05], [1.7, -1.05]].forEach(([lx, lz]) => {
      const leg = H.makePart(new THREE.BoxGeometry(0.24, 0.75, 0.24), M.dark);
      H.addExplode(leg, [lx, -0.5, lz], [0, -0.45, lz > 0 ? 0.9 : -0.9]);
      root.add(leg);
    });

    // 4 rollers with red timing marks
    const rollers = [];
    [-1.85, -0.62, 0.62, 1.85].forEach((rx, idx) => {
      const rg = new THREE.Group();
      const cyl = H.makePart(H.zCyl(0.26, 0.26, 1.76, 20), idx === 3 ? M.copper : M.steel);
      rg.add(cyl);
      const rm = markLine(0.22, 0.04);
      rm.position.z = 0.89;
      rg.add(rm);
      H.addExplode(rg, [rx, 0, 0], [0, 0.2, 0]);
      root.add(rg);
      rollers.push(rg);
    });

    // Belt loop built from convex hull wrapping around end rollers
    const beltArc = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      beltArc.push([-1.85 + Math.cos(a) * 0.295, Math.sin(a) * 0.295]);
      beltArc.push([1.85 + Math.cos(a) * 0.295, Math.sin(a) * 0.295]);
    }
    const beltPts = hull(beltArc);
    const beltShape = new THREE.Shape();
    beltPts.forEach(([x, y], i) => (i === 0 ? beltShape.moveTo(x, y) : beltShape.lineTo(x, y)));
    beltShape.closePath();
    const beltGeo = new THREE.ExtrudeGeometry(beltShape, { depth: 1.56, bevelEnabled: false }).translate(0, 0, -0.78);
    const belt = H.makePart(beltGeo, M.rubber);
    H.addExplode(belt, [0, 0, 0], [0, 0.85, 0]);
    root.add(belt);

    // Drive motor + flange coupler
    const gearmotor = H.makePart(H.zCyl(0.32, 0.32, 0.85, 20), M.copper);
    H.addExplode(gearmotor, [1.85, 0, 1.58], [0, 0, 1.25]);
    root.add(gearmotor);

    // Sensor bridge (ghost) + beam flash
    const arch = H.makeGhost(new THREE.BoxGeometry(0.32, 0.95, 2.15));
    arch.position.set(0.2, 0.62, 0);
    root.add(arch);
    const sensorBeam = flash(0.01);
    sensorBeam.position.set(0.2, 0.72, 0);
    root.add(sensorBeam);

    // Moving carrier cleats/boxes synced to theta
    const parcel = H.makePart(new THREE.BoxGeometry(0.45, 0.26, 0.45), M.ceramic);
    root.add(parcel);

    const beltStream = H.addStream(
      [new THREE.Vector3(-1.85, 0.34, 0), new THREE.Vector3(0, 0.34, 0), new THREE.Vector3(1.85, 0.34, 0)],
      HUES.blue, { count: 14, size: 5.5, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "التغذية والدفع", nick: "drive", color: HUES.blue, desc: "يدير محرك 37mm الأسطوانة القائدة عبر فلانشة ربط لنقل العزم إلى الحزام." },
        { name: "السير والاستقامة", nick: "convey", color: HUES.ochre, desc: "تنزلق القطع على الحزام المطاطي فوق أسطوانات ومحامل 688 منخفضة الاحتكاك." },
        { name: "كشف الفرز الضوئي", nick: "sense", color: HUES.red, desc: "يرصد حساس المسافة مرور القطعة أسفل الجسر لإحصائها وتوجيهها." },
      ],
      view: { target: [0, 0.15, 0], dir: [2.8, 2.0, 4.6], radius: 3.1, box: [[-2.4, -1.0, -1.6], [2.4, 1.4, 2.1]] },
      callouts: [
        { n: 1, name: "مقاطع الألومنيوم 3030", at: (v) => railFront.localToWorld(v.set(-1.2, 0.14, 0.14)) },
        { n: 2, name: "الأسطوانات ومحامل 688", at: (v) => rollers[0].localToWorld(v.set(0, 0.25, 0.7)) },
        { n: 3, name: "محرك الجر 37mm", at: (v) => gearmotor.localToWorld(v.set(0, 0.28, 0.3)) },
        { n: 4, name: "جسر وحساس الفرز", at: (v) => v.set(0.2, 1.1, 0.8) },
      ],
      readouts: [
        { label: "الهيكل", value: () => "3030 T-Slot" },
        { label: "المحامل", value: () => "6 × 688ZZ" },
        { label: "الحساس", value: ({ phi }) => (Math.abs(mod(phi, 360) - 205) < 40 ? { text: "DETECTED", cls: "hot" } : { text: "SCANNING", cls: "on" }) },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        rollers.forEach((r) => { r.rotation.z = -a * 2; });
        gearmotor.rotation.z = -a * 2;
        const frac = mod(theta, 360) / 360;
        const px = -1.65 + frac * 3.3;
        parcel.position.set(px, 0.43 + explodeVal * 0.85, 0);
        const senseHit = Math.exp(-Math.pow((px - 0.2) / 0.22, 2));
        sensorBeam.scale.setScalar(0.01 + senseHit * 0.75);
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        beltStream.mat.opacity = flowVisible ? 0.85 : 0;
        beltStream.advance(fStep);
      },
    };
  }

  // =========================================================================
  // 4. RECIPROCATING COMPRESSOR (API 618 Crank + Piston + Valves)
  // =========================================================================
  else if (kind === "compressor") {
    const R = 0.65, L = 1.75;
    const pistonY = (deg) => {
      const a = deg * D2R;
      return R * Math.cos(a) + Math.sqrt(L * L - (R * Math.sin(a)) ** 2);
    };
    const crankGroup = new THREE.Group();
    crankGroup.position.set(0, -1.1, 0);
    crankGroup.add(H.makePart(H.zCyl(0.85, 0.85, 0.24, 32), M.dark));
    const pin = H.makePart(H.zCyl(0.14, 0.14, 0.48, 20), M.steel);
    pin.position.set(0, R, 0.18);
    crankGroup.add(pin);
    const crankMark = markLine(0.35, 0.15);
    crankMark.position.z = 0.14;
    crankGroup.add(crankMark);
    root.add(crankGroup);

    const rodGroup = new THREE.Group();
    rodGroup.add(H.makePart(new THREE.BoxGeometry(0.16, L, 0.14).translate(0, L / 2, 0), M.steel));
    root.add(rodGroup);

    const pistonGroup = new THREE.Group();
    pistonGroup.add(H.makePart(new THREE.CylinderGeometry(0.68, 0.68, 0.62, 32), M.alloy));
    [-0.18, 0, 0.18].forEach((ry) => pistonGroup.add(inkRing(0.69, ry, kit.lineMat, 36)));
    H.addExplode(pistonGroup, [0, 0, 0], [0, 0.4, 0.8]);
    root.add(pistonGroup);

    const cylGhost = H.makeGhost(new THREE.CylinderGeometry(0.76, 0.76, 2.05, 36, 1, true));
    cylGhost.position.set(0, 0.88, 0);
    root.add(cylGhost);

    const headBlock = H.makePart(new THREE.BoxGeometry(1.75, 0.34, 1.55), M.steel);
    H.addExplode(headBlock, [0, 2.08, 0], [0, 0.95, 0]);
    root.add(headBlock);

    // Suction & discharge plate valves + coil springs
    const sucValve = H.makePart(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20), M.valve);
    const disValve = H.makePart(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20), M.valve);
    const sucSpring = H.makePart(springGeometry(0.12, 4, 0.018), M.copper, { outline: false });
    const disSpring = H.makePart(springGeometry(0.12, 4, 0.018), M.copper, { outline: false });
    sucSpring.position.set(-0.42, 2.24, 0);
    disSpring.position.set(0.42, 2.24, 0);
    root.add(sucValve, disValve, sucSpring, disSpring);

    // Gas chamber volume coloured by phase
    const gasMat = toon(HUES.blue, { transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: false });
    const gasMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1, 28), gasMat);
    root.add(gasMesh);

    const gasIn = H.addStream([new THREE.Vector3(-1.35, 2.45, 0), new THREE.Vector3(-0.42, 2.35, 0), new THREE.Vector3(-0.42, 1.7, 0)], HUES.blue, { count: 16, size: 5.5, parent: root });
    const gasOut = H.addStream([new THREE.Vector3(0.42, 1.7, 0), new THREE.Vector3(0.42, 2.35, 0), new THREE.Vector3(1.35, 2.45, 0)], HUES.red, { count: 16, size: 5.5, parent: root });

    modelSpec = {
      cycle: 360,
      bounds: () => [0, 160, 260, 330],
      phases: [
        { name: "سحب الغاز", nick: "suction", color: HUES.blue, desc: "يهبط المكبس للأسفل فيفتح صمام السحب بفارق الضغط لدخول الغاز البارد." },
        { name: "الانضغاط", nick: "compress", color: HUES.ochre, desc: "يصعد المكبس والصمامان مغلقان فيرتفع ضغط الغاز وحرارته تدريجياً." },
        { name: "التفريغ", nick: "deliver", color: HUES.red, desc: "يتغلب الضغط الداخلي على نابض صمام التفريغ فينساب الغاز المضغوط للخط." },
        { name: "تمدد الخلوص", nick: "re-expand", color: HUES.grey, desc: "يتمدد الغاز المتبقي في حيز الخلوص الميت قبل بداية شوط السحب الجديد." },
      ],
      view: { target: [0, 0.45, 0], dir: [2.2, 1.4, 5.0], radius: 2.95, box: [[-1.4, -2.0, -1.0], [1.4, 2.5, 1.0]] },
      callouts: [
        { n: 1, name: "صمام السحب والنابض", at: (v) => sucValve.localToWorld(v.set(0, 0.1, 0)) },
        { n: 2, name: "صمام التفريغ", at: (v) => disValve.localToWorld(v.set(0, 0.1, 0)) },
        { n: 3, name: "المكبس وحلقات التوجيه", at: (v) => pistonGroup.localToWorld(v.set(0.68, 0.1, 0)) },
        { n: 4, name: "عمود المرفق والذراع", at: (v) => crankGroup.localToWorld(v.set(0.55, 0, 0.2)) },
      ],
      readouts: [
        { label: "الضغط", value: ({ phi }) => (phi >= 260 && phi < 330 ? { text: "38.5 bar", cls: "hot" } : `${(1.2 + clamp01((phi - 150) / 110) * 37).toFixed(1)} bar`) },
        { label: "شوط المكبس", value: ({ phi }) => `${Math.round((1 - (pistonY(phi) - (L - R)) / (2 * R)) * 100)}%` },
      ],
      pose(theta, dTheta, st) {
        const a = theta * D2R;
        crankGroup.rotation.z = -a;
        const px = R * Math.sin(a), py = -1.1 + R * Math.cos(a);
        const cy = -1.1 + pistonY(theta);
        rodGroup.position.set(px, py, 0.18);
        rodGroup.rotation.z = -Math.atan2(-px, cy - py);
        pistonGroup.position.y = cy;

        const gasTop = 1.91;
        const gasBot = cy + 0.31;
        const gh = Math.max(0.08, gasTop - gasBot);
        gasMesh.position.y = gasBot + gh / 2;
        gasMesh.scale.y = gh;

        const phi = mod(theta, 360);
        const sLift = phi < 155 ? Math.sin((phi / 155) * Math.PI) * 0.18 : 0;
        const dLift = phi >= 260 && phi < 330 ? Math.sin(((phi - 260) / 70) * Math.PI) * 0.18 : 0;
        sucValve.position.set(-0.42, 1.92 - sLift, 0);
        disValve.position.set(0.42, 1.92 + dLift, 0);
        sucSpring.scale.y = Math.max(0.22, 0.35 - sLift * 0.9);
        disSpring.scale.y = Math.max(0.22, 0.35 - dLift * 0.9);

        if (phi < 160) gasMat.color.copy(C_BLUE);
        else if (phi < 260) gasMat.color.copy(C_BLUE).lerp(C_OCHRE, (phi - 160) / 100);
        else if (phi < 330) gasMat.color.copy(C_RED);
        else gasMat.color.copy(C_RED).lerp(C_BLUE, (phi - 330) / 30);

        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        gasIn.mat.opacity = flowVisible && sLift > 0.02 ? 0.9 : 0;
        gasOut.mat.opacity = flowVisible && dLift > 0.02 ? 0.9 : 0;
        gasIn.advance(fStep * 2);
        gasOut.advance(fStep * 2);
      },
    };
  }

  // =========================================================================
  // 5. GAS TURBINE BLADE (Inconel Fir-Tree + Film Cooling)
  // =========================================================================
  else if (kind === "turbine") {
    const discSeg = H.makePart(new THREE.CylinderGeometry(1.1, 1.1, 0.72, 24, 1, false, -0.45, 0.9).rotateX(Math.PI / 2), M.dark);
    H.addExplode(discSeg, [0, -1.15, 0], [0, -0.75, 0]);
    root.add(discSeg);

    // Fir-tree root
    const rootShape = new THREE.Shape();
    rootShape.moveTo(-0.34, 0); rootShape.lineTo(0.34, 0);
    rootShape.lineTo(0.24, 0.22); rootShape.lineTo(0.32, 0.34);
    rootShape.lineTo(0.2, 0.5); rootShape.lineTo(0.28, 0.65);
    rootShape.lineTo(-0.28, 0.65); rootShape.lineTo(-0.2, 0.5);
    rootShape.lineTo(-0.32, 0.34); rootShape.lineTo(-0.24, 0.22);
    rootShape.closePath();
    const firRoot = H.makePart(new THREE.ExtrudeGeometry(rootShape, { depth: 0.68, bevelEnabled: false }).translate(0, -0.65, -0.34), M.steel);
    root.add(firRoot);

    const platform = H.makePart(new THREE.BoxGeometry(0.95, 0.14, 0.92), M.alloy);
    root.add(platform);

    // Airfoil blade (heat-reactive)
    const airfoilMat = toon("#c3ccd8");
    const foil = new THREE.Shape();
    foil.moveTo(-0.32, -0.18);
    foil.bezierCurveTo(-0.2, 0.28, 0.22, 0.24, 0.38, -0.14);
    foil.bezierCurveTo(0.18, 0.04, -0.1, 0.06, -0.32, -0.18);
    const blade = H.makePart(new THREE.ExtrudeGeometry(foil, { depth: 1.85, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.07, 0), airfoilMat);
    root.add(blade);

    const shroudGhost = H.makeGhost(new THREE.BoxGeometry(1.15, 0.18, 1.05));
    shroudGhost.position.set(0, 2.02, 0);
    root.add(shroudGhost);

    const hotGas = H.addStream([new THREE.Vector3(-1.3, 1.1, -0.6), new THREE.Vector3(0, 1.15, 0.08), new THREE.Vector3(1.3, 1.0, 0.65)], HUES.red, { count: 24, size: 6, parent: root });
    const coolFilm = H.addStream([new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(-0.1, 1.55, 0.1)], HUES.blue, { count: 16, size: 5, parent: root });

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "توجيه الغاز الساخن", nick: "inlet", color: HUES.ochre, desc: "يصطدم تيار غاز الاحتراق بالجناح الهوائي للشفرة بسرعات فوق صوتية." },
        { name: "التمدد وبذل العزم", nick: "expand", color: HUES.red, desc: "يُولد فرق الضغط على السطحين عزم دوران هائل يُنقل عبر الجذر الشجري." },
        { name: "التبريد الغشائي", nick: "cool", color: HUES.blue, desc: "يتدفق هواء مضغوط داخل الشفرة ويخرج عبر ثقوب الليزر لحمايتها من 1150°C." },
      ],
      view: { target: [0, 0.65, 0], dir: [2.4, 1.2, 4.4], radius: 2.5, box: [[-1.3, -1.0, -0.8], [1.3, 2.2, 0.8]] },
      callouts: [
        { n: 1, name: "الجناح الهوائي TBC", at: (v) => blade.localToWorld(v.set(0.1, 1.35, 0)) },
        { n: 2, name: "غشاء التبريد الداخلي", at: (v) => blade.localToWorld(v.set(-0.22, 0.8, 0.1)) },
        { n: 3, name: "الجذر الشجري Fir-Tree", at: (v) => firRoot.localToWorld(v.set(0.26, -0.3, 0.34)) },
        { n: 4, name: "حافة التوجيه العلوية", at: (v) => v.set(0, 2.02, 0.45) },
      ],
      readouts: [
        { label: "السبيكة", value: () => "Inconel 738" },
        { label: "حرارة الغاز", value: ({ phi }) => (phi >= 120 && phi < 240 ? { text: "1140 °C", cls: "hot" } : "980 °C") },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        const heat = 0.25 + 0.45 * Math.sin(a * 0.5) ** 2;
        airfoilMat.color.set("#c3ccd8").lerp(C_RED, heat * 0.48);
        root.rotation.y = Math.sin(a) * 0.14;
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        hotGas.mat.opacity = flowVisible ? 0.85 : 0;
        coolFilm.mat.opacity = flowVisible ? 0.85 : 0;
        hotGas.advance(fStep * 1.4);
        coolFilm.advance(fStep * 1.1);
      },
    };
  }

  // =========================================================================
  // 6. CENTRIFUGAL VOLUTE PUMP
  // =========================================================================
  else if (kind === "pump") {
    const base = H.makePart(new THREE.BoxGeometry(3.5, 0.24, 1.75), M.dark);
    H.addExplode(base, [0, -1.35, 0], [0, -0.6, 0]);
    root.add(base);

    const voluteGhost = H.makeGhost(H.zCyl(1.18, 1.18, 0.72, 36));
    voluteGhost.position.set(-0.65, 0, 0);
    root.add(voluteGhost);

    const suctionPipe = H.makePart(H.zCyl(0.42, 0.42, 0.95, 24), M.glass, { edges: false, outline: false });
    H.addExplode(suctionPipe, [-0.65, 0, 0.85], [0, 0, 0.85]);
    root.add(suctionPipe);
    root.add(ghostRings(new THREE.LineCurve3(new THREE.Vector3(-0.65, 0, 0.38), new THREE.Vector3(-0.65, 0, 1.32)), 0.42, 4));

    const disPipe = H.makePart(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 24), M.glass, { edges: false, outline: false });
    H.addExplode(disPipe, [-0.65, 1.35, 0], [0, 0.75, 0]);
    root.add(disPipe);
    root.add(ghostRings(new THREE.LineCurve3(new THREE.Vector3(-0.65, 0.88, 0), new THREE.Vector3(-0.65, 1.82, 0)), 0.36, 4));

    const impeller = new THREE.Group();
    impeller.add(H.makePart(H.zCyl(0.92, 0.92, 0.14, 28), M.copper));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const vane = H.makePart(new THREE.BoxGeometry(0.56, 0.12, 0.32), M.alloy);
      vane.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.16);
      vane.rotation.z = a + 0.42;
      impeller.add(vane);
    }
    const impMark = markLine(0.32, 0.25);
    impMark.position.z = 0.34;
    impeller.add(impMark);
    H.addExplode(impeller, [-0.65, 0, 0], [-0.45, 0, 0.55]);
    root.add(impeller);

    const shaft = H.makePart(xCyl(0.16, 2.35, 20), M.steel);
    H.addExplode(shaft, [0.45, 0, 0], [0.55, 0, 0]);
    root.add(shaft);

    const bearingBox = H.makePart(new THREE.BoxGeometry(1.15, 0.95, 0.95), M.steel);
    H.addExplode(bearingBox, [0.85, -0.35, 0], [0.75, 0, 0]);
    root.add(bearingBox);

    const pumpFlow = H.addStream(
      [new THREE.Vector3(-0.65, 0, 1.45), new THREE.Vector3(-0.65, 0, 0.25), new THREE.Vector3(-0.15, 0.55, 0), new THREE.Vector3(-0.65, 1.85, 0)],
      HUES.blue, { count: 24, size: 6, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "السحب المحوري", nick: "suction", color: HUES.blue, desc: "يدخل السائل عبر فلانشة السحب إلى عين الدفاعة بضغط منخفض." },
        { name: "التسارع الطارد", nick: "boost", color: HUES.ochre, desc: "تكسب الريش المنحنية المائع طاقة حركية هائلة وتدفعه نحو المحيط." },
        { name: "التفريغ الحلزوني", nick: "discharge", color: HUES.red, desc: "يحول الغلاف الحلزوني السرعة إلى ضغط مستقر عند فوهة التفريغ." },
      ],
      view: { target: [0.05, 0.1, 0], dir: [2.4, 1.6, 4.6], radius: 2.8, box: [[-1.9, -1.5, -1.0], [1.8, 1.9, 1.5]] },
      callouts: [
        { n: 1, name: "فوهة التفريغ", at: (v) => disPipe.localToWorld(v.set(0, 0.35, 0)) },
        { n: 2, name: "فوهة السحب", at: (v) => suctionPipe.localToWorld(v.set(0, 0, 0.4)) },
        { n: 3, name: "الدفاعة والغلاف الحلزوني", at: (v) => impeller.localToWorld(v.set(0, -0.65, 0.1)) },
        { n: 4, name: "صندوق المحامل والعمود", at: (v) => bearingBox.localToWorld(v.set(0.3, 0.45, 0)) },
      ],
      readouts: [
        { label: "الضغط التفريغي", value: () => "14.2 bar" },
        { label: "الدوران", value: ({ phi }) => `${Math.round(phi)}°` },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        impeller.rotation.z = a;
        shaft.rotation.x = a;
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        pumpFlow.mat.opacity = flowVisible ? 0.85 : 0;
        pumpFlow.advance(fStep * 1.4);
      },
    };
  }

  // =========================================================================
  // 7. CENTRIFUGAL IMPELLER & WEAR RING
  // =========================================================================
  else if (kind === "impeller") {
    const backShroud = H.makePart(H.zCyl(1.42, 1.42, 0.16, 36), M.steel);
    H.addExplode(backShroud, [0, 0, -0.35], [0, 0, -0.85]);
    root.add(backShroud);

    const vanesGroup = new THREE.Group();
    vanesGroup.add(H.makePart(H.zCyl(0.45, 0.45, 0.62, 24), M.alloy));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const v = H.makePart(new THREE.BoxGeometry(0.85, 0.14, 0.46), M.copper);
      v.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0);
      v.rotation.z = a + 0.5;
      vanesGroup.add(v);
    }
    vanesGroup.add(markLine(0.35, 0.2));
    root.add(vanesGroup);

    const frontRing = H.makePart(new THREE.TorusGeometry(0.95, 0.12, 16, 36), M.dark);
    H.addExplode(frontRing, [0, 0, 0.36], [0, 0, 0.9]);
    root.add(frontRing);

    const sleeve = H.makePart(H.zCyl(0.26, 0.26, 1.65, 24), M.alloy);
    H.addExplode(sleeve, [0, 0, 0.1], [0, 0, 1.3]);
    root.add(sleeve);

    const flow = H.addStream([new THREE.Vector3(0, 0, 1.15), new THREE.Vector3(0.4, 0.35, 0.1), new THREE.Vector3(1.35, 0.75, 0)], HUES.blue, { count: 20, size: 6, parent: root });

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "دخول المائع للعين", nick: "eye", color: HUES.blue, desc: "يدخل المائع محورياً إلى عين الدفاعة بأقل اضطراب لتجنب التكهف." },
        { name: "الضخ بالريش المنحنية", nick: "vane", color: HUES.ochre, desc: "تتسارع جزيئات المائع على طول الريش المنحنية للخلف باتجاه المحيط." },
        { name: "إحكام حلقة التآكل", nick: "wear", color: HUES.red, desc: "تحصر حلقة التآكل الخلوص الأمامي (<0.35mm) لمنع ارتداد التدفق." },
      ],
      view: { target: [0, 0, 0], dir: [2.1, 1.4, 4.2], radius: 2.35, box: [[-1.6, -1.6, -1.0], [1.6, 1.6, 1.4]] },
      callouts: [
        { n: 1, name: "الريش المنحنية للخلف", at: (v) => vanesGroup.localToWorld(v.set(0.75, 0.55, 0.2)) },
        { n: 2, name: "حلقة التآكل الأمامية", at: (v) => frontRing.localToWorld(v.set(0, -0.95, 0.1)) },
        { n: 3, name: "جلبة العمود والخابور", at: (v) => sleeve.localToWorld(v.set(0, 0, 0.78)) },
      ],
      readouts: [
        { label: "التوازن", value: () => "ISO G2.5" },
        { label: "الخلوص", value: () => "< 0.35 mm" },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        vanesGroup.rotation.z = a;
        backShroud.rotation.z = a;
        sleeve.rotation.z = a;
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        flow.mat.opacity = flowVisible ? 0.85 : 0;
        flow.advance(fStep * 1.4);
      },
    };
  }

  // =========================================================================
  // 8. CARTRIDGE MECHANICAL SEAL (API 682)
  // =========================================================================
  else if (kind === "seal") {
    addAxisLine([-2.5, 0, 0], [2.5, 0, 0]);
    const sleeve = H.makePart(xCyl(0.45, 3.2, 28), M.alloy);
    const sleeveMark = markLine(0.32, 0.15);
    sleeveMark.position.x = -1.2;
    sleeve.add(sleeveMark);
    root.add(sleeve);

    const rotRing = H.makePart(xCyl(0.82, 0.36, 28), M.copper);
    H.addExplode(rotRing, [-0.45, 0, 0], [-0.85, 0, 0]);
    root.add(rotRing);

    const statRing = H.makePart(xCyl(0.84, 0.32, 28), M.rubber);
    H.addExplode(statRing, [0.02, 0, 0], [0.4, 0, 0]);
    root.add(statRing);

    const springs = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sp = H.makePart(springGeometry(0.08, 4, 0.015), M.steel, { outline: false });
      sp.rotation.z = Math.PI / 2;
      sp.position.set(-0.65, Math.cos(a) * 0.65, Math.sin(a) * 0.65);
      H.addExplode(sp, [-0.65, Math.cos(a) * 0.65, Math.sin(a) * 0.65], [-1.1, 0, 0]);
      root.add(sp);
      springs.push(sp);
    }

    const glandGhost = H.makeGhost(xCyl(1.28, 1.05, 32));
    glandGhost.position.set(0.48, 0, 0);
    root.add(glandGhost);

    const flushPort = H.makePart(new THREE.CylinderGeometry(0.14, 0.14, 0.55, 16), M.copper);
    H.addExplode(flushPort, [0.45, 1.38, 0], [0, 0.65, 0]);
    root.add(flushPort);

    const flushStream = H.addStream(
      [new THREE.Vector3(0.45, 1.75, 0), new THREE.Vector3(0.45, 0.9, 0), new THREE.Vector3(-0.18, 0.86, 0), new THREE.Vector3(-0.18, -0.86, 0)],
      HUES.blue, { count: 20, size: 5.5, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "دوران الوجه المتحرك", nick: "rotate", color: HUES.blue, desc: "يدور وجه كربيد التنجستن مع جلبة العمود بتزامن تام ومركز متوازن." },
        { name: "فيلم الإحكام الميكروني", nick: "film", color: HUES.ochre, desc: "تضغط النوابض الوجهين ليتشكل غشاء مائع بسماكة 1 ميكرون يمنع التآكل والتسرب." },
        { name: "تبريد منفذ Flush", nick: "flush", color: HUES.red, desc: "يزيل سائل التبريد API Plan 11 الحرارة المتولدة عند سطح الاحتكاك." },
      ],
      view: { target: [0, 0.1, 0], dir: [2.2, 1.5, 4.4], radius: 2.35, box: [[-1.9, -1.4, -1.4], [1.9, 1.7, 1.4]] },
      callouts: [
        { n: 1, name: "الجلبة الدوّارة", at: (v) => sleeve.localToWorld(v.set(-1.25, 0.45, 0)) },
        { n: 2, name: "حلقة SiC الثابتة", at: (v) => statRing.localToWorld(v.set(0, 0.84, 0)) },
        { n: 3, name: "نوابض التحميل", at: (v) => springs[0].localToWorld(v.set(-0.2, 0, 0)) },
        { n: 4, name: "منفذ تبريد Flush", at: (v) => flushPort.localToWorld(v.set(0, 0.25, 0)) },
      ],
      readouts: [
        { label: "الاستواء", value: () => "< 2 bands" },
        { label: "المعيار", value: () => "API 682" },
      ],
      pose(theta, dTheta) {
        const a = theta * D2R;
        sleeve.rotation.x = a;
        rotRing.rotation.x = a;
        const pulse = Math.sin(a * 2) * 0.06;
        springs.forEach((sp) => { sp.scale.y = 0.42 + pulse; });
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        flushStream.mat.opacity = flowVisible ? 0.85 : 0;
        flushStream.advance(fStep * 1.4);
      },
    };
  }

  // =========================================================================
  // 9. DEEP GROOVE BALL BEARING (6310-2Z/C3)
  // =========================================================================
  else if (kind === "bearing") {
    const outerRace = H.makePart(
      new THREE.ExtrudeGeometry((() => {
        const s = new THREE.Shape(); s.absarc(0, 0, 1.62, 0, Math.PI * 2, false);
        const h = new THREE.Path(); h.absarc(0, 0, 1.24, 0, Math.PI * 2, true); s.holes.push(h);
        return s;
      })(), { depth: 0.62, bevelEnabled: false, curveSegments: 36 }).translate(0, 0, -0.31),
      M.steel
    );
    H.addExplode(outerRace, [0, 0, 0], [0, 0, -0.75]);
    root.add(outerRace);

    const innerRace = new THREE.Group();
    innerRace.add(H.makePart(
      new THREE.ExtrudeGeometry((() => {
        const s = new THREE.Shape(); s.absarc(0, 0, 0.78, 0, Math.PI * 2, false);
        const h = new THREE.Path(); h.absarc(0, 0, 0.46, 0, Math.PI * 2, true); s.holes.push(h);
        return s;
      })(), { depth: 0.62, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -0.31),
      M.alloy
    ));
    const innerMark = markLine(0.24, 0.48);
    innerMark.position.z = 0.32;
    innerRace.add(innerMark);
    H.addExplode(innerRace, [0, 0, 0], [0, 0, 0.75]);
    root.add(innerRace);

    const cageGroup = new THREE.Group();
    const cageRing = H.makePart(new THREE.TorusGeometry(1.01, 0.06, 12, 36), M.copper);
    cageGroup.add(cageRing);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const ball = H.makePart(new THREE.SphereGeometry(0.22, 18, 14), M.ceramic);
      ball.position.set(Math.cos(a) * 1.01, Math.sin(a) * 1.01, 0);
      cageGroup.add(ball);
    }
    root.add(cageGroup);

    const dustShield = H.makeGhost(H.zCyl(1.46, 1.46, 0.05, 32));
    H.addExplode(dustShield, [0, 0, 0.34], [0, 0, 1.35]);
    root.add(dustShield);

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "تدوير المسار الداخلي", nick: "spin", color: HUES.blue, desc: "يدور المسار الداخلي مع العمود بينما يبقى المسار الخارجي مثبتاً في المبيت." },
        { name: "دوران القفص والكرات", nick: "orbit", color: HUES.ochre, desc: "تتدحرج الكرات العشر بسرعة قفص تساوي ~38% من سرعة العمود." },
        { name: "توزيع الحمل والخلوص C3", nick: "load", color: HUES.red, desc: "يسمح خلوص C3 بالتمدد الحراري دون انحشار الكرات في السرعات العالية." },
      ],
      view: { target: [0, 0, 0], dir: [1.9, 1.4, 4.1], radius: 2.2, box: [[-1.8, -1.8, -0.8], [1.8, 1.8, 1.0]] },
      callouts: [
        { n: 1, name: "المسار الخارجي", at: (v) => outerRace.localToWorld(v.set(0, 1.5, 0)) },
        { n: 2, name: "الكرات الفولاذية ×10", at: (v) => cageGroup.localToWorld(v.set(1.01, 0, 0.2)) },
        { n: 3, name: "القفص النحاسي", at: (v) => cageGroup.localToWorld(v.set(-0.7, -0.7, 0.1)) },
        { n: 4, name: "المسار الداخلي", at: (v) => innerRace.localToWorld(v.set(0, -0.62, 0.3)) },
      ],
      readouts: [
        { label: "الخلوص", value: () => "C3 Radial" },
        { label: "العمر L10h", value: () => "35,000 hr" },
      ],
      pose(theta) {
        const a = theta * D2R;
        innerRace.rotation.z = a;
        cageGroup.rotation.z = a * 0.38;
      },
    };
  }

  // =========================================================================
  // 10. GLOBE CONTROL / SAFETY VALVE (Actuator + Spring + Plug + Stream)
  // =========================================================================
  else if (kind === "valve") {
    addAxisLine([0, -1.3, 0], [0, 2.3, 0]);
    const bodyGhost = H.makeGhost(new THREE.BoxGeometry(1.55, 1.15, 1.15));
    bodyGhost.position.set(0, -0.45, 0);
    root.add(bodyGhost);

    const flLeft = H.makePart(xCyl(0.68, 0.22, 24), M.steel);
    H.addExplode(flLeft, [-0.95, -0.45, 0], [-0.75, 0, 0]);
    const flRight = H.makePart(xCyl(0.68, 0.22, 24), M.steel);
    H.addExplode(flRight, [0.95, -0.45, 0], [0.75, 0, 0]);
    root.add(flLeft, flRight);

    const seatRing = H.makePart(new THREE.TorusGeometry(0.32, 0.08, 14, 28).rotateX(Math.PI / 2), M.copper);
    seatRing.position.set(0, -0.55, 0);
    root.add(seatRing);

    const plugStem = new THREE.Group();
    plugStem.add(H.makePart(new THREE.ConeGeometry(0.32, 0.45, 24).rotateX(Math.PI), M.alloy));
    const stem = H.makePart(new THREE.CylinderGeometry(0.09, 0.09, 1.85, 16), M.steel);
    stem.position.y = 0.92;
    plugStem.add(stem);
    root.add(plugStem);

    const actuatorSpring = H.makePart(springGeometry(0.24, 6, 0.032), M.copper, { outline: false });
    actuatorSpring.position.set(0, 0.55, 0);
    root.add(actuatorSpring);

    const dome = H.makePart(new THREE.CylinderGeometry(0.86, 0.86, 0.36, 28), M.dark);
    H.addExplode(dome, [0, 1.72, 0], [0, 0.8, 0]);
    root.add(dome);

    const valveFlow = H.addStream(
      [new THREE.Vector3(-1.35, -0.45, 0), new THREE.Vector3(-0.35, -0.6, 0), new THREE.Vector3(0.35, -0.25, 0), new THREE.Vector3(1.35, -0.45, 0)],
      HUES.blue, { count: 24, size: 6, parent: root }
    );

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "غلق الصمام المحكم", nick: "shut", color: HUES.grey, desc: "يجلس القرص على مقعد الستيليت بضغط النابض ليمنع مرور المائع بالكامل." },
        { name: "الفتح التدريجي", nick: "lift", color: HUES.blue, desc: "يرفع المشغل الساق فيتقلص النابض ويسمح بتدفق تناسبي منضبط." },
        { name: "التدفق الكامل", nick: "open", color: HUES.red, desc: "يصل الصمام لأقصى شوط رفع لتمرير ذروة التدفق أو تنفيس الضغط الزائد." },
      ],
      view: { target: [0, 0.35, 0], dir: [2.2, 1.3, 4.6], radius: 2.55, box: [[-1.5, -1.2, -1.0], [1.5, 2.2, 1.0]] },
      callouts: [
        { n: 1, name: "المشغل الهوائي", at: (v) => dome.localToWorld(v.set(0.82, 0.1, 0)) },
        { n: 2, name: "نابض المعايرة", at: (v) => actuatorSpring.localToWorld(v.set(-0.26, 0.5, 0)) },
        { n: 3, name: "السدادة والمقعد", at: (v) => plugStem.localToWorld(v.set(0.28, -0.1, 0)) },
        { n: 4, name: "الفلانشات الجانبية", at: (v) => flLeft.localToWorld(v.set(0, 0.55, 0)) },
      ],
      readouts: [
        { label: "الفتح", value: ({ phi }) => `${Math.round((0.5 - 0.5 * Math.cos(phi * D2R)) * 100)}%` },
        { label: "المقعد", value: () => "Stellite 6" },
      ],
      pose(theta, dTheta) {
        const lift = (0.5 - 0.5 * Math.cos(theta * D2R)) * 0.52;
        plugStem.position.y = -0.34 + lift + explodeVal * 0.45;
        actuatorSpring.scale.y = Math.max(0.35, 0.92 - lift * 0.95);
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        valveFlow.mat.opacity = flowVisible ? clamp01(lift * 2.4) * 0.9 : 0;
        valveFlow.advance(fStep * (0.5 + lift * 2.5));
      },
    };
  }

  // =========================================================================
  // 11. SMART HART PRESSURE TRANSMITTER
  // =========================================================================
  else if (kind === "transmitter") {
    const housing = H.makePart(H.zCyl(0.76, 0.76, 0.92, 28), M.alloy);
    root.add(housing);
    const dialBezel = H.makePart(H.zCyl(0.68, 0.68, 0.14, 28), M.glass, { edges: false, outline: false });
    H.addExplode(dialBezel, [0, 0, 0.54], [0, 0, 0.85]);
    root.add(dialBezel);

    const dialFace = H.makePart(H.zCyl(0.62, 0.62, 0.04, 28), M.ceramic, { outline: false });
    dialFace.position.z = 0.46;
    root.add(dialFace);

    const needle = new THREE.Group();
    const ptr = H.makePart(new THREE.BoxGeometry(0.06, 0.45, 0.04).translate(0, 0.18, 0), toon(HUES.red), { outline: false });
    needle.add(ptr);
    needle.position.z = 0.51;
    root.add(needle);

    const neck = H.makePart(new THREE.CylinderGeometry(0.22, 0.22, 0.65, 20), M.steel);
    neck.position.set(0, -1.02, 0);
    root.add(neck);

    const cell = H.makePart(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 24), M.copper);
    H.addExplode(cell, [0, -1.52, 0], [0, -0.55, 0]);
    root.add(cell);

    const conduit = H.makePart(xCyl(0.18, 0.55, 16), M.dark);
    H.addExplode(conduit, [0.95, 0.1, 0], [0.55, 0, 0]);
    root.add(conduit);

    const hartPulse = flash(0.01);
    hartPulse.position.set(1.22, 0.1, 0);
    root.add(hartPulse);

    const pStream = H.addStream([new THREE.Vector3(-1.1, -1.52, 0), new THREE.Vector3(0, -1.52, 0), new THREE.Vector3(1.1, -1.52, 0)], HUES.blue, { count: 16, size: 5.5, parent: root });

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "استشعار الضغط بالديافرام", nick: "sense", color: HUES.blue, desc: "يستقبل ديافرام Hastelloy ضغط العملية وينقله عبر كبسولة سيليكون معوضة حرارياً." },
        { name: "التحويل الرقمي HART", nick: "signal", color: HUES.ochre, desc: "تحول الدائرة الإلكترونية الإزاحة الميكانيكية إلى إشارة 4-20mA دقيقة." },
        { name: "إنذار وتجاوز العتبة", nick: "alarm", color: HUES.red, desc: "يعرض المؤشر تجاوز ضغط التشغيل الآمن ويرسل نبضة تحذير لغرفة التحكم." },
      ],
      view: { target: [0, -0.45, 0], dir: [2.0, 1.1, 4.2], radius: 2.25, box: [[-1.3, -2.0, -0.8], [1.4, 1.0, 1.0]] },
      callouts: [
        { n: 1, name: "شاشة القياس والمؤشر", at: (v) => dialFace.localToWorld(v.set(0, 0.45, 0.1)) },
        { n: 2, name: "مدخل الإشارة Ex d", at: (v) => conduit.localToWorld(v.set(0.25, 0.15, 0)) },
        { n: 3, name: "كبسولة الديافرام", at: (v) => cell.localToWorld(v.set(-0.42, 0, 0)) },
      ],
      readouts: [
        { label: "الإشارة", value: ({ phi }) => `${(4 + 16 * (0.5 - 0.5 * Math.cos(phi * D2R))).toFixed(1)} mA` },
        { label: "الدقة", value: () => "±0.04%" },
      ],
      pose(theta, dTheta) {
        const t = 0.5 - 0.5 * Math.cos(theta * D2R);
        needle.rotation.z = (130 - t * 260) * D2R;
        hartPulse.scale.setScalar(0.01 + (t > 0.72 ? (t - 0.72) * 2.0 : 0));
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        pStream.mat.opacity = flowVisible ? 0.85 : 0;
        pStream.advance(fStep * 1.2);
      },
    };
  }

  // =========================================================================
  // 12. CIRCUIT BREAKER MCCB / PLC I/O MODULE
  // =========================================================================
  else if (kind === "module") {
    const casingGhost = H.makeGhost(new THREE.BoxGeometry(1.85, 2.25, 1.15));
    root.add(casingGhost);

    const chassis = H.makePart(new THREE.BoxGeometry(1.75, 2.15, 0.35), M.dark);
    H.addExplode(chassis, [0, 0, -0.35], [0, 0, -0.8]);
    root.add(chassis);

    // Copper busbars
    [-0.48, 0, 0.48].forEach((bx) => {
      const bar = H.makePart(new THREE.BoxGeometry(0.22, 2.55, 0.1), M.copper);
      H.addExplode(bar, [bx, 0, 0.05], [0, 0, 0.25]);
      root.add(bar);
    });

    const tripUnit = H.makePart(new THREE.BoxGeometry(1.38, 0.72, 0.35), M.steel);
    H.addExplode(tripUnit, [0, -0.48, 0.32], [0, 0, 0.9]);
    root.add(tripUnit);

    const handlePivot = new THREE.Group();
    handlePivot.position.set(0, 0.42, 0.36);
    handlePivot.add(H.makePart(new THREE.BoxGeometry(0.46, 0.24, 0.44).translate(0, 0, 0.2), toon(HUES.red)));
    root.add(handlePivot);

    const arcFlash = flash(0.01);
    arcFlash.position.set(0, 0.12, 0.4);
    root.add(arcFlash);

    const curFlow = H.addStream([new THREE.Vector3(0, 1.35, 0.12), new THREE.Vector3(0, 0, 0.12), new THREE.Vector3(0, -1.35, 0.12)], HUES.blue, { count: 18, size: 5.5, parent: root });

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "التوصيل الطبيعي (ON)", nick: "on", color: HUES.blue, desc: "تمر الطاقة عبر القضبان النحاسية الثلاثة نحو الحمل مع مراقبة وحدة الفصل." },
        { name: "تجاوز الحمل (Overload)", nick: "sense", color: HUES.ochre, desc: "ترصد وحدة LSI الارتفاع الحراري أو المغناطيسي للتيار تمهيداً للفصل." },
        { name: "الفصل الآلي (TRIP)", nick: "trip", color: HUES.red, desc: "تتحرر آلية الفصل السريع وتخمد القوس الكهربائي داخل الحجيرات العازلة." },
      ],
      view: { target: [0, 0, 0], dir: [2.2, 1.3, 4.4], radius: 2.35, box: [[-1.3, -1.6, -0.8], [1.3, 1.6, 1.1]] },
      callouts: [
        { n: 1, name: "مقبض التشغيل والفصل", at: (v) => handlePivot.localToWorld(v.set(0.24, 0, 0.3)) },
        { n: 2, name: "وحدة الفصل LSI", at: (v) => tripUnit.localToWorld(v.set(-0.5, 0, 0.2)) },
        { n: 3, name: "قضبان التوصيل النحاسية", at: (v) => v.set(0.48, 1.2, 0.12) },
      ],
      readouts: [
        { label: "الحالة", value: ({ phi }) => (phi < 180 ? { text: "CLOSED · ON", cls: "on" } : phi < 270 ? "OVERLOAD" : { text: "TRIPPED", cls: "hot" }) },
        { label: "القدرة", value: () => "630 A / 55 kA" },
      ],
      pose(theta, dTheta) {
        const phi = mod(theta, 360);
        const angle = phi < 180 ? -0.42 : phi < 240 ? -0.42 + ((phi - 180) / 60) * 0.84 : 0.42;
        handlePivot.rotation.x = angle;
        const burst = Math.exp(-Math.pow((phi - 210) / 14, 2));
        arcFlash.scale.setScalar(0.01 + burst * 0.85);
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        curFlow.mat.opacity = flowVisible && phi < 210 ? 0.88 : 0;
        curFlow.advance(fStep * 1.5);
      },
    };
  }

  // =========================================================================
  // 13. PLEATED FILTER CARTRIDGE & VESSEL
  // =========================================================================
  else if (kind === "filter") {
    addAxisLine([0, -1.7, 0], [0, 2.2, 0]);
    const vessel = H.makePart(new THREE.CylinderGeometry(1.05, 1.05, 2.35, 32, 1, true), M.glass, { edges: false, outline: false });
    root.add(vessel);
    root.add(H.makeGhost(new THREE.CylinderGeometry(1.07, 1.07, 2.35, 32, 1, true)));

    // Pleated star cartridge
    const pleatShape = new THREE.Shape();
    const pleats = 18;
    for (let k = 0; k <= pleats * 2; k++) {
      const a = (k / (pleats * 2)) * Math.PI * 2;
      const rr = k % 2 === 0 ? 0.72 : 0.46;
      k === 0 ? pleatShape.moveTo(rr * Math.cos(a), rr * Math.sin(a)) : pleatShape.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    const core = new THREE.Path(); core.absarc(0, 0, 0.28, 0, Math.PI * 2, true); pleatShape.holes.push(core);
    const cartridge = H.makePart(new THREE.ExtrudeGeometry(pleatShape, { depth: 1.85, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.92, 0), M.ceramic);
    H.addExplode(cartridge, [0, 0, 0], [0, 1.25, 0]);
    root.add(cartridge);

    const topCap = H.makePart(new THREE.CylinderGeometry(0.76, 0.76, 0.14, 28), M.steel);
    H.addExplode(topCap, [0, 1.0, 0], [0, 1.45, 0]);
    const oRing = H.makePart(new THREE.TorusGeometry(0.42, 0.07, 12, 28).rotateX(Math.PI / 2), M.rubber);
    H.addExplode(oRing, [0, -0.96, 0], [0, -0.55, 0]);
    root.add(topCap, oRing);

    const dirtyIn = H.addStream([new THREE.Vector3(-1.35, 0.4, 0), new THREE.Vector3(-0.85, 0.2, 0), new THREE.Vector3(-0.82, -0.45, 0)], HUES.ochre, { count: 18, size: 6, parent: root });
    const cleanOut = H.addStream([new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(0, -1.55, 0)], HUES.blue, { count: 18, size: 5.5, parent: root });

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "دخول المائع الخام", nick: "inlet", color: HUES.ochre, desc: "يتوزع المائع حول الطيات الخارجية لخرطوشة الألياف الزجاجية الدقيقة." },
        { name: "الترشيح العميق 5µm", nick: "trap", color: HUES.blue, desc: "تحجز الطيات الشوائب المعدنية بينما يعبر السائل النقي نحو القلب المثقب." },
        { name: "مراقبة فرق الضغط ΔP", nick: "delta", color: HUES.red, desc: "يمنع الحابك السفلي الالتفاف الجانبي وتستبدل الخرطوشة عند ΔP = 1.8 bar." },
      ],
      view: { target: [0, 0.1, 0], dir: [2.1, 1.4, 4.2], radius: 2.35, box: [[-1.4, -1.5, -1.2], [1.4, 2.2, 1.2]] },
      callouts: [
        { n: 1, name: "غطاء الخرطوشة الفولاذي", at: (v) => topCap.localToWorld(v.set(0.7, 0, 0)) },
        { n: 2, name: "طيات الترشيح الدقيقة", at: (v) => cartridge.localToWorld(v.set(-0.72, 0.2, 0)) },
        { n: 3, name: "حلقة منع الالتفاف", at: (v) => oRing.localToWorld(v.set(0.42, 0, 0)) },
      ],
      readouts: [
        { label: "النفاذية", value: () => "5 Micron" },
        { label: "نسبة Beta", value: () => "> 200" },
      ],
      pose(theta, dTheta) {
        cartridge.rotation.y = theta * D2R * 0.25;
        const fStep = Math.abs(dTheta) < 180 ? dTheta / 360 : 0;
        dirtyIn.mat.opacity = flowVisible ? 0.85 : 0;
        cleanOut.mat.opacity = flowVisible ? 0.85 : 0;
        dirtyIn.advance(fStep * 1.2);
        cleanOut.advance(fStep * 1.2);
      },
    };
  }

  // =========================================================================
  // 14. FLEXIBLE JAW COUPLING (Elastomer Spider + Two Hubs)
  // =========================================================================
  else if (kind === "coupling") {
    addAxisLine([-2.5, 0, 0], [2.5, 0, 0]);
    const hubA = new THREE.Group();
    hubA.add(H.makePart(xCyl(0.86, 0.55, 28), M.steel));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const jaw = H.makePart(new THREE.BoxGeometry(0.45, 0.34, 0.32), M.steel);
      jaw.position.set(0.46, Math.cos(a) * 0.58, Math.sin(a) * 0.58);
      jaw.rotation.x = a;
      hubA.add(jaw);
    }
    hubA.add(markLine(0.32, 0.54));
    H.addExplode(hubA, [-0.55, 0, 0], [-0.85, 0, 0]);
    root.add(hubA);

    const spider = new THREE.Group();
    spider.add(H.makePart(xCyl(0.42, 0.34, 20), M.copper));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leg = H.makePart(new THREE.BoxGeometry(0.34, 0.44, 0.16), M.copper);
      leg.position.set(0, Math.cos(a) * 0.58, Math.sin(a) * 0.58);
      leg.rotation.x = a;
      spider.add(leg);
    }
    root.add(spider);

    const hubB = new THREE.Group();
    hubB.add(H.makePart(xCyl(0.86, 0.55, 28), M.alloy));
    for (let i = 0; i < 3; i++) {
      const a = ((i + 0.5) / 3) * Math.PI * 2;
      const jaw = H.makePart(new THREE.BoxGeometry(0.45, 0.34, 0.32), M.alloy);
      jaw.position.set(-0.46, Math.cos(a) * 0.58, Math.sin(a) * 0.58);
      jaw.rotation.x = a;
      hubB.add(jaw);
    }
    H.addExplode(hubB, [0.55, 0, 0], [0.85, 0, 0]);
    root.add(hubB);

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "نقل العزم من المحور القائد", nick: "drive", color: HUES.blue, desc: "تنقل فكوك المحور القائد عزم الدوران إلى نجمة البولي يوريثان المرنة." },
        { name: "امتصاص الصدمة والاهتزاز", nick: "damp", color: HUES.ochre, desc: "يمتص العنصر المرن انحراف المحاذاة البسيط والاهتزازات التوافقية." },
        { name: "تدوير المعدة المدفوعة", nick: "driven", color: HUES.red, desc: "يصل العزم بسلاسة إلى محور المضخة دون احتكاك معدني مباشر." },
      ],
      view: { target: [0, 0, 0], dir: [2.2, 1.4, 4.1], radius: 2.1, box: [[-1.8, -1.2, -1.2], [1.8, 1.2, 1.2]] },
      callouts: [
        { n: 1, name: "محور المحرك القائد", at: (v) => hubA.localToWorld(v.set(-0.2, 0.85, 0)) },
        { n: 2, name: "النجمة المرنة 98 Shore A", at: (v) => spider.localToWorld(v.set(0, -0.82, 0)) },
        { n: 3, name: "محور المضخة المدفوع", at: (v) => hubB.localToWorld(v.set(0.2, 0.85, 0)) },
      ],
      readouts: [
        { label: "الصلابة", value: () => "98 Shore A" },
        { label: "المحاذاة", value: () => "< 0.05 mm" },
      ],
      pose(theta) {
        const a = theta * D2R;
        hubA.rotation.x = a;
        spider.rotation.x = a - 0.03 * Math.sin(a * 2);
        hubB.rotation.x = a - 0.05 * Math.sin(a * 2);
      },
    };
  }

  // =========================================================================
  // 15. ISO 4762 SOCKET HEAD CAP SCREW + NUT + WASHER
  // =========================================================================
  else if (kind === "fastener") {
    addAxisLine([0, -1.8, 0], [0, 1.8, 0]);
    const bolt = new THREE.Group();
    bolt.add(H.makePart(new THREE.CylinderGeometry(0.56, 0.56, 0.46, 28), M.dark));
    const hexRecess = H.makePart(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 6), M.rubber);
    hexRecess.position.y = 0.22;
    bolt.add(hexRecess);
    const shank = H.makePart(new THREE.CylinderGeometry(0.28, 0.28, 1.75, 24), M.steel);
    shank.position.y = -1.08;
    bolt.add(shank);
    for (let y = -1.82; y <= -0.52; y += 0.13) {
      bolt.add(inkRing(0.295, y, kit.lineMat, 28));
    }
    bolt.add(markLine(0.28, 0.29));
    root.add(bolt);

    const washer = H.makePart(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 28), M.copper);
    H.addExplode(washer, [0, -0.35, 0], [0, 0.2, 0]);
    root.add(washer);

    const nut = H.makePart(new THREE.CylinderGeometry(0.54, 0.54, 0.36, 6), M.alloy);
    root.add(nut);

    modelSpec = {
      cycle: 360,
      phases: [
        { name: "التعشيق والشد", nick: "thread", color: HUES.blue, desc: "تنزلق الصامولة على خطوة السن اللولبي M8×1.25 بانتظام محوري." },
        { name: "توزيع الحمل على الحلقة", nick: "seat", color: HUES.ochre, desc: "تمنع حلقة التوزيع المتصلدة تشوه سطح الفلانشة أثناء تطبيق العزم." },
        { name: "إجهاد الشد المقنن 12.9", nick: "torque", color: HUES.red, desc: "يصل البرغي لعزم الشد التصميمي ليحفظ إحكام التجميع ضد الاهتزاز." },
      ],
      view: { target: [0, -0.6, 0], dir: [2.0, 1.2, 3.9], radius: 2.0, box: [[-1.0, -2.2, -1.0], [1.0, 0.8, 1.0]] },
      callouts: [
        { n: 1, name: "الرأس السداسي ISO 4762", at: (v) => bolt.localToWorld(v.set(0.56, 0.1, 0)) },
        { n: 2, name: "حلقة التوزيع", at: (v) => washer.localToWorld(v.set(-0.58, 0, 0)) },
        { n: 3, name: "العمود الملولب M8", at: (v) => bolt.localToWorld(v.set(0.29, -0.9, 0)) },
        { n: 4, name: "الصامولة السداسية", at: (v) => nut.localToWorld(v.set(-0.5, 0, 0)) },
      ],
      readouts: [
        { label: "الفئة", value: () => "Class 12.9" },
        { label: "الخطوة", value: () => "M8 × 1.25" },
      ],
      pose(theta) {
        const a = theta * D2R;
        const travel = 0.5 - 0.5 * Math.cos(a);
        nut.rotation.y = a * 2;
        nut.position.y = -1.6 + travel * 0.95 - explodeVal * 0.55;
      },
    };
  }

  H.snapshotMaterials(root);

  return {
    root,
    kind,
    item,
    ...modelSpec,
    setExplode(val) {
      explodeVal = clamp01(val);
      H.applyExplode(explodeVal);
      axisGroup.visible = explodeVal > 0.03;
    },
    setLayer(key, on) {
      if (key === "flow") flowVisible = on;
      H.setLayer(key, on);
    },
    setWireframe(on) {
      H.setWireframe(on);
    },
  };
}
