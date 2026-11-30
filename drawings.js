// SAIFIDRIDI STOCK DZ - Technical Drawing & Engineering Schematics Engine
// High-resolution SVG illustrations, interactive callout hotspots, and technical specifications

(function (window) {
  "use strict";

  // Common SVG gradients and definitions
  const SVG_DEFS = `
    <defs>
      <linearGradient id="metalBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="50%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="metalSteel" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#cbd5e1"/>
        <stop offset="35%" stop-color="#f8fafc"/>
        <stop offset="70%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
      <linearGradient id="metalDark" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="bronzeGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fbbf24"/>
        <stop offset="40%" stop-color="#f59e0b"/>
        <stop offset="80%" stop-color="#b45309"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <linearGradient id="copperRed" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f97316"/>
        <stop offset="50%" stop-color="#fdba74"/>
        <stop offset="100%" stop-color="#c2410c"/>
      </linearGradient>
      <linearGradient id="blueTech" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
      <linearGradient id="emeraldTech" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#34d399"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
      <linearGradient id="redWarning" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f87171"/>
        <stop offset="100%" stop-color="#dc2626"/>
      </linearGradient>
      <linearGradient id="carbonFace" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#374151"/>
        <stop offset="100%" stop-color="#111827"/>
      </linearGradient>
      <pattern id="bgGrid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#94a3b8" stroke-width="0.6" opacity="0.35"/>
      </pattern>
      <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
      <filter id="dropShadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.35"/>
      </filter>
    </defs>
  `;

  // Categories list with Arabic titles, icons and keys
  const PART_CATEGORIES = [
    { key: "all", label: "جميع القطع", icon: "📦" },
    { key: "pumps", label: "المضخات والهيدروليك", icon: "💧" },
    { key: "seals", label: "الأختام والحوابك", icon: "🛡️" },
    { key: "bearings", label: "المحامل ورولمان بلي", icon: "🔄" },
    { key: "valves", label: "الصمامات وأطقم التحكم", icon: "⚙️" },
    { key: "compressors", label: "الضواغط والتوربينات", icon: "💨" },
    { key: "electrical", label: "الطاقة والكهرباء", icon: "⚡" },
    { key: "instrumentation", label: "القياس والتحكم الآلي", icon: "📊" },
    { key: "safety", label: "السلامة ومكافحة الحرائق", icon: "🦺" },
    { key: "filters", label: "الفلاتر والترشيح", icon: "🧪" },
    { key: "hardware", label: "المثبتات والزيوت والمواد العامة", icon: "🔩" },
    { key: "utilities", label: "المعدات المساعدة والورشة", icon: "🛠️" },
    { key: "it_services", label: "الخدمات وتقنية المعلومات", icon: "💻" }
  ];

  // Helper to detect category key from part
  function detectCategoryKey(item) {
    if (!item) return "hardware";
    const code = (item.code || "").toUpperCase();
    const s = (item.system || "").toLowerCase();
    const text = `${item.name || ""} ${item.arabicName || ""}`.toLowerCase();

    if (code.startsWith("MTR") || text.includes("motor") || text.includes("openmotor") || text.includes("محرك")) return "electrical";
    if (code.startsWith("CNV") || text.includes("conveyor") || text.includes("ناقل")) return "utilities";
    if (code.startsWith("IGP") || text.includes("internal gear")) return "pumps";
    if (code.startsWith("PMP-SEAL") || code.startsWith("PMP-PACK") || code.startsWith("PMP-GSK") || code.startsWith("CMP-ORG") || code.startsWith("GEN-SEA") || text.includes("seal") || text.includes("ختم") || text.includes("حشوات") || text.includes("حوابك") || text.includes("gasket") || text.includes("packing")) return "seals";
    if (code.startsWith("PMP-BRG") || code.startsWith("CMP-BRG") || text.includes("bearing") || text.includes("محمل") || text.includes("رولمان")) return "bearings";
    if (code.startsWith("PMP") || text.includes("pump") || text.includes("مضخة") || text.includes("impeller") || text.includes("دفاع")) return "pumps";
    if (code.startsWith("CMP-VLV") || code.startsWith("INS-CV") || code.startsWith("SFT-SCV") || code.startsWith("VAL") || text.includes("valve") || text.includes("صمام")) return "valves";
    if (code.startsWith("CMP") || text.includes("compressor") || text.includes("ضاغط") || text.includes("turbine") || text.includes("توربين")) return "compressors";
    if (code.startsWith("ELC") || text.includes("breaker") || text.includes("قاطع") || text.includes("contactor") || text.includes("relay") || text.includes("fuse") || text.includes("محول") || text.includes("ups")) return "electrical";
    if (code.startsWith("INS") || text.includes("transmitter") || text.includes("حساس") || text.includes("sensor") || text.includes("plc") || text.includes("gauge") || text.includes("مقياس")) return "instrumentation";
    if (code.startsWith("SFT") || text.includes("gas detector") || text.includes("flame") || text.includes("sprinkler") || text.includes("إطفاء") || text.includes("سلامة")) return "safety";
    if (code.startsWith("PMP-FLT") || code.startsWith("CMP-FLT") || code.startsWith("UTL-AIR") || text.includes("filter") || text.includes("فلتر") || text.includes("strainer")) return "filters";
    if (code.startsWith("FST") || code.startsWith("GEN-FST") || code.startsWith("GEN-LUB") || code.startsWith("GEN-HOS") || text.includes("bolt") || text.includes("screw") || text.includes("برغي") || text.includes("شحم") || text.includes("زيت") || text.includes("خرطوم")) return "hardware";
    if (code.startsWith("UTL") || text.includes("لحام") || text.includes("رافعة") || text.includes("تهوية") || text.includes("ورشة")) return "utilities";
    if (code.startsWith("IT") || code.startsWith("OFF") || code.startsWith("CLN") || code.startsWith("SEC") || code.startsWith("MED") || code.startsWith("KCH")) return "it_services";
    return "pumps";
  }

  // Generate SVG with embedded Hotspots
  function renderSvgWithHotspots(svgInner, width = 640, height = 360, hotspots = []) {
    const hotspotsSvg = hotspots.map((spot, index) => `
      <g class="svg-hotspot-group" data-spot-id="${spot.id || index + 1}" transform="translate(${spot.x}, ${spot.y})">
        <circle class="hotspot-pulse" r="14" fill="#38bdf8" opacity="0.35"/>
        <circle class="hotspot-pin" r="9" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>
        <text class="hotspot-number" y="3.5" text-anchor="middle" font-size="10" font-weight="bold" fill="#ffffff">${index + 1}</text>
      </g>
    `).join("");

    return `
      <svg class="part-illustration tech-drawing-svg" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-label="رسم فني توضيحي">
        ${SVG_DEFS}
        <!-- Background Grid -->
        <rect width="${width}" height="${height}" fill="url(#bgGrid)" opacity="0.3"/>
        <g class="drawing-geometry" filter="url(#dropShadow)">
          ${svgInner}
        </g>
        <!-- Interactive Hotspots Overlay -->
        <g class="drawing-hotspots-layer">
          ${hotspotsSvg}
        </g>
      </svg>
    `;
  }

  // --- Specialized SVG Generators with Cutaways & Engineering Details ---

  // 1. Centrifugal Pump / Hydraulic Pump
  function drawPumpSvg(hotspots) {
    const inner = `
      <!-- Baseplate & Mounts -->
      <rect x="80" y="270" width="480" height="24" rx="4" fill="url(#metalDark)" stroke="#475569" stroke-width="2"/>
      <rect x="120" y="294" width="40" height="12" rx="2" fill="#334155"/>
      <rect x="480" y="294" width="40" height="12" rx="2" fill="#334155"/>

      <!-- Volute Casing Outer & Flanges -->
      <path d="M 160 190 C 160 110, 240 70, 310 70 C 370 70, 410 110, 410 170 C 410 230, 360 260, 290 260 C 210 260, 160 240, 160 190 Z" fill="url(#blueTech)" stroke="#0369a1" stroke-width="3"/>
      
      <!-- Suction Flange (Left Horizontal) -->
      <rect x="90" y="155" width="70" height="70" rx="4" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <ellipse cx="90" cy="190" rx="10" ry="35" fill="url(#metalDark)" stroke="#334155" stroke-width="2"/>
      <!-- Discharge Flange (Top Vertical) -->
      <rect x="275" y="25" width="70" height="50" rx="4" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <ellipse cx="310" cy="25" rx="35" ry="10" fill="url(#metalDark)" stroke="#334155" stroke-width="2"/>

      <!-- Casing Cutaway Cavity -->
      <circle cx="285" cy="180" r="72" fill="#1e293b" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 3"/>

      <!-- Impeller inside Casing -->
      <circle cx="285" cy="180" r="58" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="2"/>
      <circle cx="285" cy="180" r="20" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <!-- Curved Impeller Vanes -->
      <path d="M 285 160 Q 320 165 335 150" stroke="#78350f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M 305 180 Q 310 215 325 230" stroke="#78350f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M 285 200 Q 250 195 235 210" stroke="#78350f" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M 265 180 Q 260 145 245 130" stroke="#78350f" stroke-width="4" fill="none" stroke-linecap="round"/>

      <!-- Shaft & Bearing Housing / Frame -->
      <rect x="350" y="166" width="160" height="28" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <rect x="390" y="130" width="120" height="100" rx="6" fill="url(#metalBody)" stroke="#64748b" stroke-width="2"/>
      <!-- Oil Sight Glass -->
      <circle cx="450" cy="180" r="12" fill="#38bdf8" stroke="#f8fafc" stroke-width="2" opacity="0.8"/>
      <line x1="438" y1="180" x2="462" y2="180" stroke="#ef4444" stroke-width="2"/>

      <!-- Mechanical Seal Chamber Box -->
      <rect x="345" y="150" width="46" height="60" rx="2" fill="url(#metalDark)" stroke="#f59e0b" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 2. Mechanical Seal Cartridge
  function drawMechanicalSealSvg(hotspots) {
    const inner = `
      <!-- Center Shaft Sleeve -->
      <rect x="60" y="145" width="520" height="50" rx="3" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <line x1="60" y1="170" x2="580" y2="170" stroke="#475569" stroke-width="1.5" stroke-dasharray="6 4"/>

      <!-- Gland Plate (Outer Housing) -->
      <path d="M 330 70 L 410 70 L 410 135 L 360 135 L 360 205 L 410 205 L 410 270 L 330 270 Z" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="2"/>
      <!-- Flush Ports -->
      <rect x="350" y="50" width="22" height="22" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="1.5"/>

      <!-- Stationary Seal Ring (Silicon Carbide - Fixed in Gland) -->
      <rect x="295" y="105" width="30" height="40" fill="url(#carbonFace)" stroke="#0284c7" stroke-width="2"/>
      <rect x="295" y="195" width="30" height="40" fill="url(#carbonFace)" stroke="#0284c7" stroke-width="2"/>

      <!-- Primary Sealing Interface Gap (Sub-micron gap) -->
      <line x1="293" y1="95" x2="293" y2="245" stroke="#38bdf8" stroke-width="2" stroke-dasharray="2 2"/>

      <!-- Rotary Seal Ring (Tungsten Carbide / Silicon Carbide) -->
      <rect x="260" y="105" width="30" height="40" fill="url(#metalDark)" stroke="#f59e0b" stroke-width="2"/>
      <rect x="260" y="195" width="30" height="40" fill="url(#metalDark)" stroke="#f59e0b" stroke-width="2"/>

      <!-- Compression Springs (Multi-Spring Cage) -->
      <g stroke="#cbd5e1" stroke-width="3" fill="none">
        <path d="M 190 115 Q 200 105 210 115 Q 220 125 230 115 Q 240 105 250 115"/>
        <path d="M 190 225 Q 200 215 210 225 Q 220 235 230 225 Q 240 215 250 225"/>
      </g>
      <rect x="170" y="105" width="22" height="40" fill="url(#metalSteel)" stroke="#475569" stroke-width="1.5"/>
      <rect x="170" y="195" width="22" height="40" fill="url(#metalSteel)" stroke="#475569" stroke-width="1.5"/>

      <!-- Drive Collar & Set Screws -->
      <rect x="120" y="125" width="50" height="90" rx="3" fill="url(#metalDark)" stroke="#64748b" stroke-width="2"/>
      <circle cx="145" cy="140" r="5" fill="#f87171" stroke="#b91c1c" stroke-width="1.5"/>
      <circle cx="145" cy="200" r="5" fill="#f87171" stroke="#b91c1c" stroke-width="1.5"/>

      <!-- Secondary FKM/Viton O-Rings -->
      <circle cx="280" cy="150" r="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
      <circle cx="280" cy="190" r="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
      <circle cx="315" cy="140" r="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
      <circle cx="315" cy="200" r="6" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 3. Pump & Motor Bearing (Deep Groove Ball Bearing Cutaway)
  function drawBearingSvg(hotspots) {
    const inner = `
      <!-- Outer Ring Section -->
      <circle cx="320" cy="170" r="140" fill="none" stroke="url(#metalSteel)" stroke-width="26"/>
      <!-- Inner Ring Section -->
      <circle cx="320" cy="170" r="76" fill="none" stroke="url(#metalSteel)" stroke-width="22"/>
      <!-- Center Shaft Bore -->
      <circle cx="320" cy="170" r="65" fill="#0f172a" stroke="#475569" stroke-width="2"/>
      
      <!-- Bearing Cage (Brass/Steel Retainer Ring) -->
      <circle cx="320" cy="170" r="108" fill="none" stroke="url(#bronzeGold)" stroke-width="6" stroke-dasharray="16 10" opacity="0.85"/>

      <!-- Polished Chrome Rolling Balls (8 positions) -->
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
        const rad = (deg * Math.PI) / 180;
        const bx = 320 + 108 * Math.cos(rad);
        const by = 170 + 108 * Math.sin(rad);
        return `
          <g transform="translate(${bx}, ${by})">
            <circle r="19" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>
            <circle cx="-5" cy="-5" r="7" fill="#ffffff" opacity="0.6"/>
          </g>
        `;
      }).join("")}

      <!-- Radial Cutaway Indicator Hatching (Top Right Quarter) -->
      <path d="M 320 30 A 140 140 0 0 1 460 170 L 396 170 A 76 76 0 0 0 320 94 Z" fill="rgba(56, 189, 248, 0.12)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 2"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 4. Centrifugal Closed Impeller
  function drawImpellerSvg(hotspots) {
    const inner = `
      <!-- Back Shroud Plate -->
      <circle cx="320" cy="170" r="130" fill="url(#metalBody)" stroke="#64748b" stroke-width="2"/>
      <!-- Front Shroud Ring with Inlet Eye -->
      <circle cx="320" cy="170" r="75" fill="none" stroke="url(#bronzeGold)" stroke-width="18"/>
      <!-- Suction Eye Bore -->
      <circle cx="320" cy="170" r="50" fill="#0f172a" stroke="#cbd5e1" stroke-width="3"/>

      <!-- Central Hub with Shaft Keyway -->
      <circle cx="320" cy="170" r="28" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <circle cx="320" cy="170" r="16" fill="#0f172a"/>
      <!-- Keyway Slot -->
      <rect x="316" y="148" width="8" height="12" fill="#0f172a" stroke="#cbd5e1" stroke-width="1"/>

      <!-- Curved Hydrodynamic Vanes (6 vanes) -->
      ${[0, 60, 120, 180, 240, 300].map(deg => `
        <g transform="rotate(${deg} 320 170)">
          <path d="M 320 115 C 345 105, 385 100, 420 80" stroke="url(#bronzeGold)" stroke-width="8" stroke-linecap="round" fill="none"/>
          <path d="M 320 115 C 345 105, 385 100, 420 80" stroke="#78350f" stroke-width="2" fill="none"/>
        </g>
      `).join("")}

      <!-- Dynamic Balancing Holes (Pressure Equalization) -->
      <circle cx="280" cy="150" r="6" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <circle cx="360" cy="150" r="6" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <circle cx="320" cy="215" r="6" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>

      <!-- Wear Ring Outer Seating Diameter -->
      <circle cx="320" cy="170" r="92" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 3"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 5. Industrial Control Valve & Trim
  function drawControlValveSvg(hotspots) {
    const inner = `
      <!-- Pneumatic Diaphragm Actuator (Top) -->
      <ellipse cx="320" cy="65" rx="85" ry="32" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="2"/>
      <line x1="235" y1="65" x2="405" y2="65" stroke="#475569" stroke-width="2"/>
      <rect x="312" y="97" width="16" height="45" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>
      <!-- Travel Indicator Scale -->
      <rect x="332" y="105" width="24" height="30" fill="#f8fafc" stroke="#475569" stroke-width="1"/>
      <line x1="334" y1="120" x2="354" y2="120" stroke="#dc2626" stroke-width="2"/>

      <!-- Valve Bonnet & Stuffing Box Packing -->
      <path d="M 285 140 L 355 140 L 345 195 L 295 195 Z" fill="url(#metalDark)" stroke="#64748b" stroke-width="2"/>

      <!-- Valve Body (Globe Pattern Cross-Section) -->
      <path d="M 170 200 L 250 200 L 270 220 L 270 290 L 250 310 L 170 310 Z" fill="url(#blueTech)" stroke="#0369a1" stroke-width="2"/>
      <path d="M 470 200 L 390 200 L 370 220 L 370 290 L 390 310 L 470 310 Z" fill="url(#blueTech)" stroke="#0369a1" stroke-width="2"/>
      <ellipse cx="170" cy="255" rx="14" ry="55" fill="url(#metalDark)" stroke="#475569" stroke-width="2"/>
      <ellipse cx="470" cy="255" rx="14" ry="55" fill="url(#metalDark)" stroke="#475569" stroke-width="2"/>

      <!-- Valve Seat Ring (Orifice) -->
      <rect x="290" y="270" width="60" height="12" rx="2" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="1.5"/>

      <!-- Contoured Valve Plug & Stem -->
      <line x1="320" y1="120" x2="320" y2="245" stroke="url(#metalSteel)" stroke-width="8"/>
      <!-- Parabolic Plug -->
      <path d="M 302 245 L 338 245 L 330 268 L 310 268 Z" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>

      <!-- Flow Arrow Path -->
      <path d="M 185 255 Q 260 255 290 265 Q 320 280 350 265 Q 380 255 450 255" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 3"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 6. Reciprocating Compressor & Piston Rings
  function drawCompressorSvg(hotspots) {
    const inner = `
      <!-- Cylinder Casing Cross-Section -->
      <rect x="140" y="100" width="360" height="150" rx="8" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="3"/>
      <!-- Cylinder Liner (Bore) -->
      <rect x="180" y="115" width="280" height="120" fill="#0f172a" stroke="#64748b" stroke-width="2"/>

      <!-- Reciprocating Piston Body -->
      <rect x="260" y="118" width="120" height="114" rx="4" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>

      <!-- Piston Compression Rings (Grooves & Rings) -->
      <rect x="280" y="115" width="8" height="120" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1"/>
      <rect x="295" y="115" width="8" height="120" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1"/>
      <!-- PTFE Guide / Rider Rings -->
      <rect x="340" y="115" width="14" height="120" fill="#f8fafc" stroke="#475569" stroke-width="1"/>

      <!-- Piston Rod -->
      <rect x="375" y="165" width="180" height="20" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>

      <!-- Suction Valve (Top Cylinder Head) -->
      <rect x="195" y="65" width="45" height="35" rx="3" fill="url(#blueTech)" stroke="#0284c7" stroke-width="2"/>
      <line x1="217" y1="80" x2="217" y2="105" stroke="#ffffff" stroke-width="2"/>
      <!-- Discharge Valve (Bottom Cylinder Head) -->
      <rect x="195" y="250" width="45" height="35" rx="3" fill="url(#redWarning)" stroke="#b91c1c" stroke-width="2"/>
      <line x1="217" y1="245" x2="217" y2="270" stroke="#ffffff" stroke-width="2"/>

      <!-- Cylinder Head Gasket & Fastener Studs -->
      <line x1="180" y1="100" x2="180" y2="250" stroke="#f59e0b" stroke-width="4"/>
      <circle cx="155" cy="120" r="6" fill="url(#metalSteel)" stroke="#0f172a" stroke-width="1.5"/>
      <circle cx="155" cy="230" r="6" fill="url(#metalSteel)" stroke="#0f172a" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 7. Electrical Circuit Breaker (LV/MV MCCB)
  function drawBreakerSvg(hotspots) {
    const inner = `
      <!-- Heavy Insulated Moulded Enclosure -->
      <rect x="180" y="45" width="280" height="260" rx="12" fill="url(#metalDark)" stroke="#475569" stroke-width="3"/>
      
      <!-- Upper Terminal Busbars (3 Phases L1, L2, L3) -->
      <rect x="210" y="20" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <rect x="305" y="20" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <rect x="400" y="20" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>

      <!-- Operating Toggle Handle (ON / OFF / TRIP) -->
      <rect x="290" y="95" width="60" height="50" rx="6" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="305" y="80" width="30" height="40" rx="4" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
      <text x="320" y="105" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">I / ON</text>

      <!-- Electronic Trip Unit Panel (MicroLogic / Thermal-Mag) -->
      <rect x="210" y="165" width="220" height="85" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
      <circle cx="240" cy="195" r="12" fill="#334155" stroke="#f8fafc" stroke-width="1.5"/>
      <line x1="240" y1="195" x2="248" y2="190" stroke="#f59e0b" stroke-width="2"/>
      <text x="240" y="220" font-size="9" fill="#94a3b8" text-anchor="middle">Ir (A)</text>

      <circle cx="285" cy="195" r="12" fill="#334155" stroke="#f8fafc" stroke-width="1.5"/>
      <text x="285" y="220" font-size="9" fill="#94a3b8" text-anchor="middle">Isd</text>

      <!-- Test Push Button & LED Indicators -->
      <rect x="370" y="185" width="45" height="20" rx="3" fill="#dc2626" stroke="#ef4444" stroke-width="1"/>
      <text x="392" y="199" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">TEST</text>
      <circle cx="340" cy="195" r="5" fill="#22c55e" stroke="#16a34a" stroke-width="1.5"/>

      <!-- Lower Load Terminal Busbars -->
      <rect x="210" y="295" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <rect x="305" y="295" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <rect x="400" y="295" width="30" height="35" rx="2" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 8. Smart Pressure Transmitter with LCD Display
  function drawPressureTransmitterSvg(hotspots) {
    const inner = `
      <!-- Dual Compartment Explosion-Proof Housing (Top) -->
      <circle cx="320" cy="115" r="75" fill="url(#blueTech)" stroke="#0369a1" stroke-width="3"/>
      
      <!-- Glass Bezel & Digital Backlit LCD Display -->
      <circle cx="320" cy="115" r="54" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
      <rect x="285" y="90" width="70" height="38" rx="3" fill="#0369a1" opacity="0.25"/>
      <text x="320" y="112" font-family="monospace" font-size="18" font-weight="bold" fill="#38bdf8" text-anchor="middle">42.80</text>
      <text x="320" y="124" font-size="9" fill="#94a3b8" text-anchor="middle">BAR · HART</text>

      <!-- Local Optical Navigation Buttons (Zero / Span) -->
      <circle cx="305" cy="145" r="6" fill="#334155" stroke="#cbd5e1" stroke-width="1"/>
      <circle cx="335" cy="145" r="6" fill="#334155" stroke="#cbd5e1" stroke-width="1"/>

      <!-- Electrical Conduit Connection Entry (Right) -->
      <rect x="385" y="100" width="45" height="30" rx="3" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <circle cx="430" cy="115" r="10" fill="#0f172a"/>

      <!-- Neck Extension & Heat Dissipator -->
      <rect x="310" y="190" width="20" height="45" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>
      <line x1="300" y1="205" x2="340" y2="205" stroke="#475569" stroke-width="2"/>
      <line x1="300" y1="220" x2="340" y2="220" stroke="#475569" stroke-width="2"/>

      <!-- Coplanar / Flanged Sensor Cell Base -->
      <rect x="270" y="235" width="100" height="50" rx="6" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      
      <!-- Process Isolating Diaphragms & Vent/Drain Valves -->
      <circle cx="285" cy="285" r="10" fill="url(#metalDark)" stroke="#f59e0b" stroke-width="1.5"/>
      <circle cx="355" cy="285" r="10" fill="url(#metalDark)" stroke="#f59e0b" stroke-width="1.5"/>
      <line x1="285" y1="295" x2="285" y2="315" stroke="#64748b" stroke-width="3"/>
      <line x1="355" y1="295" x2="355" y2="315" stroke="#64748b" stroke-width="3"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 9. Spiral Wound Gasket
  function drawGasketSvg(hotspots) {
    const inner = `
      <!-- Solid Carbon Steel Outer Centering Ring -->
      <circle cx="320" cy="170" r="130" fill="none" stroke="url(#metalSteel)" stroke-width="20"/>
      <!-- Guide Ring Grooves & Markings -->
      <circle cx="320" cy="170" r="140" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="8 6"/>

      <!-- Sealing Element (V-Shaped Spiral Metal Strip + Flexible Graphite Filler) -->
      <circle cx="320" cy="170" r="105" fill="none" stroke="#f59e0b" stroke-width="26"/>
      <!-- Strip Pattern Lines -->
      <circle cx="320" cy="170" r="112" fill="none" stroke="#78350f" stroke-width="1" stroke-dasharray="3 2"/>
      <circle cx="320" cy="170" r="98" fill="none" stroke="#78350f" stroke-width="1" stroke-dasharray="3 2"/>

      <!-- Solid Stainless Steel 316L Inner Ring -->
      <circle cx="320" cy="170" r="82" fill="none" stroke="url(#metalSteel)" stroke-width="16"/>

      <!-- Pipe Internal Flange Bore -->
      <circle cx="320" cy="170" r="74" fill="#0f172a" stroke="#334155" stroke-width="2"/>

      <!-- ASME B16.20 Specification Color Code Stamp -->
      <path d="M 300 32 A 130 130 0 0 1 340 32" stroke="#22c55e" stroke-width="12" fill="none"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 10. Flexible Shaft Coupling (Spider / Jaw Type)
  function drawCouplingSvg(hotspots) {
    const inner = `
      <!-- Left Hub (Pump/Drive Shaft Side) -->
      <rect x="130" y="115" width="120" height="110" rx="6" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <circle cx="130" cy="170" r="32" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
      <!-- Interlocking Cast Metal Jaws -->
      <rect x="235" y="125" width="35" height="35" rx="3" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="235" y="180" width="35" height="35" rx="3" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="1.5"/>

      <!-- Elastomeric Polyurethane Spider Insert (Vibration Absorber) -->
      <rect x="270" y="105" width="35" height="130" rx="8" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="2"/>
      <circle cx="287" cy="170" r="14" fill="#0f172a"/>

      <!-- Right Hub (Motor/Driven Shaft Side) -->
      <rect x="305" y="115" width="120" height="110" rx="6" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <circle cx="425" cy="170" r="32" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
      <!-- Interlocking Jaws Right -->
      <rect x="305" y="152" width="35" height="36" rx="3" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="1.5"/>

      <!-- Clamping Bolts & Setscrews -->
      <circle cx="170" cy="135" r="7" fill="url(#metalDark)" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="380" cy="135" r="7" fill="url(#metalDark)" stroke="#cbd5e1" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 11. Gas Turbine Blade (Fir-Tree Root & Airfoil)
  function drawTurbineBladeSvg(hotspots) {
    const inner = `
      <!-- Fir-Tree Multi-Serrated Root (Disc Attachment) -->
      <path d="M 285 240 L 275 255 L 290 260 L 270 275 L 295 282 L 270 300 L 370 300 L 345 282 L 370 275 L 350 260 L 365 255 L 355 240 Z" fill="url(#metalDark)" stroke="#94a3b8" stroke-width="2"/>
      
      <!-- Platform with Damper Pockets -->
      <rect x="250" y="225" width="140" height="18" rx="2" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>

      <!-- Aerodynamic Airfoil Blade (Superalloy Inconel/Nimonic) -->
      <path d="M 280 225 C 275 160, 290 90, 310 40 C 330 38, 350 45, 360 65 C 345 120, 335 180, 350 225 Z" fill="url(#blueTech)" stroke="#0284c7" stroke-width="2.5"/>

      <!-- Internal Serpentine Cooling Air Passages (Laser Drilled Holes) -->
      ${[60, 85, 115, 145, 175, 205].map(y => `
        <circle cx="318" cy="${y}" r="2.5" fill="#f8fafc" stroke="#38bdf8" stroke-width="1"/>
      `).join("")}

      <!-- Leading Edge & Trailing Edge Film Cooling Holes -->
      <line x1="295" y1="45" x2="280" y2="225" stroke="#38bdf8" stroke-width="1" stroke-dasharray="2 3"/>
      <line x1="345" y1="75" x2="345" y2="225" stroke="#38bdf8" stroke-width="1" stroke-dasharray="2 3"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 12. Safety Relief Valve (Spring Loaded)
  function drawSafetyValveSvg(hotspots) {
    const inner = `
      <!-- Valve Body (Angle Pattern) -->
      <path d="M 280 200 L 360 200 L 360 240 L 410 240 L 410 290 L 360 290 L 360 320 L 280 320 Z" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="2"/>
      <ellipse cx="320" cy="320" rx="30" ry="10" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <ellipse cx="410" cy="265" rx="10" ry="25" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>

      <!-- Bonnet Housing (Spring Casing) -->
      <rect x="270" y="80" width="100" height="120" rx="6" fill="url(#metalDark)" stroke="#64748b" stroke-width="2"/>

      <!-- Heavy Helical Compression Spring -->
      <g stroke="#f59e0b" stroke-width="6" stroke-linecap="round" fill="none">
        <path d="M 290 100 Q 350 110 290 125 Q 350 135 290 150 Q 350 160 290 175 Q 350 185 290 195"/>
      </g>

      <!-- Valve Stem & Adjusting Screw Cap -->
      <line x1="320" y1="30" x2="320" y2="245" stroke="url(#metalSteel)" stroke-width="6"/>
      <rect x="305" y="30" width="30" height="40" rx="3" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>

      <!-- Manual Test Lifting Lever -->
      <path d="M 320 45 Q 380 40 430 20" stroke="#dc2626" stroke-width="6" stroke-linecap="round" fill="none"/>

      <!-- Disc & Nozzle Seating Face -->
      <rect x="295" y="240" width="50" height="12" rx="2" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 13. Heavy Duty Fasteners (Studs, Nuts, Washers)
  function drawFastenersSvg(hotspots) {
    const inner = `
      <!-- High-Strength Stud Bolt (ASTM A193 B7 Threaded Rod) -->
      <rect x="180" y="150" width="280" height="40" rx="3" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <!-- Thread Pitch Grooves -->
      ${Array.from({ length: 24 }).map((_, i) => `
        <line x1="${190 + i * 11}" y1="150" x2="${185 + i * 11}" y2="190" stroke="#64748b" stroke-width="2"/>
      `).join("")}

      <!-- Heavy Hex Nut 1 (Left 2H Grade) -->
      <polygon points="150,135 200,135 215,170 200,205 150,205 135,170" fill="url(#metalDark)" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="175" cy="170" r="16" fill="none" stroke="#64748b" stroke-width="1.5"/>

      <!-- Heavy Hex Nut 2 (Right 2H Grade) -->
      <polygon points="440,135 490,135 505,170 490,205 440,205 425,170" fill="url(#metalDark)" stroke="#cbd5e1" stroke-width="2"/>

      <!-- Hardened Washers -->
      <rect x="215" y="140" width="12" height="60" rx="2" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1.5"/>
      <rect x="413" y="140" width="12" height="60" rx="2" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 14. High-Pressure Hydraulic Hose with Swaged Fittings
  function drawHydraulicHoseSvg(hotspots) {
    const inner = `
      <!-- Flexible Wire-Braided Rubber Hose -->
      <rect x="190" y="145" width="260" height="50" rx="6" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
      <!-- Outer Abrasion Resistant Wrapped Fabric Texture -->
      ${Array.from({ length: 18 }).map((_, i) => `
        <line x1="${200 + i * 14}" y1="145" x2="${210 + i * 14}" y2="195" stroke="#334155" stroke-width="2"/>
      `).join("")}
      
      <!-- Cutaway: 4-Spiral High Tensile Steel Wire Braid Layers -->
      <rect x="290" y="152" width="60" height="36" fill="url(#metalSteel)" stroke="#f59e0b" stroke-width="1.5"/>
      <line x1="290" y1="170" x2="350" y2="170" stroke="#0f172a" stroke-width="12"/>

      <!-- Left Swaged Ferrule / Collar & BSP/NPT Male Nipple -->
      <rect x="130" y="138" width="60" height="64" rx="4" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <!-- Crimping Indentations -->
      <line x1="150" y1="138" x2="150" y2="202" stroke="#475569" stroke-width="3"/>
      <line x1="170" y1="138" x2="170" y2="202" stroke="#475569" stroke-width="3"/>
      <polygon points="100,145 130,145 130,195 100,195 85,170" fill="url(#bronzeGold)" stroke="#b45309" stroke-width="2"/>

      <!-- Right Swaged Ferrule & Swivel Female Nut -->
      <rect x="450" y="138" width="60" height="64" rx="4" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <line x1="470" y1="138" x2="470" y2="202" stroke="#475569" stroke-width="3"/>
      <rect x="510" y="135" width="45" height="70" rx="3" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 15. PLC I/O Modular Card & Backplane
  function drawPlcCardSvg(hotspots) {
    const inner = `
      <!-- DIN-Rail Plastic Modular Enclosure -->
      <rect x="220" y="40" width="200" height="260" rx="8" fill="url(#metalBody)" stroke="#94a3b8" stroke-width="2"/>

      <!-- Front Channel Status LEDs (16 Channels) -->
      <rect x="245" y="60" width="150" height="50" rx="4" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `
        <circle cx="${260 + i * 17}" cy="75" r="4" fill="${i < 5 ? '#22c55e' : '#475569'}" stroke="#14532d" stroke-width="1"/>
        <circle cx="${260 + i * 17}" cy="95" r="4" fill="${i === 1 || i === 4 ? '#22c55e' : '#475569'}" stroke="#14532d" stroke-width="1"/>
      `).join("")}

      <!-- Detachable Front Screw Terminal Block (Signals 24VDC) -->
      <rect x="240" y="125" width="160" height="150" rx="4" fill="#334155" stroke="#64748b" stroke-width="2"/>
      ${Array.from({ length: 8 }).map((_, i) => `
        <circle cx="265" cy="${145 + i * 16}" r="4" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1"/>
        <rect x="280" y="${142 + i * 16}" width="105" height="7" rx="1.5" fill="#f8fafc"/>
      `).join("")}

      <!-- Top Extraction Lever & Bus Connector Clip -->
      <path d="M 235 40 L 250 20 L 270 40 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
      <rect x="300" y="28" width="70" height="12" rx="2" fill="#38bdf8"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 16. Filter Cartridge & Strainer Basket
  function drawFilterSvg(hotspots) {
    const inner = `
      <!-- Pleated Filter Body -->
      <rect x="220" y="70" width="200" height="200" rx="8" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
      <!-- Pleats Texture (Accordion Folds) -->
      ${Array.from({ length: 18 }).map((_, i) => `
        <line x1="${230 + i * 10}" y1="70" x2="${230 + i * 10}" y2="270" stroke="#cbd5e1" stroke-width="3"/>
      `).join("")}

      <!-- Perforated Inner Steel Core Support -->
      <rect x="280" y="70" width="80" height="200" fill="url(#metalSteel)" opacity="0.65"/>
      
      <!-- Top Heavy Duty Metallic End Cap with Handle -->
      <rect x="210" y="55" width="220" height="20" rx="4" fill="url(#metalBody)" stroke="#475569" stroke-width="2"/>
      <path d="M 280 55 C 280 30, 360 30, 360 55" stroke="url(#metalSteel)" stroke-width="5" fill="none" stroke-linecap="round"/>

      <!-- Bottom Heavy Duty Metallic End Cap with Rubber O-Ring Seal -->
      <rect x="210" y="265" width="220" height="20" rx="4" fill="url(#metalBody)" stroke="#475569" stroke-width="2"/>
      <ellipse cx="320" cy="285" rx="50" ry="8" fill="#ef4444"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 17. OpenMotor Electric Propulsion Unit (Cutaway Stator/Rotor & Cooling Fins)
  function drawOpenMotorSvg(hotspots) {
    const inner = `
      <!-- Stator Outer Housing with Cooling Fins -->
      <rect x="170" y="70" width="260" height="200" rx="14" fill="url(#metalBody)" stroke="#475569" stroke-width="3"/>
      ${Array.from({ length: 8 }).map((_, i) => `
        <line x1="185" y1="${88 + i * 24}" x2="415" y2="${88 + i * 24}" stroke="#64748b" stroke-width="3"/>
      `).join("")}

      <!-- Cutaway Window showing Copper Stator Windings & Rotor -->
      <rect x="210" y="95" width="180" height="150" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <!-- Copper Coils Top & Bottom -->
      <rect x="225" y="102" width="150" height="26" rx="4" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <rect x="225" y="212" width="150" height="26" rx="4" fill="url(#copperRed)" stroke="#9a3412" stroke-width="1.5"/>
      <!-- Laminated Silicon Steel Rotor Core -->
      <rect x="235" y="135" width="130" height="70" rx="4" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <!-- Permanent Magnet Poles -->
      <rect x="245" y="140" width="110" height="10" rx="2" fill="url(#blueTech)"/>
      <rect x="245" y="190" width="110" height="10" rx="2" fill="url(#blueTech)"/>

      <!-- Drive Shaft & Keyway -->
      <rect x="430" y="152" width="120" height="36" rx="3" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <rect x="465" y="152" width="60" height="8" fill="#334155"/>

      <!-- Front Mounting Flange & Bearing Seat -->
      <rect x="415" y="95" width="24" height="150" rx="4" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <rect x="135" y="110" width="35" height="120" rx="6" fill="url(#metalDark)" stroke="#64748b" stroke-width="2"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 18. Parametric Internal Gear Pump (Involute Rotor, Pinion & Crescent Seal)
  function drawInternalGearPumpSvg(hotspots) {
    const inner = `
      <!-- Outer Pump Housing -->
      <circle cx="320" cy="170" r="136" fill="url(#metalBody)" stroke="#475569" stroke-width="3"/>
      <circle cx="320" cy="170" r="118" fill="#0f172a" stroke="#64748b" stroke-width="2"/>

      <!-- Outer Ring Rotor (13 Internal Teeth) -->
      <circle cx="320" cy="170" r="106" fill="none" stroke="url(#bronzeGold)" stroke-width="22"/>
      ${Array.from({ length: 13 }).map((_, i) => {
        const a = (i / 13) * Math.PI * 2;
        const tx = 320 + Math.cos(a) * 90;
        const ty = 170 + Math.sin(a) * 90;
        return `<circle cx="${tx}" cy="${ty}" r="9" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1"/>`;
      }).join("")}

      <!-- Crescent Divider (Separates Suction & Discharge Chambers) -->
      <path d="M 248 112 A 76 76 0 0 0 248 228 A 56 56 0 0 1 248 112 Z" fill="url(#blueTech)" stroke="#38bdf8" stroke-width="2"/>

      <!-- Eccentric Inner Pinion Gear (9 Involute Teeth) -->
      <circle cx="348" cy="170" r="50" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      ${Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const tx = 348 + Math.cos(a) * 53;
        const ty = 170 + Math.sin(a) * 53;
        return `<circle cx="${tx}" cy="${ty}" r="8" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>`;
      }).join("")}

      <!-- Drive Shaft Bore & Keyway -->
      <circle cx="348" cy="170" r="18" fill="#0f172a" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Suction & Discharge Ports -->
      <rect x="200" y="34" width="60" height="24" rx="4" fill="url(#blueTech)" stroke="#0284c7" stroke-width="2"/>
      <rect x="380" y="34" width="60" height="24" rx="4" fill="url(#redWarning)" stroke="#b91c1c" stroke-width="2"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // 19. Modular 3030 Conveyor Belt Assembly (with 688 Bearings, Rollers & DC Motor)
  function drawConveyorSvg(hotspots) {
    const inner = `
      <!-- Belt Loop -->
      <rect x="90" y="110" width="460" height="72" rx="36" fill="#0f766e" stroke="#115e59" stroke-width="4"/>
      <rect x="108" y="126" width="424" height="40" rx="20" fill="#1e293b"/>

      <!-- 3030 Extrusion Frame Side Rails -->
      <rect x="110" y="152" width="420" height="24" rx="3" fill="url(#metalSteel)" stroke="#475569" stroke-width="2"/>
      <line x1="115" y1="164" x2="525" y2="164" stroke="#64748b" stroke-width="2" stroke-dasharray="10 4"/>

      <!-- Support Legs -->
      <rect x="145" y="176" width="22" height="90" rx="3" fill="url(#metalDark)" stroke="#475569" stroke-width="2"/>
      <rect x="473" y="176" width="22" height="90" rx="3" fill="url(#metalDark)" stroke="#475569" stroke-width="2"/>

      <!-- Drive & Idler Rollers + 688 Bearings -->
      <circle cx="126" cy="146" r="24" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <circle cx="126" cy="146" r="10" fill="url(#bronzeGold)"/>
      <circle cx="514" cy="146" r="24" fill="url(#metalSteel)" stroke="#334155" stroke-width="2"/>
      <circle cx="514" cy="146" r="10" fill="url(#bronzeGold)"/>

      <!-- 37mm DC Gearmotor + Flange Coupler -->
      <rect x="492" y="198" width="64" height="38" rx="6" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="2"/>
      <line x1="514" y1="170" x2="514" y2="198" stroke="#cbd5e1" stroke-width="6"/>

      <!-- Time-of-Flight Sensor / Guide Bracket -->
      <rect x="295" y="84" width="50" height="22" rx="4" fill="url(#blueTech)" stroke="#0284c7" stroke-width="2"/>
      <circle cx="320" cy="95" r="5" fill="#38bdf8"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // Generic fallback with high-tech look
  function drawGenericEquipmentSvg(hotspots, title = "معدة صناعية") {
    const inner = `
      <rect x="180" y="70" width="280" height="200" rx="12" fill="url(#metalBody)" stroke="#475569" stroke-width="3"/>
      <rect x="210" y="100" width="220" height="80" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
      <circle cx="260" cy="140" r="22" fill="url(#blueTech)" stroke="#38bdf8" stroke-width="2"/>
      <line x1="300" y1="125" x2="390" y2="125" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      <line x1="300" y1="145" x2="360" y2="145" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <rect x="210" y="205" width="100" height="35" rx="4" fill="url(#metalSteel)" stroke="#334155" stroke-width="1.5"/>
      <rect x="330" y="205" width="100" height="35" rx="4" fill="url(#bronzeGold)" stroke="#78350f" stroke-width="1.5"/>
    `;
    return renderSvgWithHotspots(inner, 640, 340, hotspots);
  }

  // --- Complete Technical Specifications & Schematics Catalog ---
  const SCHEMATIC_DATABASE = {
    // 1. Mechanical Seals Kit
    "PMP-SEAL": {
      category: "الأختام والحوابك الميكانيكية",
      categoryKey: "seals",
      standard: "API 682 4th Edition / ISO 21049 (Plan 11 / 53A)",
      materials: "وجه دوار: Silicon Carbide (SiC) · مقعد ثابت: Tungsten Carbide (TC) · مطاطيات: Viton (FKM) · نوابض: Hastelloy C-276",
      operatingLife: "8,000 إلى 20,000 ساعة تشغيل (1 - 3 سنوات)",
      replacementMode: "مخطط عند كل Overhaul أو عند ارتفاع معدل التسريب > 5 قطرات/دقيقة",
      description: "طقم ختم ميكانيكي خرطوشي (Cartridge Seal) لمنع تسرب الموائع الهيدروكربونية والكيميائية تحت ضغوط تصل إلى 40 بار وحرارة تصل إلى 200°C.",
      inspectionChecklist: [
        "فحص استواء وجهي الاحتكاك (Flatness within 2 Helium light bands).",
        "قياس عدم المحاذاة الشعاعية والزاوية لعمود الدوران (TIR < 0.05 mm).",
        "التحقق من مرونة النوابض ونظافة ممرات سائل التبريد (Flush ports).",
        "اختبار الضغط الهيدروستاتيكي قبل إعادة التركيب."
      ],
      hotspots: [
        { id: 1, x: 275, y: 125, titleAr: "وجه الختم الدوار (Rotating Face)", titleEn: "Silicon Carbide Ring", note: "يتحرك مع دوران العمود، مصنوع من كربيد السيليكون المقاوم للتآكل والاحتكاك الجاف." },
        { id: 2, x: 310, y: 125, titleAr: "المقعد الثابت (Stationary Seat)", titleEn: "Tungsten Carbide Seat", note: "مثبت في غلاف الختم (Gland)، يشكل مع الوجه الدوار فجوة ميكرونية يتشكل فيها فيلم التزييت." },
        { id: 3, x: 215, y: 115, titleAr: "نوابض الضغط المتعددة (Multi-Springs)", titleEn: "Hastelloy C Springs", note: "تضمن ضغط تلامس متساو على محيط الختم حتى في حالات الاهتزاز الخفيف." },
        { id: 4, x: 350, y: 185, titleAr: "غلاف الختم وفتحة التبريد (Flush Port)", titleEn: "316SS Gland Plate", note: "فتحات التبريد والتنظيف لتدوير المائع وفق خطة API Plan 11 أو 53 لمنع ارتفاع الحرارة." },
        { id: 5, x: 145, y: 140, titleAr: "طوق التثبيت وبراغي الإحكام (Drive Collar)", titleEn: "Clamping Collar & Set Screws", note: "يثبت كم الختم بإحكام على عمود المضخة لنقل عزم الدوران." }
      ],
      render: drawMechanicalSealSvg
    },

    // 2. Centrifugal Pump Impeller
    "PMP-IMP": {
      category: "المضخات ومعدات الدوران",
      categoryKey: "pumps",
      standard: "API 610 12th Edition / ISO 13709 (OH2 / BB2 Pumps)",
      materials: "فولاذ مقاوم للصدأ Duplex SS 2205 / ASTM A890 4A / برونز ألومنيوم",
      operatingLife: "20,000 إلى 50,000 ساعة (2 - 10 سنوات)",
      replacementMode: "حسب الفحص الدوري وسماكة الريش وخلوص حلقات التآكل",
      description: "دافعة طرد مركزي مغلقة (Enclosed Impeller) عالية المردودية مع ريش هيدروديناميكية منحنية للخلف لتحويل الطاقة الحركية إلى ضغط مائع.",
      inspectionChecklist: [
        "فحص التوازن الديناميكي وفق معيار ISO 1940 Grade G2.5.",
        "فحص التكهف (Cavitation erosion) على حواف الشفط للمروحة.",
        "قياس خلوص حلقات التآكل (Wear Ring Clearance < 0.35 mm).",
        "كشف الشقوق بالموجات فوق الصوتية (UT) أو فحص السوائل النافذة (PT)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 80, titleAr: "ريش المروحة الهيدروديناميكية (Curved Vanes)", titleEn: "Backward Curved Impeller Vanes", note: "تصميم انسيابي يوجه تدفق السائل من العين إلى المحيط بأقل فقد هيدروليكي." },
        { id: 2, x: 320, y: 170, titleAr: "عين سحب المائع وتجويف المحور (Impeller Eye)", titleEn: "Suction Eye & Keyway Bore", note: "منطقة دخول السائل ذات الضغط الأدنى، تحوي مجرى الخابور للتثبيت مع عمود الدوران." },
        { id: 3, x: 280, y: 150, titleAr: "ثقوب موازنة الضغط المحوري (Balancing Holes)", titleEn: "Pressure Relief Holes", note: "تقلل الحمل المحوري على محامل الدفع بنسبة تصل إلى 80%." },
        { id: 4, x: 410, y: 170, titleAr: "سطح حلقة التآكل الخارجي (Wear Ring Seat)", titleEn: "Casing Clearance Ring Area", note: "الحد الفاصل بين منطقة الضغط العالي وتجويف الشفط." }
      ],
      render: drawImpellerSvg
    },

    // 3. Deep Groove & Roller Bearings
    "PMP-BRG": {
      category: "محامل الدوران ورولمان بلي",
      categoryKey: "bearings",
      standard: "ISO 281 / DIN 625 (SKF / FAG Explorer Quality, C3 Clearance)",
      materials: "فولاذ محامل عالي الكربون 100Cr6 (SAE 52100) · قفص نحاسي مقوى (Brass Cage)",
      operatingLife: "20,000 إلى 40,000 ساعة تشغيل (L10h Rating)",
      replacementMode: "مخطط في كل عمرة شاملة، أو عند ارتفاع الاهتزاز (RMS > 4.5 mm/s)",
      description: "محامل كريات أخدودية عميقة / أسطوانية تتحمل أحمالا شعاعية ومحورية مركبة في المضخات والمحركات الكهربائية المتزامنة.",
      inspectionChecklist: [
        "مراقبة طيف الاهتزاز (Vibration FFT: BPFI, BPFO, BSF, FTF).",
        "قياس درجة حرارة المحمل (يجب ألا تتجاوز 85°C في التشغيل المستمر).",
        "تحليل عينات الزيت أو الشحم للتأكد من عدم وجود جزيئات معدنية (Fe).",
        "التحقق من الخلوص الداخلي للمحمل (Radial Internal Clearance C3)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 45, titleAr: "الحلقة الخارجية (Outer Raceway)", titleEn: "Outer Ring 100Cr6 Steel", note: "تثبت في تجويف بيت المحمل (Bearing Housing)، مجرى مصقول بدقة ميكرونية." },
        { id: 2, x: 428, y: 170, titleAr: "عناصر التدحرج الكروية (Rolling Balls)", titleEn: "Chrome Steel Rolling Elements", note: "كريات فولاذية عالية الصلابة (62-65 HRC) تتحمل الإجهادات الدورية العالية." },
        { id: 3, x: 320, y: 235, titleAr: "الحلقة الداخلية وتجويف العمود (Inner Raceway)", titleEn: "Inner Ring Shaft Seat", note: "تركب على العمود بتوافق تداخلي (Interference Fit) لمنع الانزلاق." },
        { id: 4, x: 370, y: 120, titleAr: "القفص النحاسي الفاصل (Solid Brass Cage)", titleEn: "Retainer Cage Assembly", note: "يفصل الكريات ويحافظ على تباعدها المتساوي ويتحمل التسارعات العالية." }
      ],
      render: drawBearingSvg
    },

    // 4. Centrifugal & Industrial Pumps
    "PMP": {
      category: "المضخات الصناعية والهيدروليك",
      categoryKey: "pumps",
      standard: "API 610 / ISO 5199 / ISO 2858",
      materials: "غلاف: Cast Steel ASTM A216 WCB · عمود: 4140 Alloy Steel / Duplex 2205",
      operatingLife: "25 إلى 30 سنة (الهيكل الأساسي) مع صيانة دورية للقطع الاستهلاكية",
      replacementMode: "عمرة دورية كل 3-5 سنوات للقطع الداخلية الدوارة",
      description: "مضخة طرد مركزي أحادية المرحلة لضخ الموائع النفطية والصناعية ومياه التبريد ومكافحة الحرائق.",
      inspectionChecklist: [
        "فحص ضغط الشفط والتفريغ ومنحنى الأداء الهيدروليكي (Q-H Curve).",
        "فحص المحاذاة بواسطة الليزر مع المحرك الكهربائي (Laser Alignment < 0.05 mm).",
        "مراقبة مستوى ولزوجة زيت التزييت في صندوق المحامل.",
        "فحص تسريب الأختام الميكانيكية ودرجة حرارة حشوات الإحكام."
      ],
      hotspots: [
        { id: 1, x: 310, y: 40, titleAr: "فلانشة التفريغ (Discharge Nozzle)", titleEn: "Discharge Flange ANSI 300", note: "مخرج السائل عالي الضغط إلى خط الأنابيب الرئيسي." },
        { id: 2, x: 120, y: 190, titleAr: "فلانشة السحب المحورية (Suction Nozzle)", titleEn: "Suction Inlet ANSI 150", note: "مدخل المائع إلى عين المضخة بسرعة وتدفق منتظمين." },
        { id: 3, x: 285, y: 180, titleAr: "حلزونة المضخة والمروحة (Volute & Impeller)", titleEn: "Volute Casing Chamber", note: "الغلاف الحلزوني الذي يجمع السائل ويحول طاقته الحركية لضغط." },
        { id: 4, x: 450, y: 180, titleAr: "صندوق المحامل ومؤشر الزيت (Bearing Frame)", titleEn: "Bearing Housing & Sight Glass", note: "يحوي محامل الدوران الشعاعية ومحامل الدفع مع حمام الزيت." }
      ],
      render: drawPumpSvg
    },

    // 5. Industrial Valves & Control Valve Trims
    "INS-CV": {
      category: "الصمامات وأطقم التحكم الآلي",
      categoryKey: "valves",
      standard: "ISA 75.01 / ANSI Class 150/300 / IEC 60534",
      materials: "جسم: WCB / CF8M (316SS) · سدادة ومقعد: 316SS with Stellite Hardfacing",
      operatingLife: "5 إلى 8 سنوات مع تغيير أطقم الحشوات كل 2-3 سنوات",
      replacementMode: "معايرة سنوية واستبدال طقم المقعد والسدادة عند التآكل أو التسريب الداخلي",
      description: "صمام تحكم كروي (Globe Control Valve) مع مشغل هوائي دیافرام للتحكم الدقيق في التدفق والضغط ومستوى الخزانات.",
      inspectionChecklist: [
        "معايرة موضع الصمام الذكي (Smart Valve Positioner 4-20mA / HART).",
        "اختبار التسرب الداخلي للمقعد وفق معيار ANSI/FCI 70-2 Class IV/V.",
        "فحص حشوات PTFE/Graphite لمنع التسرب نحو الغلاف الجوي.",
        "فحص تآكل السدادة والمقعد الناتج عن التكهف أو الجريان الخاطف (Flashing)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 65, titleAr: "المشغل الهوائي (Diaphragm Actuator)", titleEn: "Pneumatic Diaphragm Chamber", note: "يحول إشارة ضغط الهواء (3-15 psi) إلى حركة خطية دقيقة لعمود الصمام." },
        { id: 2, x: 320, y: 165, titleAr: "حشوات إحكام الساق (Stem Packing)", titleEn: "Live-Loaded PTFE Packing", note: "أطقم حشوات مسبقة التحميل تمنع تسرب المائع حول ساق الصمام." },
        { id: 3, x: 320, y: 255, titleAr: "سدادة الصمام المنحنية (Contoured Plug)", titleEn: "Equal Percentage Trim Plug", note: "شكل هيدروديناميكي يعطي استجابة تدفق متكافئة النسبة (Equal %)."},
        { id: 4, x: 320, y: 275, titleAr: "حلقة مقعد الصمام (Stellite Seat Ring)", titleEn: "Hardened Seat Ring", note: "حلقة المقعد المصنوعة من الستيليت المقاوم لسرعات التدفق العالية." }
      ],
      render: drawControlValveSvg
    },

    // 6. Reciprocating Compressor Parts
    "CMP": {
      category: "الضواغط والتوربينات الصناعية",
      categoryKey: "compressors",
      standard: "API 618 5th Edition (Reciprocating Compressors for Oil & Gas)",
      materials: "أسطوانة: سبائك الحديد الزهر المقوى · مكبس: سبائك الألومنيوم / الفولاذ المزور",
      operatingLife: "8,000 إلى 16,000 ساعة للصمامات والحلقات (عمرة سنوية)",
      replacementMode: "استبدال إلزامي لحلقات المكبس وأطباق الصمامات في كل توقف صيانة مبرمج",
      description: "ضاغط ترددي لمضاعفة ضغط الغاز الطبيعي والهواء الصناعي عبر أسطوانات ومكابس متعددة المراحل.",
      inspectionChecklist: [
        "قياس الخلوص بين المكبس وجدار الأسطوانة (Piston to Cylinder Clearance).",
        "فحص أطباق الصمامات والنوابض بحثا عن تشققات الإجهاد (Fatigue Cracks).",
        "تحليل استهلاك الزيت وفحص حلقات العزل (Rider Bands).",
        "مراقبة درجات حرارة غاز التفريغ لكل أسطوانة لمنع تجاوز 135°C."
      ],
      hotspots: [
        { id: 1, x: 215, y: 80, titleAr: "صمام السحب التلقائي (Suction Valve)", titleEn: "Suction Plate Valve", note: "يفتح بفارق الضغط أثناء شوط السحب لإدخال الغاز البارد." },
        { id: 2, x: 320, y: 175, titleAr: "مكبس الضاغط وحلقات التوجيه (Piston & Rider Rings)", titleEn: "Piston & Filled PTFE Rings", note: "يحافظ على ضغط الغاز ويمنع احتكاك المعدن بالمعدن داخل الأسطوانة." },
        { id: 3, x: 215, y: 265, titleAr: "صمام التفريغ (Discharge Valve)", titleEn: "High-Pressure Discharge Valve", note: "يفتح عند وصول الضغط الداخلي إلى عتبة تفريغ المرحلة." },
        { id: 4, x: 450, y: 175, titleAr: "ذراع المكبس وحجرة الحشو (Piston Rod & Packing)", titleEn: "Rod Packing Chamber", note: "ينقل الحركة الترددية من عمود المرفق ويمنع تسرب الغاز الخطر." }
      ],
      render: drawCompressorSvg
    },

    // 7. Electrical Circuit Breakers
    "ELC-BRK": {
      category: "معدات الطاقة والكهرباء الصناعية",
      categoryKey: "electrical",
      standard: "IEC 60947-2 / EN 60947 / NEMA AB1",
      materials: "هيكل: BMC Thermoset Plastic · ملامسات: سبائك الفضة والنيكل (AgNi) / النحاس الإلكتروليتي",
      operatingLife: "10,000 إلى 25,000 دورة ميكانيكية (15 - 20 سنة)",
      replacementMode: "فحص دوري ومعايرة وحدة الفصل الإلكترونية (Trip Unit) كل 2-3 سنوات",
      description: "قاطع دائرة كهربائية رئيسي بقالب مصبوب (MCCB) لحماية التجهيزات والمحركات من القصر الكهربائي (Short Circuit) والحمل الزائد (Overload).",
      inspectionChecklist: [
        "قياس مقاومة العزل (Megger Test: Phase-Phase & Phase-Ground > 100 MΩ).",
        "اختبار حقن التيار الابتدائي والثانوي (Secondary Injection Trip Test).",
        "فحص ممرات إخماد القوس الكهربائي (Arc Chutes) من آثار التفحم.",
        "التأكد من عزم ربط أطراف كابلات التوصيل (Torque specification)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 100, titleAr: "مقبض التشغيل اليدوي (Operating Toggle)", titleEn: "Three-Position Handle (ON/OFF/TRIP)", note: "يبين الحالة التشغيلية للقاطع ويفصل ميكانيكيا بحركة سريعة ومستقلة." },
        { id: 2, x: 260, y: 200, titleAr: "وحدة الفصل الإلكترونية (Electronic Trip Unit)", titleEn: "Microprocessor Trip Unit (LSI)", note: "تضبط بدقة عتبات الفصل اللحظي وتيار الحمل الزائد وزمن التأخير." },
        { id: 3, x: 305, y: 35, titleAr: "أطراف التوصيل النحاسية العلوية (Line Terminals)", titleEn: "Copper Bus Connection Terminals", note: "نقاط ربط قضبان التوزيع الكهربائية الرئيسية المطلية بالقصدير." },
        { id: 4, x: 390, y: 195, titleAr: "زر الاختبار الميكانيكي (Push-to-Trip Button)", titleEn: "Manual Test Release", note: "يسمح بالتحقق الميكانيكي من جاهزية آلية الفصل في أي وقت." }
      ],
      render: drawBreakerSvg
    },

    // 8. Pressure Transmitters & Sensors
    "INS-PRS": {
      category: "أجهزة القياس والتحكم الدقيق",
      categoryKey: "instrumentation",
      standard: "ATEX II 1/2 G Ex d IIC T6 / IECEx / SIL 2/3 Capable",
      materials: "هيكل: سبيكة ألومنيوم منخفضة النحاس مع طلاء بولي يوريثان · ديافرام: Hastelloy C-276 / 316L",
      operatingLife: "10 إلى 15 سنة مع معايرة دورية سنوية",
      replacementMode: "معايرة سنوية واستبدال كبسولة الحساس عند انزياح الصفر (Zero Drift)",
      description: "مرسل ضغط ذكي مزود ببروتوكول HART وشاشة رقمية لعرض الضغط اللحظي بدقة تصل إلى ±0.04% من المدى المقاس.",
      inspectionChecklist: [
        "معايرة 5 نقاط (0%, 25%, 50%, 75%, 100%) بمضخة ضغط قياسية.",
        "التحقق من سلامة ديافرام العزل من أي خدوش أو ترسبات كيميائية.",
        "فحص صمامات العزل والتنفيس (3-Valve / 5-Valve Manifold).",
        "التأكد من إحكام مداخل الكابلات ضد الرطوبة (IP66/67 Cable Glands)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 110, titleAr: "شاشة العرض الرقمية (Digital LCD Display)", titleEn: "Backlit Engineering Units Display", note: "تعرض القيمة المقاسة بالبار أو PSI مع بارغراف بياني ورسائل التشخيص الذاتي." },
        { id: 2, x: 420, y: 115, titleAr: "مدخل التوصيل الكهربائي (Conduit Entry)", titleEn: "Ex d 1/2\" NPT Cable Entry", note: "مدخل كابل إشارة 4-20mA مع حماية ضد الانفجار والشرر الكهربائي." },
        { id: 3, x: 320, y: 260, titleAr: "كبسولة القياس الديافرامية (Piezoresistive Cell)", titleEn: "Hastelloy Isolating Diaphragm Cell", note: "تحول الضغط الميكانيكي إلى إشارة إلكترونية مع تعويض حراري دقيق." },
        { id: 4, x: 285, y: 295, titleAr: "صمام التنفيس وتصريف السوائل (Vent/Drain Valve)", titleEn: "Process Vent / Drain Plug", note: "يسمح بتفريغ الغازات المحتبسة أو السوائل قبل وأثناء عمليات المعايرة." }
      ],
      render: drawPressureTransmitterSvg
    },

    // 9. Spiral Wound Gaskets & Seals
    "PMP-GSK": {
      category: "الأختام والحوابك الثابتة",
      categoryKey: "seals",
      standard: "ASME B16.20 / ASME B16.5 Flanges Class 150/300/600",
      materials: "شريط معدني: 316L SS · حشو مرن: غرافيت نقي 99.8% · حلقة خارجية: فولاذ كربوني",
      operatingLife: "تستبدل عند كل فك للفلانشة (استخدام لمرة واحدة)",
      replacementMode: "استبدال إلزامي فوري عند كل فتح أو تفكيك للصيانة",
      description: "حابك حلزوني مرن (Spiral Wound Gasket) مع حلقة توجيه خارجية وحلقة دعم داخلية للفلانشات ذات الضغط والحرارة المرتفعة.",
      inspectionChecklist: [
        "التأكد من عدم وجود انبعاج أو تفكك في لفائف المعدن الحلزونية.",
        "تنظيف سطح الفلانشة تماما من بقايا الحوابك السابقة قبل التركيب.",
        "استخدام طريقة الشد المتقاطع (Star Pattern) بمفتاح عزم مقنن.",
        "عدم استخدام أي شحوم أو معاجين مع الحوابك الحلزونية المعدنية."
      ],
      hotspots: [
        { id: 1, x: 320, y: 35, titleAr: "حلقة التوجيه والمركزة الخارجية (Outer Centering Ring)", titleEn: "Carbon Steel Guide Ring", note: "تثبت الحابك في مركز مسامير الفلانشة وتمنع انفجار الحشو للخارج." },
        { id: 2, x: 320, y: 65, titleAr: "عنصر الإحكام الحلزوني (Spiral Sealing Element)", titleEn: "V-Shape SS316L Strip & Graphite", note: "يتشوه بمرونة تحت ضغط المسامير ليسد كافة التموجات المجهرية في الفلانشة." },
        { id: 3, x: 320, y: 90, titleAr: "حلقة الدعم الداخلية (316L Inner Ring)", titleEn: "Solid Stainless Steel Inner Ring", note: "تحمي لفائف الختم من التدفق الدوامي الداخلي وتمنع انهيار الحابك للداخل." }
      ],
      render: drawGasketSvg
    },

    // 10. Flexible Couplings
    "PMP-CPL": {
      category: "وصلات نقل الحركة والمحاذاة",
      categoryKey: "pumps",
      standard: "AGMA 9000 / ISO 14691 (Flexible Couplings for Mechanical Power)",
      materials: "محاور: صلب سبائكي مزور · عنصر مرن: بولي يوريثان عالي المتانة (98 Shore A)",
      operatingLife: "3 إلى 5 سنوات مع فحص المحاذاة سنويا",
      replacementMode: "استبدال العنصر المرن عند ظهور تشققات أو خلوص زاوي مفرط",
      description: "وصلة مرنة خالية من الصيانة لنقل العزم من المحرك إلى المعدة المدفوعة مع امتصاص الاهتزازات وتعويض عدم المحاذاة البسيطة.",
      inspectionChecklist: [
        "فحص عدم المحاذاة الزاوية والمحورية بجهاز الليزر (Angular & Parallel Offset).",
        "فحص العنصر المرن المطاطي بحثا عن علامات الجفاف أو التفتت أو التآكل.",
        "التأكد من إحكام براغي تثبيت خابور المحور على عمود الدوران."
      ],
      hotspots: [
        { id: 1, x: 190, y: 170, titleAr: "محور جهة المعدة المدفوعة (Driven Hub)", titleEn: "Alloy Steel Pump Hub", note: "مثبت بإحكام على عمود المضخة بواسطة خابور ميكانيكي وبراغي تثبيت." },
        { id: 2, x: 285, y: 170, titleAr: "العنصر المرن الممتص للصدمات (Polyurethane Spider)", titleEn: "Elastomeric Damping Insert", note: "نجمة بولي يوريثان تمتص الصدمات وتعزل الاهتزازات التوافقية." },
        { id: 3, x: 365, y: 170, titleAr: "محور جهة المحرك الكهربائي (Driver Hub)", titleEn: "Motor Drive Hub", note: "ينقل عزم المحرك بسلاسة عبر أصابع التعشيق المتشابكة." }
      ],
      render: drawCouplingSvg
    },

    // 11. Turbine Blades
    "CMP-TUR": {
      category: "الضواغط والتوربينات الغازية",
      categoryKey: "compressors",
      standard: "OEM Aviation & Heavy Duty Industrial Gas Turbine Standards (GE / Siemens)",
      materials: "سبائك خارقة أحادية البلورة (Single Crystal Superalloys: Inconel 738LC / Rene 80)",
      operatingLife: "25,000 إلى 48,000 ساعة مكافئة تشغيل (EOH)",
      replacementMode: "استبدال وقائي صارم عند بلوغ ساعات العمر التصميمي أو ظهور تشققات بالمنظار",
      description: "شفرات توربينات غازية عالية الحرارة تعمل في بيئة احتراق تتجاوز 1100°C مزودة بممرات تبريد داخلية وطلاء حاجز حراري (TBC).",
      inspectionChecklist: [
        "فحص البوروسكوب الدوري (Borescope Inspection) دون تفكيك التوربين.",
        "فحص سلامة طبقة الطلاء الحراري السيراميكي من التآكل أو التقشر (Spallation).",
        "كشف التشققات المجهرية عند جذر الشفرة بطريقة التيار الدوامي (Eddy Current).",
        "فحص انسداد ثقوب التبريد بالغبار أو نواتج الاحتراق."
      ],
      hotspots: [
        { id: 1, x: 320, y: 100, titleAr: "الجناح الهوائي للشفرة (Airfoil Body)", titleEn: "Single Crystal Aerodynamic Airfoil", note: "تصميم منحوت بدقة لتحويل طاقة تدفق الغاز الساخن إلى عزم دوران هائل." },
        { id: 2, x: 318, y: 145, titleAr: "ثقوب التبريد بغشاء الهواء (Film Cooling Holes)", titleEn: "Laser Drilled Cooling Passages", note: "تخرج هواء تبريد يشكل غلافا هوائيا باردا يحمي سطح الشفرة من الانصهار." },
        { id: 3, x: 320, y: 270, titleAr: "جذر الشفرة الشجري (Fir-Tree Root)", titleEn: "Multi-Lug Fir-Tree Attachment", note: "تسننات دقيقة تثبت الشفرة في قرص التوربين ضد قوى الطرد المركزي الهائلة." }
      ],
      render: drawTurbineBladeSvg
    },

    // 12. Safety Relief Valves
    "SFT-SCV": {
      category: "أنظمة السلامة ومكافحة الحرائق",
      categoryKey: "safety",
      standard: "ASME Section VIII Div 1 / API 520 & 526",
      materials: "جسم: WCB / نوابض: Tungsten Alloy / قرص ومقعد: 316SS Stellite",
      operatingLife: "معايرة دورية سنوية وإعادة ضبط",
      replacementMode: "استبدال طقم النوابض والقرص عند فشل اختبار الإحكام أو المعايرة",
      description: "صمام أمان زنبركي لتنفيس الضغط الزائد آليا لمنع انفجار الأوعية المضغوطة وخطوط الأنابيب عند الطوارئ.",
      inspectionChecklist: [
        "معايرة ضغط التنفيس على طاولة الاختبار (Pop Action Set Pressure Test).",
        "اختبار إحكام الغلق بالفقاعات الهوائية وفق API 527 (Bubble Test).",
        "فحص ذراع الرفع اليدوي للتأكد من سهولة الحركة وعدم الالتصاق.",
        "توثيق شهادة المعايرة القانونية وتثبيت ختم الرصاص الأمني."
      ],
      hotspots: [
        { id: 1, x: 320, y: 145, titleAr: "نابض المعايرة الفولاذي (Calibrated Spring)", titleEn: "Heavy Helical Compression Spring", note: "يوفر القوة اللازمة لإبقاء الصمام مغلقا بدقة حتى الوصول لضغط التنفيس." },
        { id: 2, x: 410, y: 20, titleAr: "ذراع الفحص اليدوي (Manual Lifting Lever)", titleEn: "Emergency Manual Test Lever", note: "يسمح للمشغل باختبار انفتاح الصمام يدويا عند ضغط يتجاوز 75% من الضغط المقنن." },
        { id: 3, x: 320, y: 245, titleAr: "قرص وفوهة التنفيس (Disc & Nozzle)", titleEn: "Full Nozzle & Lapped Disc", note: "أسطح مصقولة بدرجة مرآتية تؤمن إحكاما تاما حتى لحظة التنفيس اللحظي." }
      ],
      render: drawSafetyValveSvg
    },

    // 13. High-Tensile Fasteners & Studs
    "GEN-FST": {
      category: "المثبتات والبراغي الميكانيكية",
      categoryKey: "hardware",
      standard: "ASTM A193 Grade B7 / ASTM A194 Grade 2H",
      materials: "فولاذ كروم-موليبدينوم معالج حراريا (Chromium-Molybdenum AISI 4140)",
      operatingLife: "تستبدل عند كل فك للفلانشات الحرجة أو عند تمدد الخيط",
      replacementMode: "فحص بالميكرومتر واستبدال فوري عند وجود أي تآكل أو تشوه في الخيط",
      description: "براغي ملولبة بالكامل وصواميل ثقيلة مصممة لتحمل ضغوط شد هائلة ودرجات حرارة تشغيلية تصل إلى 450°C.",
      inspectionChecklist: [
        "التأكد من تطابق ختم المصنع وفئة المادة (B7 على البرغي و2H على الصامولة).",
        "استخدام مادة مانعة لالتصاق البراغي (Anti-Seize Copper/Nickel Paste).",
        "استخدام مفتاح عزم هيدروليكي لمعايرة قوى الشد بدقة وفق جدول العزوم."
      ],
      hotspots: [
        { id: 1, x: 320, y: 170, titleAr: "جسم البرغي الملولب بالكامل (Full Thread Stud)", titleEn: "ASTM A193 B7 Threaded Stud", note: "خيوط لولبية متجانسة توزع قوى الإجهاد المحوري بالتساوي على كامل الطول." },
        { id: 2, x: 175, y: 170, titleAr: "صامولة سداسية ثقيلة معالجة (Heavy Hex Nut)", titleEn: "ASTM A194 2H Hardened Nut", note: "صامولة ذات سماكة مضاعفة تمنع تشوه الأسنان اللولبية تحت عزم الربط العالي." },
        { id: 3, x: 220, y: 170, titleAr: "حلقات التوزيع المتصلدة (Hardened Washers)", titleEn: "ASTM F436 Flat Washers", note: "تمنع تلف سطح الفلانشة وتؤمن سطحا مستويا ومحتكا متجانسا عند الربط." }
      ],
      render: drawFastenersSvg
    },

    // 14. Industrial Hoses & Fittings
    "GEN-HOS": {
      category: "الخراطيم الهيدروليكية ومواد التوصيل",
      categoryKey: "hardware",
      standard: "SAE 100 R12 / EN 856 4SP (Heavy Duty Hydraulic Hose)",
      materials: "مطاط صناعي مقاوم للزيوت · 4 طبقات أسلاك فولاذية لولبية · وصلات فولاذية مجلفنة",
      operatingLife: "3 إلى 5 سنوات من تاريخ الإنتاج",
      replacementMode: "استبدال دوري وقائي كل 3 سنوات أو فورا عند ظهور انتفاخ أو تشقق في الغلاف",
      description: "خرطوم هيدروليكي فائق الضغط (يصل إلى 400 بار) لنقل الزيوت الهيدروليكية وتغذية المشغلات الميكانيكية.",
      inspectionChecklist: [
        "فحص الغلاف الخارجي من علامات التآكل الميكانيكي أو الاحتكاك.",
        "التحقق من عدم وجود أي تسريب عند نقاط كبس الوصلات (Crimping fittings).",
        "مراعاة الحد الأدنى لنصف قطر الانحناء (Minimum Bend Radius) أثناء التمديد."
      ],
      hotspots: [
        { id: 1, x: 160, y: 170, titleAr: "الوصلة الفولاذية المكبوسة (Swaged Fitting)", titleEn: "Hydraulic Crimp Coupling", note: "وصلة فولاذية مجلفنة مكبوسة هيدروليكيا تضمن إحكاما لا ينفصل تحت الضغط." },
        { id: 2, x: 320, y: 170, titleAr: "طبقات التعزيز الفولاذية (Steel Wire Spirals)", titleEn: "4-Spiral High Tensile Braid", note: "أربعة أطواق من الأسلاك الفولاذية المتشابكة تتحمل الضغط الداخلي النبضي." },
        { id: 3, x: 240, y: 170, titleAr: "الغلاف المطاطي الخارجي (Abrasion Cover)", titleEn: "Synthetic Rubber Weather Cover", note: "طبقة خارجية سميكة تقاوم الزيوت والأوزون والعوامل الجوية واحتكاك الورشة." }
      ],
      render: drawHydraulicHoseSvg
    },

    // 15. PLC I/O Cards
    "INS-PLC": {
      category: "أنظمة التحكم المبرمج PLC وDCS",
      categoryKey: "instrumentation",
      standard: "IEC 61131-2 / CE / UL Listed Class I Div 2",
      materials: "لوحة إلكترونية مطبوعة متعددة الطبقات (FR-4 PCB) مع طلاء عازل (Conformal Coating)",
      operatingLife: "10 إلى 15 سنة في بيئة مكيفة",
      replacementMode: "استبدال عند عطل في القنوات، مع الاحتفاظ ببطاقات احتياطية مبرمجة",
      description: "بطاقة إدخال/إخراج معزولة بصريا (Optically Isolated I/O Card) لربط إشارات الحساسات والمشغلات مع المعالج المركزي لمنظومة PLC.",
      inspectionChecklist: [
        "فحص مؤشرات LED لكل قناة أثناء التشغيل الطبيعي.",
        "قياس حرارة البطاقة داخل خزانة التحكم (يجب ألا تتجاوز 55°C).",
        "التأكد من سلامة التأريض ونظافة موصلات اللوحة الخلفية (Backplane Bus)."
      ],
      hotspots: [
        { id: 1, x: 320, y: 85, titleAr: "مؤشرات الحالة الضوئية (Channel LEDs)", titleEn: "Channel Status Diagnostic LEDs", note: "تعطي دلالة بصرية فورية عن نشاط كل قناة وإشارات الخطأ (Fault)." },
        { id: 2, x: 320, y: 200, titleAr: "كتلة الأطراف القابلة للفصل (Terminal Block)", titleEn: "Removable Wiring Terminal Strip", note: "تسمح بتبديل البطاقة سريعا دون الحاجة لإعادة فك وترتيب الأسلاك (Hot Swap)." },
        { id: 3, x: 250, y: 30, titleAr: "ذراع التحرير والتثبيت (Ejection Lever)", titleEn: "Module Ejection & Latch", note: "يثبت البطاقة بإحكام في سكة الحامل ويمنع انفصالها بفعل الاهتزاز." }
      ],
      render: drawPlcCardSvg
    },

    // 16. Filter Cartridges
    "PMP-FLT": {
      category: "الفلاتر وأوعية الترشيح",
      categoryKey: "filters",
      standard: "ISO 16889 / ISO 2941 / API 614",
      materials: "وسط الترشيح: ألياف زجاجية مجهرية (Micro-Glass) · قلب وشبكة: 304SS",
      operatingLife: "3 إلى 6 أشهر (حسب فارق الضغط المستمر)",
      replacementMode: "استبدال فوري عند وصول فارق الضغط (Delta P) إلى 1.5 - 2.0 بار",
      description: "عنصر فلتر هيدروليكي دقيق (Beta Ratio > 200) لإزالة الجزيئات والشوائب لحماية المضخات وصمامات التحكم من التلف المبكر.",
      inspectionChecklist: [
        "مراقبة مؤشر فارق الضغط التفاضلي (Differential Pressure Gauge).",
        "فحص الحابك المطاطي السفلي للتأكد من عدم مرور الزيت غير المفلتر (Bypass).",
        "فحص قاع وعاء الفلتر بحثا عن أي برادة معدنية تدل على عطل في المضخة."
      ],
      hotspots: [
        { id: 1, x: 320, y: 170, titleAr: "وسط الترشيح الدقيق (Pleated Filter Media)", titleEn: "Pleated Micro-Glass Media", note: "طيات مكدسة تمنح مساحة ترشيح هائلة قادرة على احتجاز جسيمات حتى 5 ميكرون." },
        { id: 2, x: 320, y: 40, titleAr: "مقبض السحب والغطاء العلوي (Heavy Handle & Cap)", titleEn: "Stainless Steel Top End Cap", note: "يسهل استخراج الفلتر المشبع من وعاء الضغط بأمان ونظافة." },
        { id: 3, x: 320, y: 280, titleAr: "حلقة الختم المانعة للالتفاف (Bottom O-Ring Seal)", titleEn: "Bypass Prevention O-Ring", note: "تضمن توجيه كامل المائع عبر طبقات الترشيح دون أي تسرب جانبي." }
      ],
      render: drawFilterSvg
    },

    // 17. OpenMotor Propulsion Unit (OpenMotor-Hardware inspired)
    "MTR": {
      category: "المحركات وأنظمة الدفع الكهربائي",
      categoryKey: "electrical",
      standard: "CERN-OHL-W-2.0 / IEC 60034-1 (OpenMotor Spec CIANO_1_42 125_40)",
      materials: "الجزء الثابت: صلب سيليكوني غير موجه (N) · الملفات: نحاس عالي النقاء · الغلاف: ألومنيوم مبرد بالهواء",
      operatingLife: "30,000 إلى 50,000 ساعة تشغيل مستمر",
      replacementMode: "فحص حراري واهتزازي دوري، واستبدال المحامل كل 20,000 ساعة",
      description: "محرك كهربائي صناعي مفتوح المواصفات (OpenMotor) بملفات مركزة وتبريد هوائي مباشر (125mm قطر × 40mm طول، 42 قطب).",
      inspectionChecklist: [
        "قياس مقاومة عزل اللفائف (Megger Test > 500 MΩ @ 500VDC).",
        "فحص درجة حرارة الغلاف والملفات عبر منحنيات الأداء الحراري (/test thermal data).",
        "التحقق من سلامة محامل المحور وخلوص الفجوة الهوائية (Air Gap).",
        "فحص توازن الدوار وعزم ربط فلانشة التثبيت."
      ],
      hotspots: [
        { id: 1, x: 300, y: 112, titleAr: "لفائف الجزء الثابت النحاسية (Concentrated Stator Winding)", titleEn: "1-Layer Copper Windings", note: "ملفات نحاسية مركزة ذات كثافة تعبئة عالية لتقليل الفواقد الحرارية." },
        { id: 2, x: 300, y: 170, titleAr: "الدوار الداخلي والأقطاب المغناطيسية (Inrunner Rotor)", titleEn: "42-Pole Silicon Steel Rotor", note: "دوار داخلي من الفولاذ غير الموجه يولد عزم دوران عال عند 1900 RPM." },
        { id: 3, x: 250, y: 88, titleAr: "زعانف التبريد الهوائي (Air Cooling Fins)", titleEn: "Open-Frame Aluminum Housing", note: "تبدد الحرارة بكفاءة عالية لنظام التبريد الهوائي (Cooling Option A)." },
        { id: 4, x: 475, y: 170, titleAr: "عمود نقل الحركة والخابور (Drive Shaft & Flange)", titleEn: "Precision Machined Output Shaft", note: "ينقل قدرة 4.5 kW بسلاسة إلى المضخة أو وحدة السير الناقل." }
      ],
      render: drawOpenMotorSvg
    },

    // 18. Parametric Internal Gear Pump (Internal_Gear_Pump inspired)
    "IGP": {
      category: "المضخات الترسية البارامترية",
      categoryKey: "pumps",
      standard: "ISO 3019-2 / DIN 3960 Involute Profile (IceSL Parametric Model)",
      materials: "التروس: فولاذ مقسى CNC / نايلون هندسي للنماذج المطبوعة · الغلاف: سبيكة ألومنيوم مؤكسدة",
      operatingLife: "15,000 إلى 30,000 ساعة تشغيل حسب اللزوجة والخلوص",
      replacementMode: "فحص خلوص التروس والهلال (Crescent) كل 4,000 ساعة، واستبدال الأختام عند التفكيك",
      description: "مضخة تروس داخلية بارامترية (Z13/Z9) مصممة بالمنحنيات الالتفافية (Involute) مع حاجز هلالي لفصل غرفة السحب عن التفريغ بدقة.",
      inspectionChecklist: [
        "قياس الخلوص الجانبي والقطري بين الترس الداخلي والحلقة الخارجية (< 0.10 mm).",
        "فحص تآكل سطح الحاجز الهلالي (Crescent Seal) الملامس للأسنان.",
        "مقارنة دقة السنون المصنعة بالـ CNC أو الطباعة ثلاثية الأبعاد لتقليل خطأ التلامس.",
        "اختبار ضغط التفريغ ومعدل التدفق عند سرعات دوران مختلفة."
      ],
      hotspots: [
        { id: 1, x: 410, y: 170, titleAr: "الترس الحلقي الخارجي (Outer Ring Gear Z=13)", titleEn: "Internal Involute Ring Gear", note: "حلقة خارجية بـ 13 سناً تدور بتزامن مع الترس الداخلي لنقل المائع." },
        { id: 2, x: 348, y: 170, titleAr: "الترس القائد اللامركزي (Eccentric Pinion Z=9)", titleEn: "Driven Involute Pinion", note: "ترس داخلي لا مركزي بـ 9 أسنان، يضخ المائع بسلاسة دون نبضات ضغط عالية." },
        { id: 3, x: 245, y: 170, titleAr: "الحاجز الهلالي العازل (Crescent Divider)", titleEn: "Suction/Discharge Crescent Seal", note: "يفصل بين منطقتي السحب المنخفض والتفريغ عالي الضغط لمنع الارتداد." },
        { id: 4, x: 230, y: 46, titleAr: "فتحات السحب والتفريغ (Suction & Discharge Ports)", titleEn: "Inlet / Outlet Manifold Ports", note: "ممرات دخول وخروج المائع الهيدروليكي اللزج." }
      ],
      render: drawInternalGearPumpSvg
    },

    // 19. Modular 3030 Conveyor Belt Assembly (conveyor-belt inspired)
    "CNV": {
      category: "السيور الناقلة والوحدات المعيارية",
      categoryKey: "utilities",
      standard: "ISO 5048 / 3030 T-Slot Extrusion Modular Hardware",
      materials: "الهيكل: مقاطع ألومنيوم 3030 مغلقة · الأعمدة: فولاذ 8mm · المحامل: 688 · القطع المساعدة: مطبوعة 3D",
      operatingLife: "20,000 ساعة تشغيل مع استبدال دوري للحزام والمحامل",
      replacementMode: "فحص شد السير والمحامل شهريا واستبدال المحامل أو الوصلات عند التآكل",
      description: "وحدة سير ناقل معيارية منخفضة التكلفة مبنية على مقاطع 3030 قابلة للتفكيك والصيانة السريعة مع قائمة مواد BOM كاملة.",
      inspectionChecklist: [
        "التحقق من استقامة وشد الحزام الناقل وعدم انحرافه عن الأسطوانات.",
        "فحص محامل 688 الستة المثبتة على أعمدة الفولاذ (8mm) من أي ضجيج أو تيبس.",
        "التأكد من سلامة وصلة الفلانشة (Flange Coupler) بين محرك 37mm والأسطوانة القائدة.",
        "فحص وصلات الطاقة والبيانات (XT60 & USB-C) وحساسات المسافة."
      ],
      hotspots: [
        { id: 1, x: 320, y: 164, titleAr: "هيكل الألمنيوم المعياري (3030 Extrusion Frame)", titleEn: "Closed-Groove 3030 Profile", note: "يوفر صلابة هيكلية عالية وسهولة في التنظيف والتركيب المعياري." },
        { id: 2, x: 126, y: 146, titleAr: "أسطوانات ومحامل 688 (Rollers & 688 Bearings)", titleEn: "8mm Steel Shaft & Bearings (X6)", note: "تؤمن دوراناً سلساً منخفض الاحتكاك مع سهولة الاستبدال من المخزون." },
        { id: 3, x: 524, y: 215, titleAr: "محرك الجر وفلانشة التوصيل (37mm Motor & Coupler)", titleEn: "37mm DC Gearmotor Drive", note: "يغذي السير بالعزم المطلوب عبر ترس قائد وفلانشة ربط قياسية." },
        { id: 4, x: 320, y: 95, titleAr: "نقطة تثبيت الحساسات والتوجيه (Sensor Mount)", titleEn: "Time-of-Flight & Guide Mount", note: "حامل مخصص لحساسات تتبع القطع وضبط تمركزها على السير." }
      ],
      render: drawConveyorSvg
    },

    // 20. Standardized Metric Fastener (step.parts taxonomy inspired)
    "FST-ISO": {
      category: "المثبتات والبراغي القياسية (STEP Catalog)",
      categoryKey: "hardware",
      standard: "ISO 4762 / DIN 912 Property Class 12.9",
      materials: "فولاذ سبائكي عالي المقاومة معالج حرارياً مع طلاء أسود مانع للأكسدة",
      operatingLife: "قياسي طويل الأمد (يستبدل عند تلف الرأس السداسي أو إجهاد الخيط)",
      replacementMode: "فحص الخيط والرأس السداسي عند التفكيك وتطبيق عزم الربط المقنن",
      description: "برغي برأس أسطواني ومقبس سداسي قياسي M8x25 متوافق مع نماذج STEP القياسية في تجميعات المحركات والسيور والمضخات.",
      inspectionChecklist: [
        "مطابقة المقاس القياسي (M8 x 25 mm) وفئة المقاومة 12.9.",
        "فحص سلامة تجويف المفتاح السداسي (Hex Socket Drive).",
        "استخدام حلقة توزيع (Washer) عند الربط على هياكل الألومنيوم 3030."
      ],
      hotspots: [
        { id: 1, x: 320, y: 170, titleAr: "العمود الملولب القياسي (M8 Metric Thread)", titleEn: "ISO Metric Pitch 1.25mm", note: "تسنين دقيق يضمن توافقاً ميكانيكياً قياسياً عبر مختلف المعدات." },
        { id: 2, x: 175, y: 170, titleAr: "الرأس السداسي (Hex Socket Head)", titleEn: "ISO 4762 Cap Head", note: "يتحمل عزوم ربط عالية في المساحات الميكانيكية الضيقة." },
        { id: 3, x: 220, y: 170, titleAr: "حلقة التوزيع (Hardened Washer)", titleEn: "Load Distribution Washer", note: "تحمي أسطح الفلانشات ومقاطع الألمنيوم من التآكل." }
      ],
      render: drawFastenersSvg
    }
  };

  // Decode structured engineering part codes (inspired by OpenMotor naming & step.parts taxonomy)
  function decodePartCode(item) {
    if (!item) return [];
    const code = String(item.code || "").toUpperCase();
    const ref = String(item.technicalReference || "").toUpperCase();

    if (code.startsWith("MTR") || ref.includes("CIANO")) {
      return [
        { code: "C", label: "اللف (Winding)", value: "Concentrated (مركز)" },
        { code: "I", label: "الدوار (Rotor)", value: "Inrunner (داخلي)" },
        { code: "A", label: "التبريد (Cooling)", value: "Air Cooled (هوائي)" },
        { code: "N", label: "الفولاذ (Steel)", value: "Non-Oriented Silicon" },
        { code: "O / 1_42", label: "الهيكل والأقطاب", value: "Open Frame · 1 Layer · 42 Poles" },
        { code: "125_40", label: "الأبعاد (mm)", value: "Stator Ø125 mm × L40 mm" }
      ];
    }

    const parts = code.split("-").filter(Boolean);
    if (parts.length >= 2) {
      const sysMap = {
        PMP: "المضخات والهيدروليك",
        CMP: "الضواغط والتوربينات",
        ELC: "الطاقة والكهرباء",
        INS: "التحكم والقياس الآلي",
        SFT: "السلامة الصناعية",
        UTL: "المعدات المساعدة",
        GEN: "المواد واللوازم العامة",
        MTR: "المحركات والدفع الكهربائي",
        IGP: "المضخات الترسية البارامترية",
        CNV: "السيور الناقلة المعيارية",
        FST: "المثبتات القياسية (ISO)"
      };
      const segments = [
        { code: parts[0], label: "رمز المنظومة (System)", value: sysMap[parts[0]] || item.system || parts[0] }
      ];
      if (parts[1]) segments.push({ code: parts[1], label: "العائلة الفنية (Family)", value: item.family || parts[1] });
      if (parts[2]) segments.push({ code: parts[2], label: "المقاس / التسلسل (Spec ID)", value: parts[2] });
      return segments;
    }
    return [];
  }

  // Main lookup function for part specifications and schematics
  function getPartSchematicData(item) {
    if (!item) return null;
    const code = (item.code || "").toUpperCase();

    // Check specific prefix matches (longest prefix first so FST-ISO matches before FST, PMP-SEAL before PMP)
    const sortedPrefixes = Object.keys(SCHEMATIC_DATABASE).sort((a, b) => b.length - a.length);
    for (const prefix of sortedPrefixes) {
      if (code.startsWith(prefix)) {
        return {
          ...SCHEMATIC_DATABASE[prefix],
          item
        };
      }
    }

    // Secondary heuristic by category or name
    const catKey = detectCategoryKey(item);
    if (catKey === "seals") return { ...SCHEMATIC_DATABASE["PMP-SEAL"], item };
    if (catKey === "bearings") return { ...SCHEMATIC_DATABASE["PMP-BRG"], item };
    if (catKey === "valves") return { ...SCHEMATIC_DATABASE["INS-CV"], item };
    if (catKey === "compressors") return { ...SCHEMATIC_DATABASE["CMP"], item };
    if (catKey === "electrical") return { ...SCHEMATIC_DATABASE["ELC-BRK"], item };
    if (catKey === "instrumentation") return { ...SCHEMATIC_DATABASE["INS-PRS"], item };
    if (catKey === "safety") return { ...SCHEMATIC_DATABASE["SFT-SCV"], item };
    if (catKey === "hardware") return { ...SCHEMATIC_DATABASE["GEN-FST"], item };
    if (catKey === "filters") return { ...SCHEMATIC_DATABASE["PMP-FLT"], item };
    if (catKey === "utilities") return { ...SCHEMATIC_DATABASE["CNV"], item };
    if (catKey === "it_services") {
      return {
        category: "الخدمات وتقنية المعلومات",
        categoryKey: "it_services",
        standard: "ISO 9001 / SLA Operational Asset Standard",
        materials: "تجهيزات ومستهلكات تشغيلية معتمدة حسب قطاع المؤسسة",
        operatingLife: "1 إلى 5 سنوات حسب كثافة الاستهلاك",
        replacementMode: "مراجعة شهرية وتحديث حسب نقطة إعادة الطلب",
        description: item.note || "عنصر مخزون تشغيلي مخصص لدعم استمرارية الخدمات والمكاتب.",
        inspectionChecklist: [
          "التحقق من سلامة التغليف وتاريخ الصلاحية أو الضمان.",
          "مقارنة الرصيد الفعلي في الجرد الشهري مع نقطة إعادة الطلب."
        ],
        hotspots: [
          { id: 1, x: 320, y: 140, titleAr: "وحدة التشغيل الرئيسية", titleEn: "Primary Unit", note: "التأكد من جاهزية العنصر للاستخدام المباشر." },
          { id: 2, x: 260, y: 220, titleAr: "بطاقة التعريف والمواصفة", titleEn: "Asset Tag", note: "ترقيم المخزون لتتبع حركة الصرف والاستلام." }
        ],
        render: drawGenericEquipmentSvg,
        item
      };
    }

    // Default to pump schematic
    return {
      ...SCHEMATIC_DATABASE["PMP"],
      item
    };
  }

  // Render illustration SVG for any part with hotspots
  function renderPartIllustration(item, options = {}) {
    const data = getPartSchematicData(item);
    if (!data) return drawGenericEquipmentSvg([], item.arabicName);

    const renderFn = data.render || drawPumpSvg;
    return renderFn(data.hotspots || []);
  }

  // Export to global scope
  window.SmartStockDrawings = {
    PART_CATEGORIES,
    detectCategoryKey,
    getPartSchematicData,
    renderPartIllustration,
    decodePartCode,
    SCHEMATIC_DATABASE
  };

})(window);
