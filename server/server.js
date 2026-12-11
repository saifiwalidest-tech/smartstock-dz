const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DEFAULT_STORE_FILE = path.join(ROOT, "database", "runtime-store.json");

const SUPPLIERS = [
  { id: "SUP-001", name: "Siemens", country: "Germany", leadTimeDays: 28, reliabilityScore: 91 },
  { id: "SUP-002", name: "Baker Hughes", country: "USA", leadTimeDays: 35, reliabilityScore: 87 },
  { id: "SUP-003", name: "Schlumberger", country: "France", leadTimeDays: 32, reliabilityScore: 89 },
  { id: "SUP-004", name: "Local Maintenance Workshop", country: "Algeria", leadTimeDays: 10, reliabilityScore: 82 }
];

const ROLES = [
  { code: "SUPPLY_OFFICER", label: "قسم التموين", permissions: ["purchase:create", "supplier:read", "workflow:request"] },
  { code: "SUPPLY_CHAIN_MANAGER", label: "مصلحة إدارة سلسلة التوريد", permissions: ["purchase:approve", "analytics:read", "workflow:approve"] },
  { code: "INVENTORY_MANAGER", label: "قسم إدارة المخزون", permissions: ["stock:update", "alerts:resolve", "excel:import"] },
  { code: "MECHANICAL_TECHNICIAN", label: "تقني الميكانيك الصناعية", permissions: ["maintenance:use", "parts:read", "cad:inspect"] },
  { code: "ELECTRICAL_TECHNICIAN", label: "تقني الكهرباء", permissions: ["maintenance:use", "parts:read", "cad:inspect"] },
  { code: "APPROVAL_MANAGER", label: "مصلحة الموافقات", permissions: ["workflow:approve", "documents:check"] },
  { code: "ADMIN", label: "مدير النظام", permissions: ["*"] }
];

const SEED_PARTS = [
  {
    id: "P-001",
    code: "PMP-SEAL-001",
    name: "Mechanical seals kit",
    arabicName: "أطقم أختام ميكانيكية للمضخات الحرجة",
    system: "المضخات",
    category: "المضخات",
    family: "cartridge-mechanical-seal",
    type: "Cartridge Mechanical Seal",
    manufacturer: "Baker Hughes",
    supplierId: "SUP-002",
    technicalReference: "BH-HP-900",
    standard: "API 682 4th Ed. / ISO 21049",
    tags: ["rotating-equipment", "api-682", "sealing", "high-pressure"],
    attributes: { shaftDiameterMm: 50, maxPressureBar: 40, maxTempC: 200, faceMaterial: "SiC / TC" },
    stockType: "SAFETY_STOCK",
    vedClass: "VITAL",
    currentStock: 96,
    safetyStock: 15,
    minStock: 10,
    unitPrice: 450000,
    annualConsumptionQty: 20,
    averageLeadTimeDays: 21,
    locationCode: "BIS-WH-A1"
  },
  {
    id: "P-002",
    code: "PMP-BRG-003",
    name: "Deep groove ball bearing set",
    arabicName: "رولمان بلي للمضخات والمحركات المقترنة",
    system: "المضخات",
    category: "المضخات",
    family: "deep-groove-ball-bearing",
    type: "6310-2Z/C3 Bearing",
    manufacturer: "Siemens",
    supplierId: "SUP-001",
    technicalReference: "SKF-6310-C3",
    standard: "ISO 281 / DIN 625",
    tags: ["bearing", "rotating-equipment", "c3-clearance"],
    attributes: { boreMm: 50, outerDiameterMm: 110, widthMm: 27, l10hHours: 35000 },
    stockType: "SAFETY_STOCK",
    vedClass: "VITAL",
    currentStock: 80,
    safetyStock: 25,
    minStock: 15,
    unitPrice: 125000,
    annualConsumptionQty: 55,
    averageLeadTimeDays: 24,
    locationCode: "BIS-WH-A3"
  },
  {
    id: "P-003",
    code: "INS-PRS-021",
    name: "Smart pressure transmitter",
    arabicName: "أجهزة إرسال ضغط احتياطية",
    system: "التحكم والقياس",
    category: "التحكم والقياس",
    family: "pressure-transmitter",
    type: "HART Pressure Transmitter",
    manufacturer: "Schlumberger",
    supplierId: "SUP-003",
    technicalReference: "SLB-PS-14",
    standard: "ATEX II 1/2 G Ex d IIC T6",
    tags: ["instrumentation", "hart", "atex", "sil-2"],
    attributes: { rangeBar: "0-100", outputSignal: "4-20mA HART", accuracyPct: 0.04, ipRating: "IP67" },
    stockType: "MATERIALS_SUPPLIES",
    vedClass: "VITAL",
    currentStock: 38,
    safetyStock: 20,
    minStock: 12,
    unitPrice: 128000,
    annualConsumptionQty: 44,
    averageLeadTimeDays: 25,
    locationCode: "BIS-WH-B2"
  },
  {
    id: "P-004",
    code: "ELC-BRK-015",
    name: "Main circuit breaker LV/MV",
    arabicName: "قواطع رئيسية LV/MV مع trip units",
    system: "الطاقة الكهربائية",
    category: "الطاقة الكهربائية",
    family: "moulded-case-circuit-breaker",
    type: "MCCB Trip Unit",
    manufacturer: "Siemens",
    supplierId: "SUP-001",
    technicalReference: "SIE-3VA2-630",
    standard: "IEC 60947-2",
    tags: ["electrical", "protection", "switchgear"],
    attributes: { ratedCurrentA: 630, breakingCapacityKa: 55, poles: 3, tripUnit: "ETU350 LSI" },
    stockType: "SAFETY_STOCK",
    vedClass: "VITAL",
    currentStock: 7,
    safetyStock: 3,
    minStock: 2,
    unitPrice: 620000,
    annualConsumptionQty: 9,
    averageLeadTimeDays: 45,
    locationCode: "BIS-WH-C1"
  },
  {
    id: "P-005",
    code: "INS-PLC-024",
    name: "PLC I/O module card",
    arabicName: "بطاقات I/O لوحدات PLC وDCS",
    system: "التحكم والقياس",
    category: "التحكم والقياس",
    family: "plc-io-module",
    type: "Isolated Digital/Analog I/O",
    manufacturer: "Siemens",
    supplierId: "SUP-001",
    technicalReference: "SIE-PLC-024",
    standard: "IEC 61131-2",
    tags: ["automation", "plc", "dcs", "hot-swap"],
    attributes: { channels: 16, voltageDc: 24, isolationKv: 1.5, operatingTempC: "0-60" },
    stockType: "WORK_IN_PROGRESS",
    vedClass: "VITAL",
    currentStock: 5,
    safetyStock: 4,
    minStock: 2,
    unitPrice: 410000,
    annualConsumptionQty: 11,
    averageLeadTimeDays: 60,
    locationCode: "BIS-WH-D1"
  },
  {
    id: "P-006",
    code: "MTR-CIANO-125",
    name: "OpenMotor Propulsion Unit CIANO_1_42 125_40",
    arabicName: "محرك كهربائي صناعي مفتوح المواصفات (OpenMotor)",
    system: "الطاقة الكهربائية",
    category: "الطاقة الكهربائية",
    family: "brushless-industrial-motor",
    type: "OpenMotor CIANO_1_42",
    manufacturer: "OpenMotor Hardware",
    supplierId: "SUP-001",
    technicalReference: "CIANO_1_42 125_40",
    standard: "CERN-OHL-W-2.0 / IEC 60034",
    tags: ["motor", "step-ready", "open-hardware", "propulsion", "air-cooled"],
    attributes: {
      powerKw: 4.5,
      rpm: 1900,
      voltageV: 75,
      weightKg: 2.2,
      statorDiameterMm: 125,
      statorLengthMm: 40,
      poles: 42,
      cooling: "Air (A)"
    },
    stockType: "SAFETY_STOCK",
    vedClass: "VITAL",
    currentStock: 6,
    safetyStock: 4,
    minStock: 2,
    unitPrice: 285000,
    annualConsumptionQty: 12,
    averageLeadTimeDays: 30,
    locationCode: "BIS-WH-E2",
    bom: [
      { code: "PMP-BRG-003", name: "محامل محور الدوران (Rotor Bearings)", qty: 2, unit: "piece", sourcing: "OEM" },
      { code: "FST-ISO4762-M8", name: "براغي تثبيت سداسية ISO 4762 M8x25", qty: 8, unit: "piece", sourcing: "COTS" },
      { code: "ELC-CON-016", name: "كونتاكتور تشغيل وحماية حرارية", qty: 1, unit: "piece", sourcing: "OEM" }
    ]
  },
  {
    id: "P-007",
    code: "IGP-PRM-042",
    name: "Parametric Internal Gear Pump (Gerotor/Crescent)",
    arabicName: "مضخة تروس داخلية بارامترية (Internal Gear Pump)",
    system: "المضخات",
    category: "المضخات",
    family: "internal-gear-pump",
    type: "Involute Internal Gear Pump",
    manufacturer: "Deggendorf CAD / Local CNC",
    supplierId: "SUP-004",
    technicalReference: "IGP-ICESL-Z13-Z9",
    standard: "ISO 3019-2 / DIN 3960 Involute",
    tags: ["gear-pump", "parametric", "cnc-3dprint", "hydraulic", "step-ready"],
    attributes: {
      outerRotorTeeth: 13,
      innerPinionTeeth: 9,
      moduleMm: 2.5,
      clearanceMm: 0.08,
      displacementCcRev: 18.4,
      fabrication: "CNC Steel / Additive Nylon Prototype"
    },
    stockType: "SAFETY_STOCK",
    vedClass: "ESSENTIAL",
    currentStock: 14,
    safetyStock: 5,
    minStock: 3,
    unitPrice: 165000,
    annualConsumptionQty: 18,
    averageLeadTimeDays: 18,
    locationCode: "BIS-WH-A4",
    bom: [
      { code: "PMP-SEAL-001", name: "ختم عمود المضخة الميكانيكي", qty: 1, unit: "set", sourcing: "OEM" },
      { code: "PMP-BRG-003", name: "محامل التروس والعمود", qty: 2, unit: "piece", sourcing: "OEM" },
      { code: "FST-ISO4762-M8", name: "براغي غلاف المضخة M8x25", qty: 6, unit: "piece", sourcing: "COTS" }
    ]
  },
  {
    id: "P-008",
    code: "CNV-MOD-041",
    name: "Modular 3030 Conveyor Belt Assembly",
    arabicName: "وحدة سير ناقل معياري 3030 للأتمتة والفرز",
    system: "المعدات المساعدة",
    category: "المعدات المساعدة",
    family: "modular-conveyor-belt",
    type: "3030 Extrusion Conveyor",
    manufacturer: "Kaikaku Modular / Workshop",
    supplierId: "SUP-004",
    technicalReference: "KAIKAKU-CNV-V01",
    standard: "ISO 5048 / 3030 T-Slot",
    tags: ["conveyor", "assembly", "bom-tracked", "3030-extrusion", "step-ready"],
    attributes: {
      frameProfile: "3030 Closed Groove Extrusion",
      driveMotor: "37mm DC Gearmotor",
      rollerShaftMm: 8,
      bearingsCount: 6,
      powerConnector: "XT60 + USB-C"
    },
    stockType: "WORK_IN_PROGRESS",
    vedClass: "ESSENTIAL",
    currentStock: 4,
    safetyStock: 2,
    minStock: 1,
    unitPrice: 195000,
    annualConsumptionQty: 10,
    averageLeadTimeDays: 14,
    locationCode: "BIS-WH-U1",
    bom: [
      { code: "PMP-BRG-003", name: "محامل الأسطوانات (688 / Roller Bearings)", qty: 6, unit: "piece", sourcing: "COTS" },
      { code: "PMP-CPL-007", name: "وصلة فلانشة الترس الدافع (Flange Coupler)", qty: 1, unit: "piece", sourcing: "COTS" },
      { code: "FST-ISO4762-M8", name: "مثبتات هيكل 3030 (Assorted Fasteners)", qty: 12, unit: "piece", sourcing: "COTS" }
    ]
  },
  {
    id: "P-009",
    code: "FST-ISO4762-M8",
    name: "ISO 4762 Socket Head Cap Screw M8 x 25",
    arabicName: "براغي سداسية عالية المقاومة ISO 4762 M8x25",
    system: "مواد عامة",
    category: "مواد عامة",
    family: "socket-head-cap-screw",
    type: "Metric Fastener Class 12.9",
    manufacturer: "Standard ISO / Local",
    supplierId: "SUP-004",
    technicalReference: "ISO-4762-M8x25-12.9",
    standard: "ISO 4762 / DIN 912",
    tags: ["fastener", "screw", "metric", "step-ready"],
    attributes: { thread: "M8", lengthMm: 25, driveStyle: "hex-socket", propertyClass: "12.9" },
    stockType: "MATERIALS_SUPPLIES",
    vedClass: "DESIRABLE",
    currentStock: 420,
    safetyStock: 120,
    minStock: 80,
    unitPrice: 1800,
    annualConsumptionQty: 600,
    averageLeadTimeDays: 7,
    locationCode: "BIS-WH-G2"
  }
];

const WORKFLOW_STAGES = ["REQUESTED", "DOCUMENT_CHECK", "APPROVED", "ORDERED", "RECEIVED"];

function loadStore(storeFile) {
  try {
    if (fs.existsSync(storeFile)) {
      const parsed = JSON.parse(fs.readFileSync(storeFile, "utf8"));
      if (parsed && Array.isArray(parsed.parts)) {
        return {
          parts: parsed.parts,
          workflows: Array.isArray(parsed.workflows) ? parsed.workflows : [],
          movements: Array.isArray(parsed.movements) ? parsed.movements : []
        };
      }
    }
  } catch (err) {
    console.warn("Store read fallback:", err.message);
  }
  return {
    parts: SEED_PARTS.map((p) => ({ ...p })),
    workflows: [
      {
        id: "WF-1001",
        partCode: "ELC-BRK-015",
        partName: "قواطع رئيسية LV/MV مع trip units",
        quantity: 4,
        estimatedCost: 2480000,
        supplierId: "SUP-001",
        status: "DOCUMENT_CHECK",
        requestedBy: "SUPPLY_OFFICER",
        notes: "رصيد قريب من نقطة الطلب مع طول فترة التوريد (45 يوم).",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "WF-1002",
        partCode: "INS-PLC-024",
        partName: "بطاقات I/O لوحدات PLC وDCS",
        quantity: 5,
        estimatedCost: 2050000,
        supplierId: "SUP-001",
        status: "REQUESTED",
        requestedBy: "SUPPLY_OFFICER",
        notes: "قطعة A-V حرجة لمنظومة التحكم — توصية AI بإطلاق الطلب مبكراً.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    movements: []
  };
}

function saveStore(storeFile, state) {
  try {
    fs.mkdirSync(path.dirname(storeFile), { recursive: true });
    fs.writeFileSync(storeFile, JSON.stringify(state, null, 2), "utf8");
  } catch (err) {
    console.warn("Could not persist store:", err.message);
  }
}

function round(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function getRiskColor(abcClass, vedClass) {
  if (abcClass === "A" && vedClass === "VITAL") return "RED";
  if (abcClass === "A" || vedClass === "VITAL") return "ORANGE";
  if (abcClass === "B" || vedClass === "ESSENTIAL") return "YELLOW";
  return "GREEN";
}

function classifyAbcVed(parts) {
  const enriched = parts
    .map((part) => ({
      ...part,
      annualConsumptionValue: (Number(part.annualConsumptionQty) || 0) * (Number(part.unitPrice) || 0)
    }))
    .sort((a, b) => b.annualConsumptionValue - a.annualConsumptionValue);

  const totalValue = enriched.reduce((sum, part) => sum + part.annualConsumptionValue, 0);
  let cumulativePercent = 0;

  return enriched.map((part) => {
    const contributionPercent = totalValue === 0 ? 0 : (part.annualConsumptionValue / totalValue) * 100;
    cumulativePercent += contributionPercent;

    let abcClass = "C";
    if (cumulativePercent <= 80) abcClass = "A";
    else if (cumulativePercent <= 95) abcClass = "B";

    const vedLetter = part.vedClass === "VITAL" ? "V" : part.vedClass === "ESSENTIAL" ? "E" : "D";
    const matrixClass = `${abcClass}-${vedLetter}`;

    return {
      ...part,
      abcClass,
      contributionPercent: round(contributionPercent),
      cumulativePercent: round(cumulativePercent),
      matrixClass,
      riskColor: getRiskColor(abcClass, part.vedClass)
    };
  });
}

function getAlertLevel(currentStock, reorderPoint, vedClass) {
  if (currentStock <= reorderPoint * 0.5 && vedClass === "VITAL") return "CRITICAL";
  if (currentStock <= reorderPoint) return "HIGH";
  if (currentStock <= reorderPoint * 1.25) return "MEDIUM";
  return "LOW";
}

function predictReorderPoint(part, transportRiskFactor) {
  const factor = Number(transportRiskFactor) || (part.vedClass === "VITAL" ? 1.25 : 1.15);
  const averageDailyDemand = (Number(part.annualConsumptionQty) || 0) / 365;
  const adjustedLeadTime = (Number(part.averageLeadTimeDays) || 21) * factor;
  const reorderPoint = Math.ceil(averageDailyDemand * adjustedLeadTime + (Number(part.safetyStock) || 0));
  const daysUntilStockout = averageDailyDemand === 0 ? 999 : Math.floor((Number(part.currentStock) || 0) / averageDailyDemand);
  const alertLevel = getAlertLevel(part.currentStock, reorderPoint, part.vedClass);

  return {
    partCode: part.code,
    partName: part.name,
    predictedDailyDemand: round(averageDailyDemand),
    leadTimeDays: part.averageLeadTimeDays,
    transportRiskFactor: factor,
    adjustedLeadTime: round(adjustedLeadTime),
    safetyStock: part.safetyStock,
    currentStock: part.currentStock,
    recommendedReorderPoint: reorderPoint,
    daysUntilStockout,
    alertLevel,
    alertMessage:
      part.currentStock <= reorderPoint
        ? "المخزون الحالي أقل من نقطة إعادة الطلب. يجب إطلاق طلب شراء جديد."
        : "المخزون الحالي فوق نقطة إعادة الطلب."
  };
}

function buildMatrix(classified) {
  const cells = ["A-V", "A-E", "A-D", "B-V", "B-E", "B-D", "C-V", "C-E", "C-D"];
  return cells.map((cell) => ({
    cell,
    count: classified.filter((part) => part.matrixClass === cell).length,
    parts: classified.filter((part) => part.matrixClass === cell).map((part) => part.code)
  }));
}

function computeBomReadiness(part, allParts) {
  if (!Array.isArray(part.bom) || part.bom.length === 0) return null;
  const items = part.bom.map((entry) => {
    const child = allParts.find((p) => p.code === entry.code);
    const available = child ? Number(child.currentStock || 0) : 0;
    const req = Number(entry.qty || 1);
    const maxAssemblies = req > 0 ? Math.floor(available / req) : 0;
    return {
      ...entry,
      availableStock: available,
      possibleAssemblies: maxAssemblies,
      shortage: Math.max(0, req - available),
      status: available >= req ? "READY" : "SHORTAGE"
    };
  });
  const maxBuildable = items.length ? Math.min(...items.map((i) => i.possibleAssemblies)) : 0;
  return {
    maxBuildableAssemblies: maxBuildable,
    bottleneck: items.find((i) => i.possibleAssemblies === maxBuildable) || null,
    items
  };
}

function generateStepContent(part) {
  const safeName = String(part.name || part.code).replace(/['"]/g, "");
  const attrs = part.attributes || {};
  const len = Number(attrs.lengthMm || attrs.statorLengthMm || 80);
  const dia = Number(attrs.outerDiameterMm || attrs.statorDiameterMm || attrs.boreMm || 50);
  const half = round(dia / 2);
  const nowIso = new Date().toISOString().slice(0, 19);

  return [
    "ISO-10303-21;",
    "HEADER;",
    `FILE_DESCRIPTION(('SAIFIDRIDI STOCK DZ Parametric CAD Exchange','${safeName} (${part.code})'),'2;1');`,
    `FILE_NAME('${part.code}.step','${nowIso}',('SAIFIDRIDI STOCK DZ Engineering'),('SAIFIDRIDI STOCK DZ'),'CAD Exporter 2.0','SAIFIDRIDI STOCK DZ','');`,
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
    "ENDSEC;",
    "DATA;",
    `#10=APPLICATION_CONTEXT('core data for automotive mechanical design processes');`,
    `#20=PRODUCT_DEFINITION_CONTEXT('part definition',#10,'design');`,
    `#30=PRODUCT('${part.code}','${safeName}','Standard: ${part.standard || "OEM"}',(#40));`,
    `#40=PRODUCT_CONTEXT('',#10,'mechanical');`,
    `#50=PRODUCT_DEFINITION_FORMATION('1.0','',#30);`,
    `#60=PRODUCT_DEFINITION('design','',#50,#20);`,
    `#70=CARTESIAN_POINT('Origin',(0.0,0.0,0.0));`,
    `#71=CARTESIAN_POINT('BBoxMin',(-${half},-${half},0.0));`,
    `#72=CARTESIAN_POINT('BBoxMax',(${half},${half},${len}.0));`,
    `#80=DIRECTION('Z_Axis',(0.0,0.0,1.0));`,
    `#81=DIRECTION('X_Axis',(1.0,0.0,0.0));`,
    `#90=AXIS2_PLACEMENT_3D('MainAxis',#70,#80,#81);`,
    `#100=CYLINDRICAL_SURFACE('EnvelopeRef',#90,${half});`,
    "ENDSEC;",
    "END-ISO-10303-21;"
  ].join("\n");
}

function buildOpenApiSpec() {
  return {
    openapi: "3.0.3",
    info: {
      title: "SAIFIDRIDI STOCK DZ Industrial Inventory & CAD Catalog API",
      version: "2.0.0",
      description: "ABC-VED classification, reorder prediction, BOM readiness, purchase workflows, and STEP CAD export."
    },
    paths: {
      "/api/health": { get: { summary: "Service health and record counts" } },
      "/api/dashboard": { get: { summary: "Full KPI, ABC-VED matrix, and reorder alerts" } },
      "/api/parts": {
        get: { summary: "Search and filter parts by q, category, family, tag, ved, or matrix" },
        post: { summary: "Create or update an industrial spare part" }
      },
      "/api/parts/{code}": { get: { summary: "Get detailed part specs, prediction, and BOM readiness" } },
      "/api/parts/{code}/step": { get: { summary: "Download ISO-10303-21 STEP CAD exchange file" } },
      "/api/parts/{code}/stock": { patch: { summary: "Adjust stock via RECEIPT, MAINTENANCE_USE, or ADJUSTMENT" } },
      "/api/workflows": {
        get: { summary: "List purchase approval workflows" },
        post: { summary: "Create a new purchase requisition workflow" }
      },
      "/api/workflows/{id}/advance": { patch: { summary: "Advance or reject a workflow stage" } },
      "/api/predict": { get: { summary: "Compute reorder points with configurable transportRiskFactor" } },
      "/api/report": { get: { summary: "Generate executive inventory efficiency report" } },
      "/api/voice/config": { get: { summary: "Get huggingface/speech-to-speech Realtime WebSocket config and tools" } },
      "/api/voice/tool": { post: { summary: "Execute a Realtime voice tool against SmartStock DZ and ArabAgriTrade" } }
    }
  };
}

const VOICE_TOOLS_SCHEMA = [
  {
    type: "function",
    name: "smartstock_get_dashboard",
    description: "الحصول على مؤشرات لوحة القيادة لقيمة المخزون ونسبة الراكد والتنبيهات الحرجة في SmartStock DZ.",
    parameters: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    type: "function",
    name: "smartstock_search_parts",
    description: "البحث عن قطع الغيار أو المواد في SmartStock DZ بالاسم أو الرمز أو تصنيف VED.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        ved: { type: "string", enum: ["VITAL", "ESSENTIAL", "DESIRABLE"] }
      },
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "smartstock_get_part",
    description: "جلب التفاصيل الفنية والتنبؤ بنقطة إعادة الطلب وجاهزية BOM لقطعة محددة.",
    parameters: {
      type: "object",
      properties: { code: { type: "string" } },
      required: ["code"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "smartstock_adjust_stock",
    description: "تعديل رصيد المخزون لقطعة محددة (استلام RECEIPT أو صرف صيانة MAINTENANCE_USE أو تسوية ADJUSTMENT).",
    parameters: {
      type: "object",
      properties: {
        code: { type: "string" },
        movement_type: { type: "string", enum: ["RECEIPT", "MAINTENANCE_USE", "ADJUSTMENT"] },
        quantity: { type: "number" },
        notes: { type: "string" }
      },
      required: ["code", "movement_type", "quantity"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "smartstock_create_workflow",
    description: "إنشاء طلب شراء رسمي جديد في مسار الموافقات لقطعة غيار.",
    parameters: {
      type: "object",
      properties: {
        part_code: { type: "string" },
        quantity: { type: "integer", minimum: 1 },
        notes: { type: "string" }
      },
      required: ["part_code", "quantity"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "agri_market_prices",
    description: "الاستعلام عن أسعار السلع الزراعية العربية وأسواق التصدير في منصة ArabAgriTrade (agri2026).",
    parameters: {
      type: "object",
      properties: {
        commodity: { type: "string", enum: ["dates", "olive_oil", "citrus", "potatoes", "all"] }
      },
      required: ["commodity"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "agri_gafta_and_logistics",
    description: "الحصول على شروط GAFTA (0% رسوم) وممرات الشحن المبرد ونظام الضمان Escrow من ArabAgriTrade.",
    parameters: {
      type: "object",
      properties: {
        topic: { type: "string", enum: ["gafta", "cold_chain", "escrow"] }
      },
      required: ["topic"],
      additionalProperties: false
    }
  }
];

const AGRI_DATA = {
  dates: {
    commodity: "تمور دقلة نور الجزائرية",
    markets: [
      { market: "الإمارات (دبي)", priceUsdPerTon: "2750-2900", note: "هامش ربحي يتجاوز 20% مقارنة بأسعار بسكرة" },
      { market: "المملكة العربية السعودية", priceUsdPerTon: "2600", note: "طلب مرتفع لموسم الضيافة" }
    ],
    corridor: "شحن بحري مبرد 40 قدم (+4°C) من ميناء الجزائر/جنجن إلى جبل علي (12-14 يوماً)"
  },
  olive_oil: {
    commodity: "زيت زيتون بكر ممتاز",
    markets: [
      { origin: "تونس (صفاقس وقبلي)", priceUsdPerTon: "7400-7800", note: "الشملالي والشيشي العضوي حموضة < 0.28%" },
      { origin: "الجزائر (تيزي وزو وبجاية)", priceUsdPerTon: "7200", note: "فليكسي تانك معفى جمركياً (GAFTA)" },
      { origin: "المغرب (سهل مكناس)", priceUsdPerTon: "7550", note: "البيشولين المعصور على البارد" }
    ]
  },
  citrus: {
    commodity: "الموالح والبرتقال",
    corridor: "ميناء دمياط / الإسكندرية -> ميناء جدة الإسلامي (3-4 أيام إبحار)",
    packaging: "كرتون تلسكوبي 15 كغ مهوى على طبالي ISPM-15 (+3°C إلى +5°C)"
  },
  potatoes: {
    commodity: "البطاطس",
    note: "بورصة الأسعار الزراعية العربية للمقارنة بين مصر والجزائر والمغرب والسعودية مع شحن مبرد (+4°C إلى +6°C)."
  }
};

function sendJson(response, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  response.end(body);
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error("Payload too large"));
      }
    });
    request.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
  });
}

function serveStatic(response, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  const publicPrefix = PUBLIC_DIR.endsWith(path.sep) ? PUBLIC_DIR : `${PUBLIC_DIR}${path.sep}`;

  if (resolved !== PUBLIC_DIR && !resolved.startsWith(publicPrefix)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(resolved, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentTypes = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".csv": "text/csv; charset=utf-8",
      ".svg": "image/svg+xml; charset=utf-8",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".step": "application/step; charset=utf-8",
      ".stp": "application/step; charset=utf-8",
      ".glb": "model/gltf-binary",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
      ".txt": "text/plain; charset=utf-8"
    };

    response.writeHead(200, { "Content-Type": contentTypes[ext] || "application/octet-stream" });
    response.end(content);
  });
}

function createAppServer(options = {}) {
  const storeFile = options.storeFile || process.env.STORE_FILE || DEFAULT_STORE_FILE;
  const store = loadStore(storeFile);

  function buildDashboardPayload() {
    const classified = classifyAbcVed(store.parts);
    const predictions = classified.map((part) => predictReorderPoint(part));
    const totalInventoryValue = classified.reduce((sum, part) => sum + part.currentStock * part.unitPrice, 0);
    const stagnantValue = classified
      .filter((part) => part.abcClass === "C" && part.vedClass === "DESIRABLE")
      .reduce((sum, part) => sum + part.currentStock * part.unitPrice, 0);
    const stagnantRatio = totalInventoryValue === 0 ? 0 : (stagnantValue / totalInventoryValue) * 100;

    return {
      kpis: {
        partsCount: classified.length,
        suppliersCount: SUPPLIERS.length,
        totalInventoryValue,
        stagnantRatio: round(stagnantRatio),
        highAlerts: predictions.filter((item) => ["HIGH", "CRITICAL"].includes(item.alertLevel)).length
      },
      matrix: buildMatrix(classified),
      classified,
      predictions,
      workflows: store.workflows
    };
  }

  return http.createServer(async (request, response) => {
    const hostHeader = request.headers.host || `localhost:${PORT}`;
    const url = new URL(request.url, `http://${hostHeader}`);
    const pathname = url.pathname;

    try {
      if (request.method === "OPTIONS" && pathname.startsWith("/api/")) {
        response.writeHead(204, {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        });
        return response.end();
      }

      if (pathname === "/api/health" && request.method === "GET") {
        return sendJson(response, 200, {
          status: "ok",
          service: "SAIFIDRIDI STOCK DZ",
          version: "2.0.0",
          partsCount: store.parts.length,
          workflowsCount: store.workflows.length
        });
      }

      if (pathname === "/api/openapi.json" && request.method === "GET") {
        return sendJson(response, 200, buildOpenApiSpec());
      }

      if (pathname === "/api/catalog/schema" && request.method === "GET") {
        return sendJson(response, 200, {
          requiredFields: ["code", "name", "vedClass", "unitPrice"],
          vedClasses: ["VITAL", "ESSENTIAL", "DESIRABLE"],
          workflowStages: WORKFLOW_STAGES,
          families: [...new Set(store.parts.map((p) => p.family).filter(Boolean))],
          standards: [...new Set(store.parts.map((p) => p.standard).filter(Boolean))]
        });
      }

      if (pathname === "/api/suppliers" && request.method === "GET") {
        return sendJson(response, 200, SUPPLIERS);
      }

      if (pathname === "/api/roles" && request.method === "GET") {
        return sendJson(response, 200, ROLES);
      }

      if (pathname === "/api/parts" && request.method === "GET") {
        let items = classifyAbcVed(store.parts);
        const q = (url.searchParams.get("q") || "").trim().toLowerCase();
        const category = (url.searchParams.get("category") || "").trim().toLowerCase();
        const family = (url.searchParams.get("family") || "").trim().toLowerCase();
        const tag = (url.searchParams.get("tag") || "").trim().toLowerCase();
        const ved = (url.searchParams.get("ved") || "").trim().toUpperCase();
        const matrix = (url.searchParams.get("matrix") || "").trim().toUpperCase();

        if (q) {
          items = items.filter((p) =>
            `${p.code} ${p.name} ${p.arabicName || ""} ${p.system || ""} ${p.family || ""} ${p.standard || ""} ${(p.tags || []).join(" ")}`
              .toLowerCase()
              .includes(q)
          );
        }
        if (category) items = items.filter((p) => (p.category || p.system || "").toLowerCase() === category);
        if (family) items = items.filter((p) => (p.family || "").toLowerCase() === family);
        if (tag) items = items.filter((p) => Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase() === tag));
        if (ved) items = items.filter((p) => p.vedClass === ved);
        if (matrix) items = items.filter((p) => p.matrixClass === matrix);

        return sendJson(response, 200, items);
      }

      if (pathname === "/api/parts" && request.method === "POST") {
        const input = await readJsonBody(request);
        const code = String(input.code || "").trim().toUpperCase();
        const name = String(input.name || "").trim();
        if (!code || !name) {
          return sendJson(response, 400, { error: "Both 'code' and 'name' are required." });
        }

        const existingIndex = store.parts.findIndex((p) => p.code.toUpperCase() === code);
        if (existingIndex >= 0) {
          const prev = store.parts[existingIndex];
          store.parts[existingIndex] = {
            ...prev,
            name,
            arabicName: input.arabicName || prev.arabicName || name,
            system: input.system || prev.system,
            category: input.category || input.system || prev.category,
            family: input.family || prev.family,
            standard: input.standard || prev.standard,
            manufacturer: input.manufacturer || prev.manufacturer,
            supplierId: input.supplierId || prev.supplierId,
            vedClass: input.vedClass || prev.vedClass,
            currentStock: prev.currentStock + Math.max(0, Number(input.quantity || input.currentStock || 0)),
            safetyStock: input.safetyStock !== undefined ? Number(input.safetyStock) : prev.safetyStock,
            unitPrice: input.unitPrice !== undefined ? Number(input.unitPrice) : prev.unitPrice,
            annualConsumptionQty:
              input.annualConsumptionQty !== undefined ? Number(input.annualConsumptionQty) : prev.annualConsumptionQty,
            averageLeadTimeDays:
              input.averageLeadTimeDays !== undefined ? Number(input.averageLeadTimeDays) : prev.averageLeadTimeDays,
            attributes: input.attributes || prev.attributes || {},
            tags: Array.isArray(input.tags) ? input.tags : prev.tags || []
          };
        } else {
          store.parts.push({
            id: `P-${String(store.parts.length + 1).padStart(3, "0")}`,
            code,
            name,
            arabicName: input.arabicName || name,
            system: input.system || input.category || "مواد عامة",
            category: input.category || input.system || "مواد عامة",
            family: input.family || "industrial-spare-part",
            type: input.type || name,
            manufacturer: input.manufacturer || "OEM",
            supplierId: input.supplierId || "SUP-001",
            technicalReference: input.technicalReference || code,
            standard: input.standard || "OEM Standard",
            tags: Array.isArray(input.tags) ? input.tags : [],
            attributes: input.attributes || {},
            stockType: input.stockType || "MATERIALS_SUPPLIES",
            vedClass: input.vedClass || "ESSENTIAL",
            currentStock: Math.max(0, Number(input.currentStock ?? input.quantity ?? 0)),
            safetyStock: Math.max(0, Number(input.safetyStock || 0)),
            minStock: Math.max(0, Number(input.minStock || 0)),
            unitPrice: Math.max(0, Number(input.unitPrice || 0)),
            annualConsumptionQty: Math.max(0, Number(input.annualConsumptionQty || 0)),
            averageLeadTimeDays: Math.max(1, Number(input.averageLeadTimeDays || 21)),
            locationCode: input.locationCode || "BIS-WH-NEW"
          });
        }

        saveStore(storeFile, store);
        const updated = classifyAbcVed(store.parts).find((p) => p.code === code);
        return sendJson(response, existingIndex >= 0 ? 200 : 201, updated);
      }

      const stepMatch = pathname.match(/^\/api\/parts\/([^/]+)\/step$/);
      if (stepMatch && request.method === "GET") {
        const code = decodeURIComponent(stepMatch[1]).toUpperCase();
        const part = store.parts.find((p) => p.code.toUpperCase() === code);
        if (!part) return sendJson(response, 404, { error: "Part not found" });
        const stepData = generateStepContent(part);
        response.writeHead(200, {
          "Content-Type": "application/step; charset=utf-8",
          "Content-Disposition": `attachment; filename="${part.code}.step"`,
          "Cache-Control": "no-store"
        });
        return response.end(stepData);
      }

      const stockMatch = pathname.match(/^\/api\/parts\/([^/]+)\/stock$/);
      if (stockMatch && request.method === "PATCH") {
        const code = decodeURIComponent(stockMatch[1]).toUpperCase();
        const part = store.parts.find((p) => p.code.toUpperCase() === code);
        if (!part) return sendJson(response, 404, { error: "Part not found" });

        const input = await readJsonBody(request);
        const movementType = String(input.movementType || "ADJUSTMENT").toUpperCase();
        const delta = Number(input.delta ?? input.quantity ?? 0);
        if (!Number.isFinite(delta)) return sendJson(response, 400, { error: "Invalid stock delta" });

        if (movementType === "MAINTENANCE_USE") {
          part.currentStock = Math.max(0, part.currentStock - Math.abs(delta));
        } else if (movementType === "RECEIPT") {
          part.currentStock = Math.max(0, part.currentStock + Math.abs(delta));
        } else {
          part.currentStock = Math.max(0, part.currentStock + delta);
        }

        store.movements.unshift({
          id: `MOV-${Date.now().toString(36).toUpperCase()}`,
          partCode: part.code,
          movementType,
          quantity: delta,
          resultingStock: part.currentStock,
          notes: input.notes || "",
          createdAt: new Date().toISOString()
        });
        store.movements = store.movements.slice(0, 200);
        saveStore(storeFile, store);

        const classifiedPart = classifyAbcVed(store.parts).find((p) => p.code === part.code);
        return sendJson(response, 200, {
          part: classifiedPart,
          prediction: predictReorderPoint(classifiedPart)
        });
      }

      const partDetailMatch = pathname.match(/^\/api\/parts\/([^/]+)$/);
      if (partDetailMatch && request.method === "GET") {
        const code = decodeURIComponent(partDetailMatch[1]).toUpperCase();
        const classified = classifyAbcVed(store.parts);
        const part = classified.find((p) => p.code.toUpperCase() === code);
        if (!part) return sendJson(response, 404, { error: "Part not found" });
        return sendJson(response, 200, {
          part,
          prediction: predictReorderPoint(part),
          bomReadiness: computeBomReadiness(part, store.parts),
          stepDownloadUrl: `/api/parts/${encodeURIComponent(part.code)}/step`
        });
      }

      if (pathname === "/api/workflows" && request.method === "GET") {
        return sendJson(response, 200, store.workflows);
      }

      if (pathname === "/api/workflows" && request.method === "POST") {
        const input = await readJsonBody(request);
        const partCode = String(input.partCode || "").trim().toUpperCase();
        const part = store.parts.find((p) => p.code.toUpperCase() === partCode);
        if (!part) return sendJson(response, 404, { error: "Referenced part not found" });

        const quantity = Math.max(1, Number(input.quantity || 1));
        const wf = {
          id: `WF-${1000 + store.workflows.length + 1}`,
          partCode: part.code,
          partName: part.arabicName || part.name,
          quantity,
          estimatedCost: quantity * Number(part.unitPrice || 0),
          supplierId: part.supplierId,
          status: "REQUESTED",
          requestedBy: input.requestedBy || "SUPPLY_OFFICER",
          notes: input.notes || "طلب شراء تلقائي من منصة SAIFIDRIDI STOCK DZ",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        store.workflows.unshift(wf);
        saveStore(storeFile, store);
        return sendJson(response, 201, wf);
      }

      const wfAdvanceMatch = pathname.match(/^\/api\/workflows\/([^/]+)\/advance$/);
      if (wfAdvanceMatch && request.method === "PATCH") {
        const wfId = decodeURIComponent(wfAdvanceMatch[1]);
        const wf = store.workflows.find((w) => w.id === wfId);
        if (!wf) return sendJson(response, 404, { error: "Workflow not found" });

        const input = await readJsonBody(request);
        if (input.action === "REJECT") {
          wf.status = "REJECTED";
        } else {
          const idx = WORKFLOW_STAGES.indexOf(wf.status);
          if (idx >= 0 && idx < WORKFLOW_STAGES.length - 1) {
            wf.status = WORKFLOW_STAGES[idx + 1];
            if (wf.status === "RECEIVED") {
              const part = store.parts.find((p) => p.code === wf.partCode);
              if (part) part.currentStock += Number(wf.quantity || 0);
            }
          }
        }
        wf.updatedAt = new Date().toISOString();
        saveStore(storeFile, store);
        return sendJson(response, 200, wf);
      }

      if (pathname === "/api/abc-ved" && request.method === "GET") {
        return sendJson(response, 200, classifyAbcVed(store.parts));
      }

      if (pathname === "/api/dashboard" && request.method === "GET") {
        return sendJson(response, 200, buildDashboardPayload());
      }

      if (pathname === "/api/predict" && request.method === "GET") {
        const riskParam = url.searchParams.get("transportRiskFactor");
        const factor = riskParam ? Number(riskParam) : undefined;
        return sendJson(
          response,
          200,
          classifyAbcVed(store.parts).map((part) => predictReorderPoint(part, factor))
        );
      }

      if (pathname === "/api/report" && request.method === "GET") {
        const dashboard = buildDashboardPayload();
        return sendJson(response, 200, {
          title: "SAIFIDRIDI STOCK DZ Inventory Efficiency Report",
          generatedAt: new Date().toISOString(),
          executiveSummary: {
            totalInventoryValue: dashboard.kpis.totalInventoryValue,
            stagnantRatio: dashboard.kpis.stagnantRatio,
            highAlerts: dashboard.kpis.highAlerts,
            recommendation: "توجيه الرقابة اليومية إلى خلايا A-V و B-V، ومراجعة مخزون C-D لتقليل المخزون الراكد."
          },
          rows: dashboard.classified.map((part) => ({
            code: part.code,
            name: part.name,
            abcVed: part.matrixClass,
            stock: part.currentStock,
            annualValue: part.annualConsumptionValue,
            risk: part.riskColor
          }))
        });
      }

      if (pathname === "/api/voice/config" && request.method === "GET") {
        return sendJson(response, 200, {
          service: "smartstock-dz",
          realtimeWsUrl: process.env.SPEECH_TO_SPEECH_URL || "ws://127.0.0.1:8765/v1/realtime",
          linkedServices: {
            smartstock: "SAIFIDRIDI STOCK DZ",
            agri2026: "https://didadod.github.io/agri2026/"
          },
          tools: VOICE_TOOLS_SCHEMA
        });
      }

      if (pathname === "/api/voice/tool" && request.method === "POST") {
        const input = await readJsonBody(request);
        const toolName = String(input.name || "").trim();
        const args = input.arguments && typeof input.arguments === "object" ? input.arguments : {};

        if (toolName === "smartstock_get_dashboard") {
          const dashboard = buildDashboardPayload();
          return sendJson(response, 200, {
            ok: true,
            output: {
              kpis: dashboard.kpis,
              criticalAlerts: dashboard.predictions
                .filter((item) => ["CRITICAL", "HIGH"].includes(item.alertLevel))
                .slice(0, 8),
              workflowsCount: dashboard.workflows.length
            }
          });
        }

        if (toolName === "smartstock_search_parts") {
          const q = String(args.query || "").trim().toLowerCase();
          const ved = String(args.ved || "").trim().toUpperCase();
          const list = classifyAbcVed(store.parts).filter((part) => {
            const matchQ =
              !q ||
              part.code.toLowerCase().includes(q) ||
              (part.name || "").toLowerCase().includes(q) ||
              (part.arabicName || "").toLowerCase().includes(q) ||
              (part.system || "").toLowerCase().includes(q);
            const matchVed = !ved || part.vedClass === ved;
            return matchQ && matchVed;
          });
          return sendJson(response, 200, {
            ok: true,
            output: {
              count: list.length,
              parts: list.slice(0, 12).map((p) => ({
                code: p.code,
                name: p.arabicName || p.name,
                currentStock: p.currentStock,
                safetyStock: p.safetyStock,
                matrixClass: p.matrixClass,
                riskColor: p.riskColor,
                unitPrice: p.unitPrice
              }))
            }
          });
        }

        if (toolName === "smartstock_get_part") {
          const code = String(args.code || "").trim().toUpperCase();
          const part = classifyAbcVed(store.parts).find((p) => p.code.toUpperCase() === code);
          if (!part) return sendJson(response, 404, { ok: false, error: "Part not found" });
          return sendJson(response, 200, {
            ok: true,
            output: {
              part,
              prediction: predictReorderPoint(part),
              bomReadiness: computeBomReadiness(part, store.parts)
            }
          });
        }

        if (toolName === "smartstock_adjust_stock") {
          const code = String(args.code || "").trim().toUpperCase();
          const part = store.parts.find((p) => p.code.toUpperCase() === code);
          if (!part) return sendJson(response, 404, { ok: false, error: "Part not found" });
          const movementType = String(args.movement_type || "ADJUSTMENT").toUpperCase();
          const delta = Number(args.quantity ?? 0);
          if (!Number.isFinite(delta)) return sendJson(response, 400, { ok: false, error: "Invalid quantity" });

          if (movementType === "MAINTENANCE_USE") {
            part.currentStock = Math.max(0, part.currentStock - Math.abs(delta));
          } else if (movementType === "RECEIPT") {
            part.currentStock = Math.max(0, part.currentStock + Math.abs(delta));
          } else {
            part.currentStock = Math.max(0, part.currentStock + delta);
          }

          store.movements.unshift({
            id: `MOV-${Date.now().toString(36).toUpperCase()}`,
            partCode: part.code,
            movementType,
            quantity: delta,
            resultingStock: part.currentStock,
            notes: args.notes || "تعديل عبر المساعد الصوتي",
            createdAt: new Date().toISOString()
          });
          store.movements = store.movements.slice(0, 200);
          saveStore(storeFile, store);

          const classifiedPart = classifyAbcVed(store.parts).find((p) => p.code === part.code);
          return sendJson(response, 200, {
            ok: true,
            output: { part: classifiedPart, prediction: predictReorderPoint(classifiedPart) }
          });
        }

        if (toolName === "smartstock_create_workflow") {
          const partCode = String(args.part_code || "").trim().toUpperCase();
          const part = store.parts.find((p) => p.code.toUpperCase() === partCode);
          if (!part) return sendJson(response, 404, { ok: false, error: "Referenced part not found" });
          const quantity = Math.max(1, Number(args.quantity || 1));
          const wf = {
            id: `WF-${1000 + store.workflows.length + 1}`,
            partCode: part.code,
            partName: part.arabicName || part.name,
            quantity,
            estimatedCost: quantity * Number(part.unitPrice || 0),
            supplierId: part.supplierId,
            status: "REQUESTED",
            requestedBy: "VOICE_AGENT",
            notes: args.notes || "طلب شراء عبر المساعد الصوتي speech-to-speech",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          store.workflows.unshift(wf);
          saveStore(storeFile, store);
          return sendJson(response, 200, { ok: true, output: wf });
        }

        if (toolName === "agri_market_prices") {
          const commodity = String(args.commodity || "all").toLowerCase();
          return sendJson(response, 200, {
            ok: true,
            output: commodity === "all" ? AGRI_DATA : AGRI_DATA[commodity] || { error: "Unknown commodity" }
          });
        }

        if (toolName === "agri_gafta_and_logistics") {
          const topic = String(args.topic || "gafta").toLowerCase();
          const info = {
            gafta: {
              agreement: "GAFTA",
              duty: "0% رسوم جمركية عند توفر شهادة المنشأ العربية الموحدة",
              docs: ["شهادة المنشأ العربية", "شهادة الصحة النباتية", "تحليل متبقيات المبيدات", "تصريح SFDA / فسح"]
            },
            cold_chain: {
              corridors: [
                "الجزائر / جنجن -> جبل علي (+4°C، 12-14 يوماً)",
                "دمياط / الإسكندرية -> جدة الإسلامي (+3°C إلى +5°C، 3-4 أيام)",
                "الجزائر <-> تونس (نقل بري مبرد IoT)"
              ]
            },
            escrow: {
              mechanism: "الضمان المالي الذكي Escrow",
              rule: "يُحجز المبلغ ولا يُحرر للمورد إلا بعد الفحص المخبري للعينة بميناء الاستلام"
            }
          };
          return sendJson(response, 200, { ok: true, output: info[topic] || info.gafta });
        }

        return sendJson(response, 400, { ok: false, error: `Unknown tool: ${toolName}` });
      }

      return serveStatic(response, pathname);
    } catch (error) {
      const status = /Invalid JSON|Payload too large/i.test(error.message) ? 400 : 500;
      return sendJson(response, status, { error: error.message });
    }
  });
}

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, () => {
    console.log(`SAIFIDRIDI STOCK DZ is running on http://localhost:${PORT}`);
  });
}

module.exports = {
  createAppServer,
  classifyAbcVed,
  predictReorderPoint,
  computeBomReadiness,
  generateStepContent,
  SEED_PARTS,
  SUPPLIERS,
  ROLES
};
