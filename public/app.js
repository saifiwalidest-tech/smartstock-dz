const suppliers = [
  { id: "SUP-001", name: "Siemens", country: "Germany", leadTimeDays: 28, reliabilityScore: 91 },
  { id: "SUP-002", name: "Baker Hughes", country: "USA", leadTimeDays: 35, reliabilityScore: 87 },
  { id: "SUP-003", name: "Schlumberger", country: "France", leadTimeDays: 32, reliabilityScore: 89 },
  { id: "SUP-004", name: "Local Maintenance Workshop", country: "Algeria", leadTimeDays: 10, reliabilityScore: 82 }
];

const roles = [
  { code: "SUPPLY_OFFICER", label: "قسم التموين", permissions: ["إنشاء طلب شراء", "استيراد المشتريات", "متابعة الموردين"] },
  { code: "SUPPLY_CHAIN_MANAGER", label: "مصلحة إدارة سلسلة التوريد", permissions: ["اعتماد الطلبات", "تحليل ABC-VED", "تقارير الكفاءة"] },
  { code: "INVENTORY_MANAGER", label: "قسم إدارة المخزون", permissions: ["تعديل الأرصدة (+/-)", "الجرد الشهري", "استيراد Excel CSV"] },
  { code: "MECHANICAL_TECHNICIAN", label: "تقني الميكانيك الصناعية", permissions: ["معاينة 3D CAD", "تفكيك BOM", "صرف الصيانة"] },
  { code: "ELECTRICAL_TECHNICIAN", label: "تقني الكهرباء", permissions: ["فحص القواطع والمحركات", "معاينة المخططات", "صرف الصيانة"] },
  { code: "APPROVAL_MANAGER", label: "مصلحة الموافقات", permissions: ["فحص الوثائق", "تمرير مسار الموافقات", "تدقيق السجل"] },
  { code: "ADMIN", label: "مدير النظام", permissions: ["صلاحيات كاملة (*)", "إدارة الشركة", "تصدير STEP والتقارير"] }
];

const defaultSpareParts = [
  part("PMP-SEAL-001", "Mechanical seals kit", "أطقم أختام ميكانيكية للمضخات الحرجة", "المضخات", "Baker Hughes", "SUP-002", "VITAL", 450000, 20, 96, 15, 21, "A-V", "طقم overhaul يمنع تسرب المضخة وتوقف الإنتاج."),
  part("PMP-PACK-002", "Gland packing set", "حشوات إحكام للمضخات ذات packing", "المضخات", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 18000, 180, 420, 70, 12, "B-E", "استهلاك متكرر ضمن الصيانة الوقائية."),
  part("PMP-BRG-003", "Pump bearing set", "رولمان بلي للمضخات والمحركات المقترنة", "المضخات", "Siemens", "SUP-001", "VITAL", 125000, 55, 80, 25, 24, "A-V", "قطعة دوران حرجة تؤثر مباشرة على جاهزية المضخات."),
  part("PMP-IMP-004", "Impeller", "دفاعات وأكمام أعمدة Shaft sleeves", "المضخات", "Baker Hughes", "SUP-002", "ESSENTIAL", 310000, 10, 15, 5, 45, "A-E", "قيمة عالية وتوريد طويل، تخزن حسب المعدات الحرجة."),
  part("PMP-WR-005", "Wear rings", "حلقات التآكل وأجزاء التآكل", "المضخات", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 38000, 95, 180, 35, 18, "B-E", "تستخدم لتقليل فقدان الكفاءة أثناء overhaul."),
  part("PMP-GSK-006", "Pump gaskets", "حوابك لأغطية المضخات والفلانشات", "المضخات", "Local Maintenance Workshop", "SUP-004", "DESIRABLE", 4200, 520, 900, 120, 8, "C-D", "استهلاكية منخفضة القيمة، تخزن بحدود قصوى لمنع الركود."),
  part("PMP-CPL-007", "Coupling elements", "الوصلات المرنة وعناصرها", "المضخات", "Siemens", "SUP-001", "ESSENTIAL", 64000, 45, 75, 20, 20, "B-E", "تحافظ على نقل الحركة وتقلل الاهتزاز."),
  part("PMP-FLT-008", "Filter strainers baskets", "سلال الترشيح قبل المضخات", "المضخات", "Local Maintenance Workshop", "SUP-004", "VITAL", 54000, 80, 22, 18, 14, "B-V", "انسدادها يهدد التغذية ويحتاج متابعة لصيقة."),

  part("CMP-VLV-009", "Valve plates and springs", "صفائح صمامات ونوابض للضواغط الترددية", "الضواغط", "Baker Hughes", "SUP-002", "VITAL", 220000, 28, 32, 14, 35, "A-V", "مجموعة حرجة لضمان ضغط التشغيل."),
  part("CMP-RNG-010", "Piston and rider rings", "حلقات المكابس وRider rings", "الضواغط", "Baker Hughes", "SUP-002", "VITAL", 145000, 36, 44, 18, 30, "A-V", "تؤثر مباشرة على مردودية الضاغط."),
  part("CMP-BRG-011", "Crankshaft bearings", "محامل ومحاور Crankshaft bearings", "الضواغط", "Schlumberger", "SUP-003", "VITAL", 360000, 12, 14, 6, 50, "A-V", "توريد طويل، رقابة يومية للمعدات الحرجة."),
  part("CMP-ORG-012", "Gaskets and O-rings", "حوابك وO-rings للأغلفة ورؤوس الأسطوانات", "الضواغط", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 9500, 240, 520, 90, 10, "C-E", "مخزون اقتصادي مع مراجعة دورية."),
  part("CMP-FLT-013", "Air and oil filter elements", "فلاتر هواء وزيت وعناصر فصل الزيت والغاز", "الضواغط", "Schlumberger", "SUP-003", "VITAL", 42000, 160, 55, 40, 22, "B-V", "قطع أقل تكلفة لكنها تمنع تعطل الضواغط."),
  part("CMP-TUR-014", "Gas turbine blades", "شفرات التوربينات الغازية", "الضواغط", "Schlumberger", "SUP-003", "VITAL", 980000, 5, 4, 2, 75, "A-V", "قيمة عالية وحيوية، تدار بموافقات خاصة."),

  part("ELC-BRK-015", "Main circuit breaker", "قواطع رئيسية LV/MV مع trip units", "الطاقة الكهربائية", "Siemens", "SUP-001", "VITAL", 620000, 9, 7, 3, 45, "A-V", "غيابها قد يوقف التغذية الكهربائية الرئيسية."),
  part("ELC-CON-016", "Motor contactors", "كونتاكتورات للمحركات والأحمال الكبيرة", "الطاقة الكهربائية", "Siemens", "SUP-001", "ESSENTIAL", 72000, 70, 120, 35, 20, "B-E", "تخزن حسب قدرة المحرك ومستوى الجهد."),
  part("ELC-REL-017", "Protection relays", "مرحلات حماية وحمل زائد", "الطاقة الكهربائية", "Siemens", "SUP-001", "VITAL", 185000, 18, 21, 8, 30, "A-V", "حماية رئيسية للمعدات الكهربائية."),
  part("ELC-FUS-018", "Industrial fuses", "صمامات انصهارية Slow/Fast acting", "الطاقة الكهربائية", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 5800, 410, 700, 140, 7, "C-E", "مخزون واسع منخفض القيمة مع نقطة طلب آلية."),
  part("ELC-TRF-019", "Transformer spare parts", "عوازل، bushings، ومقاييس حرارة ومستوى", "الطاقة الكهربائية", "Siemens", "SUP-001", "ESSENTIAL", 260000, 7, 9, 4, 55, "A-E", "قطع نادرة ذات توريد طويل."),
  part("ELC-UPS-020", "UPS spare boards", "بطاقات إلكترونية ومراوح ووحدات تغذية UPS", "الطاقة الكهربائية", "Siemens", "SUP-001", "VITAL", 330000, 8, 6, 4, 42, "A-V", "استمرارية التحكم والسلامة تعتمد عليها."),

  part("INS-PRS-021", "Pressure transmitter", "أجهزة إرسال ضغط احتياطية", "التحكم والقياس", "Schlumberger", "SUP-003", "VITAL", 128000, 44, 38, 20, 25, "A-V", "حيوية في مراقبة التشغيل الآمن."),
  part("INS-TMP-022", "Temperature switches", "مفاتيح ضغط وحرارة حرجة", "التحكم والقياس", "Schlumberger", "SUP-003", "VITAL", 64000, 62, 30, 22, 20, "B-V", "منخفضة نسبيا لكنها تمنع تجاوزات التشغيل."),
  part("INS-LVL-023", "Level sensors and switches", "حساسات ومفاتيح مستوى للخزانات والأوعية", "التحكم والقياس", "Schlumberger", "SUP-003", "ESSENTIAL", 88000, 38, 52, 18, 24, "B-E", "تخزن حسب مواقع الخطر وتاريخ الأعطال."),
  part("INS-PLC-024", "PLC I/O cards", "بطاقات I/O لوحدات PLC وDCS", "التحكم والقياس", "Siemens", "SUP-001", "VITAL", 410000, 11, 5, 4, 60, "A-V", "قطعة A-V بامتياز، رقابة يومية وموافقات سريعة."),
  part("INS-PSU-025", "PLC power supply module", "وحدات تغذية PLC وDCS", "التحكم والقياس", "Siemens", "SUP-001", "VITAL", 295000, 14, 7, 5, 48, "A-V", "غيابها قد يوقف منظومة التحكم."),
  part("INS-CV-026", "Control valve trim kit", "Seat, plug, stem, packing لصمامات التحكم", "التحكم والقياس", "Baker Hughes", "SUP-002", "ESSENTIAL", 175000, 16, 20, 8, 38, "A-E", "قيمة عالية وتؤثر على جودة التحكم."),
  part("INS-GAU-027", "Local gauges", "مقاييس ضغط وحرارة محلية", "التحكم والقياس", "Local Maintenance Workshop", "SUP-004", "DESIRABLE", 6800, 260, 450, 90, 9, "C-D", "قياسية ومنخفضة الخطر، تخزن بحدود اقتصادية."),

  part("UTL-AIR-028", "Air compressor service kit", "فلاتر هواء وزيت وفواصل مياه وأطقم valve kit", "المعدات المساعدة", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 36000, 130, 160, 45, 12, "B-E", "يدعم جاهزية ورشات الصيانة."),
  part("UTL-WLD-029", "Welding machine spare parts", "كابلات، مقابس، وحدات تحكم، ومراوح تبريد", "المعدات المساعدة", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 28000, 95, 140, 35, 14, "B-E", "يمنع تعطيل أعمال الإصلاح داخل الورشة."),
  part("UTL-LFT-030", "Lifting equipment parts", "بكرات، أسلاك كابل، خطاطيف، وعجلات رفع", "المعدات المساعدة", "Local Maintenance Workshop", "SUP-004", "VITAL", 52000, 60, 24, 18, 18, "B-V", "له بعد سلامة وتشغيل، يخضع لفحص دوري."),
  part("UTL-HVAC-031", "HVAC spare parts", "مراوح، كمبروسرات صغيرة، فلاتر، وحساسات", "المعدات المساعدة", "Siemens", "SUP-001", "DESIRABLE", 24000, 80, 150, 30, 22, "C-D", "مهم للراحة التشغيلية وليس غالبا لإيقاف الإنتاج."),

  part("SFT-GAS-032", "Gas detector sensors", "رؤوس وحساسات كشف الغاز", "السلامة الصناعية", "Schlumberger", "SUP-003", "VITAL", 155000, 22, 18, 12, 35, "A-V", "قطعة سلامة حرجة تخضع لمراقبة صارمة."),
  part("SFT-FLM-033", "Flame and smoke detectors", "كواشف لهب ودخان للمناطق الحرجة", "السلامة الصناعية", "Schlumberger", "SUP-003", "VITAL", 98000, 30, 28, 14, 28, "B-V", "حيوية رغم أنها أقل قيمة من معدات الدوران."),
  part("SFT-SPR-034", "Sprinkler heads and nozzles", "رؤوس رشاشات وفوهات وصمامات إطفاء", "السلامة الصناعية", "Local Maintenance Workshop", "SUP-004", "VITAL", 17000, 220, 80, 70, 12, "C-V", "C-V: تكلفة أقل لكن غيابها خطير."),
  part("SFT-FP-035", "Fire pump service kit", "أطقم أختام ومحامل وفلاتر وصمامات رجوع", "السلامة الصناعية", "Baker Hughes", "SUP-002", "VITAL", 120000, 28, 20, 14, 30, "A-V", "يربط بين السلامة وجاهزية مضخات الإطفاء."),
  part("SFT-SCV-036", "Safety valve spare kits", "نوابض وأقراص لصمامات الأمان", "السلامة الصناعية", "Baker Hughes", "SUP-002", "VITAL", 76000, 48, 26, 20, 26, "B-V", "تعاد معايرتها دوريا ولا تقبل نفادا."),

  part("GEN-FST-037", "Special fasteners", "براغي وصواميل خاصة للضغط والحرارة", "مواد عامة", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 7600, 380, 760, 150, 9, "C-E", "تدار كمواد لوازم مع حدود قصوى واضحة."),
  part("GEN-SEA-038", "Sealing materials", "تفلون صناعي، gasket sheets، ومواد مانعة للتسرب", "مواد عامة", "Local Maintenance Workshop", "SUP-004", "DESIRABLE", 3900, 610, 1100, 180, 6, "C-D", "استهلاكية، مراقبة لمنع التخزين الزائد."),
  part("GEN-LUB-039", "Lubricants and greases", "زيوت صناعية وشحوم لمحامل مختلفة", "مواد عامة", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 14500, 300, 520, 110, 10, "C-E", "تدار حسب تواريخ الصلاحية والاستهلاك."),
  part("GEN-HOS-040", "High pressure hoses and fittings", "خراطيم ضغط عال ووصلات سريعة وClamps", "مواد عامة", "Local Maintenance Workshop", "SUP-004", "ESSENTIAL", 22000, 170, 260, 60, 12, "B-E", "تدعم التدخلات السريعة في الماء والهواء والزيت."),

  {
    ...part("MTR-CIANO-125", "OpenMotor Propulsion Unit CIANO_1_42 125_40", "محرك كهربائي صناعي مفتوح المواصفات (OpenMotor)", "الطاقة الكهربائية", "OpenMotor Hardware", "SUP-001", "VITAL", 285000, 12, 6, 4, 30, "A-V", "محرك تبريد هوائي 4.5kW / 42 قطب متوافق مع CAD STEP ومنحنيات الاختبار الحراري."),
    technicalReference: "CIANO_1_42 125_40",
    family: "brushless-industrial-motor",
    standard: "CERN-OHL-W-2.0 / IEC 60034-1",
    tags: ["motor", "step-ready", "open-hardware", "air-cooled"],
    attributes: { powerKw: "4.5 kW", rpm: "1900 RPM", voltage: "75 V", statorDim: "Ø125 × 40 mm", weight: "2.2 kg" },
    bom: [
      { code: "PMP-BRG-003", name: "رولمان بلي للمضخات والمحركات المقترنة", qty: 2, unit: "piece", sourcing: "OEM" },
      { code: "FST-ISO4762-M8", name: "براغي تثبيت سداسية ISO 4762 M8x25", qty: 8, unit: "piece", sourcing: "COTS" },
      { code: "ELC-CON-016", name: "كونتاكتورات للمحركات والأحمال الكبيرة", qty: 1, unit: "piece", sourcing: "OEM" }
    ]
  },
  {
    ...part("IGP-PRM-042", "Parametric Internal Gear Pump (Gerotor/Crescent)", "مضخة تروس داخلية بارامترية (Internal Gear Pump)", "المضخات", "Deggendorf CAD / Local CNC", "SUP-004", "ESSENTIAL", 165000, 18, 14, 5, 18, "A-E", "مضخة تروس داخلية بمنحنيات Involute Z13/Z9 مع حاجز هلالي وخلوص محسن للـ CNC والطباعة 3D."),
    technicalReference: "IGP-ICESL-Z13-Z9",
    family: "internal-gear-pump",
    standard: "ISO 3019-2 / DIN 3960 Involute",
    tags: ["gear-pump", "parametric", "cnc-3dprint", "step-ready"],
    attributes: { outerTeeth: "13 (Ring)", innerTeeth: "9 (Pinion)", moduleMm: "2.5 mm", clearance: "0.08 mm", displacement: "18.4 cc/rev" },
    bom: [
      { code: "PMP-SEAL-001", name: "أطقم أختام ميكانيكية للمضخات الحرجة", qty: 1, unit: "set", sourcing: "OEM" },
      { code: "PMP-BRG-003", name: "رولمان بلي للمضخات والمحركات المقترنة", qty: 2, unit: "piece", sourcing: "OEM" },
      { code: "FST-ISO4762-M8", name: "براغي تثبيت سداسية ISO 4762 M8x25", qty: 6, unit: "piece", sourcing: "COTS" }
    ]
  },
  {
    ...part("CNV-MOD-041", "Modular 3030 Conveyor Belt Assembly", "وحدة سير ناقل معياري 3030 للأتمتة والفرز", "المعدات المساعدة", "Kaikaku Modular / Workshop", "SUP-004", "ESSENTIAL", 195000, 10, 4, 2, 14, "B-E", "سير ناقل معياري بهيكل 3030، محرك 37mm DC، محامل 688، وأعمدة 8mm مع قائمة BOM كاملة."),
    technicalReference: "KAIKAKU-CNV-V01",
    family: "modular-conveyor-belt",
    standard: "ISO 5048 / 3030 T-Slot",
    tags: ["conveyor", "assembly", "bom-tracked", "3030-extrusion", "step-ready"],
    attributes: { frameProfile: "3030 Closed Groove", driveMotor: "37mm DC Gearmotor", shaftDia: "8 mm Steel", connectors: "XT60 + USB-C" },
    bom: [
      { code: "PMP-BRG-003", name: "محامل الأسطوانات (688 / Roller Bearings)", qty: 6, unit: "piece", sourcing: "COTS" },
      { code: "PMP-CPL-007", name: "الوصلات المرنة وعناصرها (Flange Coupler)", qty: 1, unit: "piece", sourcing: "COTS" },
      { code: "FST-ISO4762-M8", name: "براغي تثبيت سداسية ISO 4762 M8x25", qty: 12, unit: "piece", sourcing: "COTS" }
    ]
  },
  {
    ...part("FST-ISO4762-M8", "ISO 4762 Socket Head Cap Screw M8 x 25", "براغي سداسية عالية المقاومة ISO 4762 M8x25", "مواد عامة", "Standard ISO / Local", "SUP-004", "DESIRABLE", 1800, 600, 420, 120, 7, "C-D", "مسمار ملولب قياسي متوافق مع مكتبة STEP لتجميع المحركات والسيور والمضخات."),
    technicalReference: "ISO-4762-M8x25-12.9",
    family: "socket-head-cap-screw",
    standard: "ISO 4762 / DIN 912",
    tags: ["fastener", "screw", "metric", "step-ready"],
    attributes: { thread: "M8 × 1.25", lengthMm: "25 mm", driveStyle: "Hex Socket", propertyClass: "12.9 Alloy Steel" }
  }
];

const serviceStarterParts = [
  part("IT-LAP-001", "Business laptops", "حواسيب محمولة للموظفين", "تقنية المعلومات", "Dell / HP", "SUP-004", "ESSENTIAL", 155000, 18, 24, 4, 21, "AUTO", "تدار حسب دورة تجديد العتاد وضمان الاستمرارية المكتبية."),
  part("IT-UPS-002", "Small UPS units", "وحدات UPS مكتبية", "تقنية المعلومات", "APC / Eaton", "SUP-004", "VITAL", 68000, 10, 9, 3, 25, "AUTO", "تحمي نقاط العمل والخوادم الصغيرة من انقطاع الكهرباء."),
  part("OFF-PAP-003", "Office paper", "ورق طباعة ومستلزمات مكتبية", "مستلزمات مكتبية", "Local Supplier", "SUP-004", "ESSENTIAL", 1200, 900, 1800, 300, 5, "AUTO", "مستهلكات دورية منخفضة القيمة لكنها مهمة لاستمرارية العمل."),
  part("OFF-INK-004", "Printer toner", "أحبار وطابعات", "مستلزمات مكتبية", "Canon / HP", "SUP-004", "ESSENTIAL", 8500, 140, 170, 35, 10, "AUTO", "يتم ضبطها حسب عدد الطابعات ومتوسط الطباعة الشهري."),
  part("CLN-DET-005", "Cleaning detergents", "مواد تنظيف وتعقيم", "خدمات عامة", "Local Supplier", "SUP-004", "ESSENTIAL", 1800, 420, 700, 120, 7, "AUTO", "مخزون خدماتي متكرر مع جرد شهري."),
  part("SEC-CAM-006", "CCTV spare cameras", "كاميرات مراقبة احتياطية", "الأمن والسلامة", "Hikvision / Dahua", "SUP-004", "VITAL", 32000, 12, 8, 3, 20, "AUTO", "حيوية لاستمرارية المراقبة والأمن."),
  part("KCH-FOOD-007", "Kitchen dry supplies", "مواد مطبخ جافة", "مطاعم وضيافة", "Local Supplier", "SUP-004", "ESSENTIAL", 2500, 600, 900, 150, 4, "AUTO", "مثال لشركات الخدمات، الفنادق، والمطاعم."),
  part("MED-GLO-008", "Medical gloves", "قفازات طبية ومخبرية", "صحة ومخابر", "Local Supplier", "SUP-004", "VITAL", 3200, 520, 700, 180, 12, "AUTO", "مستهلك حيوي في المؤسسات الصحية والمخابر.")
];

function starterPartsForSector(sector) {
  if (["services", "commercial", "hospitality", "healthcare", "other"].includes(sector)) {
    return serviceStarterParts;
  }
  return defaultSpareParts;
}

let spareParts = [];

const lifecycleRules = [
  rule("PMP-SEAL", "8,000-20,000 ساعة", "1-3 سنوات", "مخطط + حسب الحالة", "استبدال وقائي كل 12-18 شهر للمضخات الحرجة مع مراقبة التسريب.", "OEM seal kit / Baker Hughes"),
  rule("PMP-PACK", "حسب التسريب والحرارة", "6-12 شهر", "حسب الحالة", "فحص شهري وإعادة إحكام ثم استبدال كامل عند ارتفاع التسريب أو الحرارة.", "Workshop packing standard"),
  rule("PMP-BRG", "20,000-40,000 ساعة", "2-5 سنوات", "مخطط + مراقبة اهتزاز", "استبدال عند كل Overhaul رئيسي مع مراقبة الحرارة والاهتزاز.", "Siemens / OEM bearing list"),
  rule("PMP-IMP", "حسب التآكل والخلوص", "2-10 سنوات", "حسب الحالة", "فحص في كل توقف كبير واستبدال عند تجاوز سماكة أو خلوص التآكل.", "OEM hydraulic tolerance"),
  rule("PMP-WR", "حسب التآكل", "2-5 سنوات", "حسب الحالة", "تغيير عند انخفاض كفاءة المضخة أو تجاوز خلوص wear ring.", "Workshop inspection"),
  rule("PMP-GSK", "عند كل تفكيك", "غير ثابت", "عند كل تفكيك", "توفير كمية تغطي جميع أعمال الصيانة السنوية لأن الحابك يستبدل عند الفتح.", "Local gasket sheet"),
  rule("PMP-CPL", "حسب الاهتزاز والمحاذاة", "3-5 سنوات", "مخطط + حسب الحالة", "فحص سنوي واستبدال وقائي كل 3-4 سنوات للمضخات الحرجة.", "Siemens coupling data"),
  rule("PMP-FLT", "حسب الانسداد والتآكل", "3-5 سنوات", "تنظيف + حسب الحالة", "تنظيف دوري واستبدال عند تآكل الشبكة أو انثقاب السلة.", "Workshop filter basket"),

  rule("CMP-VLV", "8,000-16,000 ساعة", "1-2 سنة", "مخطط", "استبدال مع كل Overhaul متوسط أو كبير للضاغط الترددي.", "Baker Hughes compressor kit"),
  rule("CMP-RNG", "8,000-20,000 ساعة", "2-3 سنوات", "مخطط + أداء", "استبدال عند Overhaul رئيسي مع مراقبة الكفاءة وضغط الشفط والتفريغ.", "Baker Hughes ring kit"),
  rule("CMP-BRG", "20,000-40,000 ساعة", "3-5 سنوات", "حسب الحالة", "يرتبط بتحليل الزيت والاهتزاز وجودة التزييت.", "Schlumberger rotating kit"),
  rule("CMP-ORG", "عند كل تفكيك", "غير ثابت", "عند كل تفكيك", "يحسب الاستهلاك من عدد خطط الصيانة السنوية للضاغط.", "Local O-ring stock"),
  rule("CMP-FLT", "حسب ساعات التشغيل", "3-6 أشهر للهواء و2-4 أشهر للزيت", "مخطط", "إدخال دورية شهرية وساعات تشغيل قصوى، خصوصا في بيئات الغبار.", "OEM filter element"),
  rule("CMP-TUR", "فحص NDT دوري", "5-10 سنوات أو أكثر", "حسب نتائج الفحص", "لا تطلب بدورة ثابتة، بل قبل التوقفات الكبرى بسبب زمن التوريد الطويل.", "Schlumberger turbine blades"),

  rule("ELC-BRK", "دورات فصل/وصل + أحداث قصر", "10-20 سنة", "اختبار دوري", "اختبار سنوي واستبدال بعد عمر خدمة أو بعد تيار قصر كبير.", "Siemens LV/MV breaker"),
  rule("ELC-CON", "آلاف إلى ملايين الدورات", "3-7 سنوات", "حسب عدد الدورات", "تتبع دورات التشغيل، أو استبدال وقائي كل 5 سنوات للمحركات الحرجة.", "Siemens contactor"),
  rule("ELC-REL", "MTBF عال", "10-20 سنة", "اختبار دوري", "اختبار سنوي واستبدال عند انحراف القياس أو بعد 10-15 سنة للنقاط الحرجة.", "Siemens protection relay"),
  rule("ELC-FUS", "عند الانصهار", "تخزين طويل", "عند الفشل", "لا دورة زمنية؛ التخطيط يعتمد على سجل الأعطال والاستهلاك التاريخي.", "Industrial fuse standard"),
  rule("ELC-TRF", "فحوص عازلية", "10 سنوات للملحقات و25-40 سنة للمحول", "فحص دوري", "فحص عازلية سنوي أو كل سنتين واستبدال الملحقات وفق OEM.", "Siemens transformer accessories"),
  rule("ELC-UPS", "MTBF وتأثر حراري", "5-15 سنة", "مخطط", "تبديل وقائي للبطاقات الحرجة بعد 7-10 سنوات أو وفق عقد المورد.", "Siemens UPS boards"),

  rule("INS-PRS", "معايرة دورية", "8-12 سنة", "مخطط + معايرة", "معايرة كل 6-12 شهر واستبدال بعد 8-10 سنوات أو عند فشل المعايرة.", "Schlumberger transmitter"),
  rule("INS-TMP", "اختبار وظيفي", "5-10 سنوات", "اختبار دوري", "اختبار كل 6-12 شهر واستبدال بعد 8 سنوات في النقاط الحرجة.", "Schlumberger switch"),
  rule("INS-LVL", "تنظيف ومعايرة", "8-15 سنة", "حسب البيئة", "استبدال عند فشل القراءة أو عمر مستهدف 10-12 سنة.", "Level instrument OEM"),
  rule("INS-PLC", "MTBF عال", "10-20 سنة", "عند الفشل + احتياطي", "الاحتفاظ بوحدات احتياطية واستبدال مستهدف بعد 10-15 سنة للحرجة.", "Siemens PLC I/O"),
  rule("INS-PSU", "تأثر المكثفات والحرارة", "7-12 سنة", "مخطط", "استبدال وقائي بعد 8-10 سنوات في أنظمة PLC/DCS الحرجة.", "Siemens power supply"),
  rule("INS-CV", "حسب تآكل trim", "3-5 سنوات", "Turnaround", "استبدال في كل توقف كبير أو عند ملاحظة تسريب/تآكل.", "Baker Hughes control valve"),
  rule("INS-GAU", "فقدان دقة ميكانيكية", "5-10 سنوات", "فحص ومعايرة", "استبدال كل 7-10 سنوات أو عند تلف الآلية أو الميناء.", "Local gauge standard"),

  rule("UTL-AIR", "حسب ساعات التشغيل", "3-6 أشهر للفلاتر و1-2 سنة للأطقم", "مخطط", "دورية شهرية/ساعية لضواغط الورش مع حد أقصى لساعات التشغيل.", "Workshop compressor kit"),
  rule("UTL-WLD", "حسب الاستخدام", "5-10 سنوات", "فحص سنوي", "استبدال الكابلات والمراوح والمقابس عند التلف أو في الفحص السنوي.", "Workshop welding stock"),
  rule("UTL-LFT", "فحص سلامة", "1-4 سنوات للأسلاك", "سلامة + حسب الحالة", "فحص شهري/سنوي واستبدال عند تجاوز حدود التآكل.", "Lifting safety standard"),
  rule("UTL-HVAC", "حسب التشغيل", "3-6 أشهر للفلاتر و5-10 سنوات للضواغط", "مخطط", "جداول فلاتر وفحص سنوي للمراوح والكمبروسرات.", "HVAC OEM"),

  rule("SFT-GAS", "معايرة 6-12 شهر", "3-5 سنوات", "مخطط صارم", "استبدال الحساسات بعد 3-5 سنوات أو حسب توصية المصنع.", "Gas detector OEM"),
  rule("SFT-FLM", "اختبار نظام السلامة", "8-10 سنوات", "اختبار دوري", "اختبار كل 6 أشهر واستبدال بعد 8-10 سنوات أو عند الفشل.", "Fire and flame detector OEM"),
  rule("SFT-SPR", "فحص بصري واختبار", "20-25 سنة", "حسب الحالة", "استبدال عند التآكل أو ضمن مشاريع تحديث السلامة.", "Fire system standard"),
  rule("SFT-FP", "اختبارات شهرية", "3-5 سنوات", "Overhaul", "دورة Overhaul لمضخات الحريق كل 3-5 سنوات.", "Fire pump OEM"),
  rule("SFT-SCV", "معايرة دورية", "2-5 سنوات", "معايرة", "معايرة كل 3 سنوات تقريبا واستبدال النوابض والأقراص حسب تقرير الاختبار.", "Safety valve workshop"),

  rule("GEN-FST", "عند الكسر أو التآكل", "غير ثابت", "تصحيحي", "إدارة كمخزون استهلاكي حسب أوامر الصيانة دون جدول زمني ثابت.", "Special fastener stock"),
  rule("GEN-SEA", "عند كل تفكيك", "حسب صلاحية التخزين", "استهلاكي", "يربط الاستهلاك بعدد أوامر العمل التي تتضمن تفكيكا.", "Sealing material stock"),
  rule("GEN-LUB", "خطة تزييت", "3-5 سنوات تخزين", "مخطط + صلاحية", "متابعة تواريخ الإنتاج وانتهاء الصلاحية وجدولة التشحيم حسب ساعات التشغيل.", "Lubricant OEM spec"),
  rule("GEN-HOS", "فحص تشقق وتصلب", "3-10 سنوات", "فحص سنوي", "استبدال وقائي للخراطيم عالية الضغط كل 3-5 سنوات.", "Hose pressure standard"),
  rule("MTR", "30,000-50,000 ساعة", "10-15 سنة", "فحص حراري + محامل", "قياس مقاومة العزل دورياً، فحص حرارة اللفائف، واستبدال المحامل كل 20,000 ساعة.", "OpenMotor CIANO_1_42 / IEC 60034"),
  rule("IGP", "15,000-30,000 ساعة", "5-8 سنوات", "فحص الخلوص والتروس", "فحص خلوص الترس الداخلي والهلال (<0.10mm) واستبدال الأختام عند التفكيك.", "DIN 3960 / IceSL Parametric"),
  rule("CNV", "20,000 ساعة", "5-10 سنوات", "استبدال معياري BOM", "فحص محامل 688 الستة وشد الحزام شهرياً وتأمين قطع التجميع من BOM.", "Kaikaku 3030 Modular Spec"),
  rule("FST-ISO", "حسب عزم الشد", "طويل الأمد", "استبدال عند الفك الحرج", "استبدال البراغي عالية الشد 12.9 عند ظهور إجهاد في الأسنان اللولبية.", "ISO 4762 / DIN 912")
];

const state = {
  dashboard: null,
  suppliers,
  roles,
  currentUser: null,
  currentCompany: null,
  outputLog: [],
  workflows: [],
  datasetRules: [],
  activeDrawingIndex: 0,
  currentPartsCategory: "all",
  currentRole: "SUPPLY_OFFICER",
  modalViewMode: "2d",
  cad3dController: null,
  zoomLevel: 1
};

const INDUSTRIAL_DATASET_DRAWING_RULES = [
  { keywords: ["bearing", "cwrU bearing", "ball bearing", "رولمان", "محمل"], drawing: "bearing" },
  { keywords: ["gearbox", "gear", "علبة تروس", "ترس"], drawing: "compressor" },
  { keywords: ["hydraulic", "مضخة", "pump"], drawing: "pump" },
  { keywords: ["valve", "صمام"], drawing: "valve" },
  { keywords: ["gasket", "packing", "seal", "حابك", "أختام"], drawing: "seal" },
  { keywords: ["impeller", "دفاع"], drawing: "impeller" },
  { keywords: ["coupling", "وصلة"], drawing: "coupling" },
  { keywords: ["fastener", "bolt", "washer", "nut", "مسمار", "صامولة"], drawing: "fastener" },
  { keywords: ["filter", "strainer", "فلتر"], drawing: "filter" },
  { keywords: ["spring", "نابض"], drawing: "spring" },
  { keywords: ["compressor", "ضاغط", "turbine"], drawing: "compressor" },
  { keywords: ["breaker", "contactor", "relay", "قاطع", "كونتاكتور", "مرحل"], drawing: "breaker" },
  { keywords: ["sensor", "transmitter", "switch", "gauge", "حساس", "مرسل", "مقياس"], drawing: "transmitter" },
  { keywords: ["camera", "cctv", "كاميرا"], drawing: "camera" }
];

const viewTitles = {
  dashboard: "لوحة القيادة",
  catalog: "كتالوج المخزون",
  lifecycle: "دورة حياة القطع",
  procurement: "المشتريات والجرد",
  matrix: "مصفوفة ABC-VED",
  parts: "قطع الغيار",
  workflow: "مسار الموافقات",
  reports: "التقارير"
};

document.addEventListener("DOMContentLoaded", async () => {
  bindAuthActions();
  bindNavigation();
  bindCatalogControls();
  bindPartsControls();
  bindRoleSelector();
  bindWorkflowControls();
  bindProcurementActions();
  bindPrintActions();
  bindDrawingModal();
  document.getElementById("exportReportBtn").addEventListener("click", loadReport);
  const session = loadSession();
  if (session) {
    enterCompanySession(session);
    await loadData();
  } else {
    showAuthScreen();
  }
});

function part(code, name, arabicName, system, manufacturer, supplierId, vedClass, unitPrice, annualConsumptionQty, currentStock, safetyStock, leadTimeDays, targetMatrix, note) {
  return {
    id: code,
    code,
    name,
    arabicName,
    system,
    category: system,
    type: name,
    manufacturer,
    supplierId,
    stockType: system === "مواد عامة" ? "MATERIALS_SUPPLIES" : "SAFETY_STOCK",
    vedClass,
    unitPrice,
    annualConsumptionQty,
    currentStock,
    safetyStock,
    minStock: Math.max(1, Math.floor(safetyStock * 0.6)),
    averageLeadTimeDays: leadTimeDays,
    locationCode: `BIS-${system.slice(0, 3)}-${code.slice(-3)}`,
    targetMatrix,
    note
  };
}

function rule(prefix, operatingLife, calendarLife, replacementMode, recommendation, manufacturerStandard) {
  return { prefix, operatingLife, calendarLife, replacementMode, recommendation, manufacturerStandard };
}

function bindNavigation() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.view;
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".view").forEach((section) => section.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(view).classList.add("active");
      document.getElementById("pageTitle").textContent = viewTitles[view];
      if (view === "reports") loadReport();
    });
  });
}

function bindCatalogControls() {
  document.getElementById("catalogSearch").addEventListener("input", renderCatalog);
  document.getElementById("catalogFilter").addEventListener("change", renderCatalog);
  document.getElementById("lifecycleSearch").addEventListener("input", renderLifecycle);
  document.getElementById("lifecycleFilter").addEventListener("change", renderLifecycle);
}

function bindAuthActions() {
  document.querySelectorAll(".auth-tab").forEach((button) => {
    button.addEventListener("click", () => {
      const tab = button.dataset.authTab;
      document.querySelectorAll(".auth-tab").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".auth-form").forEach((form) => form.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(`${tab === "login" ? "login" : tab === "manager" ? "managerSignup" : "employeeSignup"}Form`).classList.add("active");
      setAuthMessage("");
    });
  });

  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("managerSignupForm").addEventListener("submit", handleManagerSignup);
  document.getElementById("employeeSignupForm").addEventListener("submit", handleEmployeeSignup);
  document.getElementById("logoutBtn").addEventListener("click", logout);
  document.getElementById("copyCompanyCodeBtn").addEventListener("click", copyCompanyCode);
  const demoBtn = document.getElementById("demoLoginBtn");
  if (demoBtn) demoBtn.addEventListener("click", handleDemoLogin);
}

async function handleDemoLogin() {
  const demoEmail = "demo@sonatrach-biskra.dz";
  const companies = loadCompanies();
  const users = loadUsers();
  let company = companies.find((c) => c.code === "SDZ-SONA26");
  if (!company) {
    company = {
      id: "CMP-DEMO-SONA26",
      name: "سوناطراك بسكرة — القالب الصناعي المتقدم",
      sector: "industrial",
      code: "SDZ-SONA26",
      createdAt: new Date().toISOString()
    };
    companies.push(company);
    saveCompanies(companies);
  }
  let user = users.find((u) => u.email === demoEmail);
  if (!user) {
    user = {
      id: "USR-DEMO-ADMIN",
      fullName: "مهندس التموين والصيانة (تجريبي)",
      email: demoEmail,
      password: "demo",
      role: "MANAGER",
      companyId: company.id,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users);
  }
  saveSession({ userId: user.id, companyId: company.id });
  enterCompanySession({ user, company });
  await seedCompanyIfEmpty();
  await loadData();
  pushOutputLog("دخول تجريبي فوري إلى القالب الصناعي المتقدم (مع CAD 3D و BOM).", "نجاح");
  showToast("مرحباً بك في القالب الصناعي المتقدم! يمكنك استكشاف CAD 3D و BOM ومسار الموافقات.");
}

function bindPartsControls() {
  const searchEl = document.getElementById("partsSearch");
  const selectEl = document.getElementById("partsCategorySelect");
  const galleryBtn = document.getElementById("openAllDrawingsBtn");

  if (selectEl && window.SmartStockDrawings && window.SmartStockDrawings.PART_CATEGORIES) {
    selectEl.innerHTML = window.SmartStockDrawings.PART_CATEGORIES
      .map((cat) => `<option value="${cat.key}">${cat.icon} ${cat.label}</option>`)
      .join("");
    selectEl.addEventListener("change", () => {
      state.currentPartsCategory = selectEl.value || "all";
      renderPartsCategoryBar();
      if (state.dashboard) renderPartsTable(state.dashboard.classified, state.dashboard.predictions);
    });
  }

  if (searchEl) {
    searchEl.addEventListener("input", () => {
      if (state.dashboard) renderPartsTable(state.dashboard.classified, state.dashboard.predictions);
    });
  }

  if (galleryBtn) {
    galleryBtn.addEventListener("click", () => {
      const list = getFilteredParts();
      if (list.length > 0) {
        openDrawingModal(list[0], true);
      } else {
        showToast("لا توجد قطع مطابقة لفتح المعرض.", "warning");
      }
    });
  }
}

function bindRoleSelector() {
  const select = document.getElementById("roleSelect");
  if (!select) return;
  select.addEventListener("change", () => {
    state.currentRole = select.value;
    updateRolePermissionsBadge();
    const roleObj = roles.find((r) => r.code === state.currentRole);
    if (roleObj) {
      pushOutputLog(`تبديل واجهة المستخدم إلى: ${roleObj.label}`, "معلومة");
      showToast(`الواجهة النشطة: ${roleObj.label}`);
    }
  });
}

function updateRolePermissionsBadge() {
  const badge = document.getElementById("rolePermissionsBadge");
  if (!badge) return;
  const roleObj = roles.find((r) => r.code === state.currentRole) || roles[0];
  badge.innerHTML = `
    <strong>الصلاحيات النشطة:</strong>
    <div>${(roleObj.permissions || []).map((p) => `<span>${escapeHtml(p)}</span>`).join("")}</div>
  `;
}

function bindWorkflowControls() {
  const newBtn = document.getElementById("newWorkflowBtn");
  if (newBtn) {
    newBtn.addEventListener("click", () => {
      const classified = state.dashboard ? state.dashboard.classified : classifyAbcVed(spareParts);
      const predictions = state.dashboard ? state.dashboard.predictions : classified.map((p) => predictReorderPoint(p));
      const candidate =
        classified.find((p) => {
          const pred = predictions.find((r) => r.partCode === p.code);
          return pred && ["CRITICAL", "HIGH"].includes(pred.alertLevel);
        }) || classified[0];
      if (candidate) createPurchaseWorkflow(candidate);
    });
  }
}

function bindProcurementActions() {
  document.getElementById("purchaseForm").addEventListener("submit", handlePurchaseSubmit);
  document.getElementById("excelFileInput").addEventListener("change", handleExcelCsvImport);
  document.getElementById("downloadTemplateBtn").addEventListener("click", downloadCsvTemplate);
}

function bindPrintActions() {
  document.getElementById("printInterfaceBtn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("printContentBtn").addEventListener("click", () => {
    const activeView = document.querySelector(".view.active");
    const title = document.getElementById("pageTitle").textContent;
    printElement(activeView, title);
  });

  document.querySelectorAll("[data-print-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.printTarget);
      const title = target.querySelector("h2, h3") ? target.querySelector("h2, h3").textContent : "محتوى المنصة";
      printElement(target, title);
    });
  });
}

async function handleLogin(event) {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(event.currentTarget).entries());
  const users = loadUsers();
  const user = users.find((item) => item.email.toLowerCase() === input.email.toLowerCase() && item.password === input.password);

  if (!user) {
    setAuthMessage("البريد الإلكتروني أو الرقم السري غير صحيح.");
    return;
  }

  const companies = loadCompanies();
  const company = companies.find((item) => item.id === user.companyId);
  if (!company) {
    setAuthMessage("لم يتم العثور على شركة هذا المستخدم.");
    return;
  }

  saveSession({ userId: user.id, companyId: company.id });
  enterCompanySession({ user, company });
  await loadData();
  pushOutputLog(`تم تسجيل الدخول كمستخدم: ${user.fullName} ضمن الشركة: ${company.name}`, "نجاح");
}

async function handleManagerSignup(event) {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(event.currentTarget).entries());
  const users = loadUsers();

  if (users.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
    setAuthMessage("هذا البريد الإلكتروني مسجل مسبقا.");
    return;
  }

  const company = {
    id: cryptoId("CMP"),
    name: input.companyName,
    sector: input.sector,
    code: generateCompanyCode(),
    createdAt: new Date().toISOString()
  };
  const user = {
    id: cryptoId("USR"),
    fullName: input.fullName,
    email: input.email,
    password: input.password,
    role: "MANAGER",
    companyId: company.id,
    createdAt: new Date().toISOString()
  };

  const companies = loadCompanies();
  companies.push(company);
  users.push(user);
  saveCompanies(companies);
  saveUsers(users);
  saveSession({ userId: user.id, companyId: company.id });
  enterCompanySession({ user, company });
  await seedCompanyIfEmpty();
  await loadData();
  pushOutputLog(`تم إنشاء شركة جديدة: ${company.name} مع كود الشركة ${company.code}`, "نجاح");
  setAuthMessage(`تم إنشاء الشركة. كود شركتك هو: ${company.code}`);
}

async function handleEmployeeSignup(event) {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(event.currentTarget).entries());
  const companies = loadCompanies();
  const company = companies.find((item) => item.code.toUpperCase() === String(input.companyCode).trim().toUpperCase());

  if (!company) {
    setAuthMessage("كود الشركة غير صحيح.");
    return;
  }

  const users = loadUsers();
  if (users.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
    setAuthMessage("هذا البريد الإلكتروني مسجل مسبقا.");
    return;
  }

  const user = {
    id: cryptoId("USR"),
    fullName: input.fullName,
    email: input.email,
    password: input.password,
    role: "EMPLOYEE",
    companyId: company.id,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  saveUsers(users);
  saveSession({ userId: user.id, companyId: company.id });
  enterCompanySession({ user, company });
  await loadData();
  pushOutputLog(`تم انضمام المستخدم ${user.fullName} إلى الشركة ${company.name}`, "نجاح");
}

function enterCompanySession(session) {
  const user = session.user || loadUsers().find((item) => item.id === session.userId);
  const company = session.company || loadCompanies().find((item) => item.id === session.companyId);
  state.currentUser = user;
  state.currentCompany = company;
  document.body.classList.add("authenticated");
  document.body.classList.remove("locked");
  document.getElementById("currentCompanyName").textContent = company.name;
  document.getElementById("currentCompanyCode").textContent = company.code;
  spareParts = mergeSavedParts([], loadSavedParts());
  if (spareParts.length === 0 && user.role === "MANAGER") {
    spareParts = starterPartsForSector(company.sector).map((item) => ({ ...item, isCustom: true }));
    persistCustomParts();
  }
}

function showAuthScreen() {
  document.body.classList.add("locked");
  document.body.classList.remove("authenticated");
}

async function seedCompanyIfEmpty() {
  if (!state.currentCompany) return;
  const existing = loadSavedParts();
  if (existing.length > 0) return;
  spareParts = starterPartsForSector(state.currentCompany.sector).map((item) => ({ ...item, isCustom: true }));
  persistCustomParts();
}

function logout() {
  localStorage.removeItem("saifidridi-stock-session");
  state.currentUser = null;
  state.currentCompany = null;
  spareParts = [];
  showAuthScreen();
  pushOutputLog("تم تسجيل الخروج من المنصة.", "معلومة");
}

function copyCompanyCode() {
  if (!state.currentCompany) return;
  navigator.clipboard?.writeText(state.currentCompany.code);
  showImportResult(`تم نسخ كود الشركة: ${state.currentCompany.code}`);
}

async function loadData() {
  await loadIndustrialDatasetRules();
  loadCompanyWorkflows();
  let dashboard = buildDashboard(spareParts);

  if (location.protocol !== "file:" && !state.currentCompany) {
    try {
      const remoteDashboard = await fetchJson("/api/dashboard");
      if (remoteDashboard && remoteDashboard.classified && remoteDashboard.classified.length >= spareParts.length) {
        dashboard = remoteDashboard;
      }
    } catch (error) {
      console.warn("Using local demo data because the API is not available.", error);
    }
  }

  state.dashboard = dashboard;
  renderRoles();
  renderCatalogFilters();
  renderLifecycleFilters();
  renderPurchaseFormOptions();
  renderKpis(dashboard.kpis);
  renderAlerts(dashboard.predictions, dashboard.classified);
  renderMatrix(dashboard.matrix, dashboard.classified);
  renderPartsCategoryBar();
  renderPartsTable(dashboard.classified, dashboard.predictions);
  renderCatalog();
  renderLifecycle();
  renderMonthlyInventory(dashboard.classified, dashboard.predictions);
  renderWorkflows();
  drawRiskChart(dashboard.classified);
}

async function refreshDashboard() {
  const dashboard = buildDashboard(spareParts);
  state.dashboard = dashboard;
  renderCatalogFilters();
  renderLifecycleFilters();
  renderPurchaseFormOptions();
  renderKpis(dashboard.kpis);
  renderAlerts(dashboard.predictions, dashboard.classified);
  renderMatrix(dashboard.matrix, dashboard.classified);
  renderPartsCategoryBar();
  renderPartsTable(dashboard.classified, dashboard.predictions);
  renderCatalog();
  renderLifecycle();
  renderMonthlyInventory(dashboard.classified, dashboard.predictions);
  renderWorkflows();
  drawRiskChart(dashboard.classified);
}

function renderRoles() {
  const select = document.getElementById("roleSelect");
  select.innerHTML = roles
    .map((role) => `<option value="${role.code}">${role.label}</option>`)
    .join("");
  select.value = state.currentRole || roles[0].code;
  updateRolePermissionsBadge();
}

function renderCatalogFilters() {
  const systems = ["الكل", ...new Set(spareParts.map((item) => item.system))];
  document.getElementById("catalogFilter").innerHTML = systems
    .map((system) => `<option value="${system}">${system}</option>`)
    .join("");
}

function renderLifecycleFilters() {
  const systems = ["الكل", ...new Set(spareParts.map((item) => item.system))];
  document.getElementById("lifecycleFilter").innerHTML = systems
    .map((system) => `<option value="${system}">${system}</option>`)
    .join("");
}

function renderPurchaseFormOptions() {
  const systems = [...new Set([...spareParts.map((item) => item.system), "تقنية المعلومات", "مستلزمات مكتبية", "خدمات عامة", "الأمن والسلامة", "مطاعم وضيافة", "صحة ومخابر", "مواد إنتاج", "قطع غيار", "مواد عامة"])];
  const form = document.getElementById("purchaseForm");
  form.elements.system.innerHTML = systems.map((system) => `<option value="${system}">${system}</option>`).join("");
  form.elements.supplierId.innerHTML = suppliers
    .map((supplier) => `<option value="${supplier.id}">${supplier.name}</option>`)
    .join("");
}

function renderCatalog() {
  const query = document.getElementById("catalogSearch").value.trim().toLowerCase();
  const system = document.getElementById("catalogFilter").value || "الكل";
  const classified = state.dashboard ? state.dashboard.classified : classifyAbcVed(spareParts);

  const rows = classified.filter((item) => {
    const matchesSystem = system === "الكل" || item.system === system;
    const text = `${item.name} ${item.arabicName} ${item.system} ${item.code} ${item.standard || ""} ${item.family || ""} ${(item.tags || []).join(" ")}`.toLowerCase();
    return matchesSystem && text.includes(query);
  });

  document.getElementById("catalogGrid").innerHTML = rows
    .map((item) => `
      <article class="catalog-card">
        <div class="part-illustration-wrap">
          ${partIllustrationSvg(item)}
          <span class="part-shadow"></span>
          <div class="cad-card-badges">
            <span class="cad-pill">3D CAD</span>
            ${Array.isArray(item.bom) && item.bom.length ? `<span class="cad-pill bom">BOM ×${item.bom.length}</span>` : ""}
          </div>
        </div>
        <div class="catalog-card-head">
          <span>${item.system}</span>
          <strong class="badge ${item.riskColor}">${item.matrixClass}</strong>
        </div>
        <h3>${item.arabicName}</h3>
        <p>${item.name}</p>
        ${item.standard ? `<div class="catalog-std-tag">${escapeHtml(item.standard)}</div>` : ""}
        <dl>
          <div><dt>VED</dt><dd>${translateVed(item.vedClass)}</dd></div>
          <div><dt>القيمة السنوية</dt><dd>${formatMoney(item.annualConsumptionValue)}</dd></div>
          <div><dt>المورد</dt><dd>${supplierName(item.supplierId)}</dd></div>
        </dl>
        <button class="secondary-button drawing-open-btn" type="button" data-code="${item.code}">معاينة 2D/3D والمواصفات</button>
        <small>${policyFor(item)} ${item.note}</small>
      </article>
    `)
    .join("");

  document.querySelectorAll(".drawing-open-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const code = button.dataset.code;
      const partItem = classified.find((row) => row.code === code);
      if (partItem) openDrawingModal(partItem);
    });
  });
}

function partIllustrationSvg(item) {
  if (window.SmartStockDrawings && window.SmartStockDrawings.renderPartIllustration) {
    return window.SmartStockDrawings.renderPartIllustration(item);
  }
  const mappedAsset = mappedDrawingAsset(item);
  if (mappedAsset) {
    return `<img class="part-illustration mapped-asset" src="${mappedAsset}" alt="${escapeHtml(item.arabicName || item.name || "part drawing")}" />`;
  }

  const byName = illustrationByPartName(item);
  if (byName) return byName;

  const drawingCode = String(item.drawingCode || "").toLowerCase();
  if (drawingCode) return illustrationByCode(drawingCode);
  const code = item.code || "";
  const s = item.system || "";
  if (code.startsWith("PMP-IMP")) return impellerSvg();
  if (code.startsWith("PMP-SEAL")) return sealSvg();
  if (code.startsWith("PMP")) return pumpSvg();
  if (code.startsWith("ELC-BRK")) return breakerSvg();
  if (code.startsWith("ELC")) return electricSvg();
  if (code.startsWith("INS-PRS") || code.startsWith("INS-TMP") || code.startsWith("INS-LVL")) return transmitterSvg();
  if (code.startsWith("INS")) return instrumentSvg();
  if (code.startsWith("SFT")) return safetySvg();
  if (code.startsWith("CMP")) return compressorSvg();
  if (s.includes("المضخات") || s.includes("الضواغط")) return pumpSvg();
  if (s.includes("الكهربائية") || s.includes("تقنية المعلومات")) return electricSvg();
  if (s.includes("التحكم") || s.includes("القياس")) return instrumentSvg();
  if (s.includes("السلامة")) return safetySvg();
  return genericBoxSvg();
}

function mappedDrawingAsset(item) {
  // Ready for one-by-one real SVG/PNG mapping when assets are provided.
  // Example:
  // const map = { "PMP-SEAL-001": "assets/parts/pmp-seal-001.svg" };
  const map = {};
  return map[item.code] || "";
}

function illustrationByPartName(item) {
  const text = `${item.arabicName || ""} ${item.name || ""}`.toLowerCase();
  const expandedDatasetDrawing = datasetDrivenDrawingExpanded(text);
  if (expandedDatasetDrawing) return illustrationByCode(expandedDatasetDrawing);
  const datasetDrawing = datasetDrivenDrawing(text);
  if (datasetDrawing) return illustrationByCode(datasetDrawing);
  const industrialKeywords = ["bearing", "محمل", "رولمان", "valve", "صمام", "gasket", "حابك", "packing", "impeller", "دفاع", "coupling", "وصلة", "spring", "نابض", "filter", "فلتر", "fastener", "bolt", "مسمار", "seal", "أختام"];

  if (hasAny(text, ["bearing", "محمل", "رولمان"])) return bearingSketchSvg();
  if (hasAny(text, ["valve", "صمام"])) return valveSketchSvg();
  if (hasAny(text, ["gasket", "حابك", "packing"])) return gasketSketchSvg();
  if (hasAny(text, ["coupling", "وصلة"])) return couplingSketchSvg();
  if (hasAny(text, ["fastener", "bolt", "مسمار", "washer", "صامولة"])) return fastenerSketchSvg();
  if (hasAny(text, ["filter", "فلتر", "strainer"])) return filterSketchSvg();
  if (hasAny(text, ["spring", "نابض"])) return springSketchSvg();
  if (hasAny(text, ["impeller", "دفاع"])) return impellerSketchSvg();
  if (hasAny(text, ["seal", "أختام"])) return sealSketchSvg();
  if (hasAny(text, industrialKeywords)) return pumpSketchSvg();

  if (hasAny(text, ["كاميرا", "camera", "cctv"])) return cameraSvg();
  if (hasAny(text, ["حساس", "sensor", "transmitter", "switch", "gauge"])) return transmitterSvg();
  if (hasAny(text, ["قاطع", "breaker", "trip unit"])) return breakerSvg();
  if (hasAny(text, ["مضخة", "pump"])) return pumpSvg();
  if (hasAny(text, ["دفاع", "impeller"])) return impellerSvg();
  if (hasAny(text, ["seal", "أختام", "حشوات", "packing"])) return sealSvg();
  if (hasAny(text, ["ضاغط", "compressor", "turbine"])) return compressorSvg();
  if (hasAny(text, ["لوحة", "board", "panel", "ups"])) return electricSvg();
  if (hasAny(text, ["لابتوب", "حاسوب", "laptop", "computer"])) return laptopSvg();
  if (hasAny(text, ["toner", "printer", "طابعة", "حبر"])) return printerSvg();
  if (hasAny(text, ["glove", "قفازات"])) return glovesSvg();

  return null;
}

function hasAny(text, keywords) {
  return keywords.some((key) => text.includes(key));
}

function datasetDrivenDrawing(text) {
  for (const rule of INDUSTRIAL_DATASET_DRAWING_RULES) {
    if (rule.keywords.some((key) => text.includes(String(key).toLowerCase()))) {
      return rule.drawing;
    }
  }
  return "";
}

function datasetDrivenDrawingExpanded(text) {
  if (!state.datasetRules.length) return "";
  for (const rule of state.datasetRules) {
    if (rule.keywords.some((key) => text.includes(key))) {
      return rule.drawing;
    }
  }
  return "";
}

async function loadIndustrialDatasetRules() {
  if (state.datasetRules.length) return;
  try {
    const response = await fetch("data/awesome-industrial-datasets.csv");
    if (!response.ok) return;
    const csv = await response.text();
    const rows = parseDelimitedText(csv);
    state.datasetRules = buildDatasetRules(rows);
  } catch {
    state.datasetRules = [];
  }
}

function buildDatasetRules(rows) {
  const buckets = {
    bearing: ["bearing"],
    pump: ["pump", "hydraulic"],
    valve: ["valve"],
    seal: ["seal", "gasket", "packing"],
    impeller: ["impeller"],
    coupling: ["coupling"],
    fastener: ["fastener", "bolt", "nut", "washer"],
    filter: ["filter", "strainer"],
    spring: ["spring"],
    compressor: ["compressor", "gearbox", "turbine", "milling"],
    breaker: ["breaker", "relay", "contactor", "electrical grid", "power plant"],
    transmitter: ["sensor", "transmitter", "switch", "gauge", "scada"],
    camera: ["camera", "cctv", "image", "vision", "inspection", "defect"]
  };

  const rules = [];
  Object.entries(buckets).forEach(([drawing, anchors]) => {
    const keywords = new Set(anchors);
    rows.forEach((row) => {
      const name = String(row.name || row.Name || "").toLowerCase();
      if (!name) return;
      if (anchors.some((anchor) => name.includes(anchor))) {
        keywords.add(name);
        tokenize(name).forEach((token) => keywords.add(token));
      }
    });
    rules.push({ drawing, keywords: Array.from(keywords).filter((k) => k.length >= 4) });
  });
  return rules;
}

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function sketchFrame(inner) {
  return `<svg class="part-illustration sketch" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.12)"/>
    ${inner}
  </svg>`;
}

function pumpSketchSvg() {
  return sketchFrame(`
    <rect x="42" y="74" width="126" height="32" rx="7" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="72" cy="90" r="18" fill="#f8fafc" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="72" cy="90" r="7" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <rect x="148" y="58" width="42" height="22" rx="5" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <line x1="45" y1="104" x2="164" y2="104" stroke="#556670" stroke-width="1.5" stroke-dasharray="4 3"/>
  `);
}

function bearingSketchSvg() {
  return sketchFrame(`
    <circle cx="120" cy="82" r="34" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="120" cy="82" r="21" fill="#ffffff" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="120" cy="82" r="8" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <circle cx="147" cy="82" r="4" fill="#6b7f8a"/><circle cx="93" cy="82" r="4" fill="#6b7f8a"/>
  `);
}

function valveSketchSvg() {
  return sketchFrame(`
    <rect x="70" y="70" width="100" height="26" rx="6" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <line x1="58" y1="83" x2="70" y2="83" stroke="#2f3f46" stroke-width="3"/>
    <line x1="170" y1="83" x2="184" y2="83" stroke="#2f3f46" stroke-width="3"/>
    <circle cx="120" cy="56" r="12" fill="#f8fafc" stroke="#2f3f46" stroke-width="2"/>
    <line x1="120" y1="68" x2="120" y2="70" stroke="#2f3f46" stroke-width="2"/>
  `);
}

function gasketSketchSvg() {
  return sketchFrame(`
    <ellipse cx="120" cy="82" rx="42" ry="30" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <ellipse cx="120" cy="82" rx="24" ry="16" fill="#ffffff" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="92" cy="82" r="3" fill="#6b7f8a"/><circle cx="148" cy="82" r="3" fill="#6b7f8a"/>
  `);
}

function couplingSketchSvg() {
  return sketchFrame(`
    <rect x="74" y="72" width="34" height="22" rx="5" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <rect x="132" y="72" width="34" height="22" rx="5" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <rect x="108" y="75" width="24" height="16" rx="4" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <line x1="62" y1="83" x2="74" y2="83" stroke="#2f3f46" stroke-width="3"/>
    <line x1="166" y1="83" x2="178" y2="83" stroke="#2f3f46" stroke-width="3"/>
  `);
}

function fastenerSketchSvg() {
  return sketchFrame(`
    <polygon points="120,52 136,60 136,76 120,84 104,76 104,60" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="120" cy="68" r="5" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <rect x="115" y="84" width="10" height="24" rx="3" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
  `);
}

function filterSketchSvg() {
  return sketchFrame(`
    <rect x="96" y="50" width="48" height="60" rx="8" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <line x1="104" y1="58" x2="104" y2="102" stroke="#60717b" stroke-width="1.5"/>
    <line x1="112" y1="58" x2="112" y2="102" stroke="#60717b" stroke-width="1.5"/>
    <line x1="120" y1="58" x2="120" y2="102" stroke="#60717b" stroke-width="1.5"/>
    <line x1="128" y1="58" x2="128" y2="102" stroke="#60717b" stroke-width="1.5"/>
    <line x1="136" y1="58" x2="136" y2="102" stroke="#60717b" stroke-width="1.5"/>
  `);
}

function springSketchSvg() {
  return sketchFrame(`
    <path d="M70 90 C82 64,94 116,106 90 C118 64,130 116,142 90 C154 64,166 116,178 90" fill="none" stroke="#2f3f46" stroke-width="3"/>
    <line x1="62" y1="90" x2="70" y2="90" stroke="#2f3f46" stroke-width="3"/>
    <line x1="178" y1="90" x2="186" y2="90" stroke="#2f3f46" stroke-width="3"/>
  `);
}

function impellerSketchSvg() {
  return sketchFrame(`
    <circle cx="120" cy="82" r="30" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <path d="M120 54 Q136 74 120 82 Q104 90 120 110 Q90 94 90 82 Q90 70 120 54Z" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <path d="M150 82 Q128 96 120 82 Q112 68 90 82 Q104 58 120 54 Q136 50 150 82Z" fill="#eef2f5" stroke="#2f3f46" stroke-width="1.5"/>
    <circle cx="120" cy="82" r="6" fill="#ffffff" stroke="#2f3f46" stroke-width="1.5"/>
  `);
}

function sealSketchSvg() {
  return sketchFrame(`
    <circle cx="120" cy="82" r="32" fill="#eef2f5" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="120" cy="82" r="20" fill="#ffffff" stroke="#2f3f46" stroke-width="2"/>
    <circle cx="120" cy="82" r="7" fill="#dbe5ea" stroke="#2f3f46" stroke-width="1.5"/>
    <line x1="88" y1="82" x2="152" y2="82" stroke="#60717b" stroke-width="1.2" stroke-dasharray="3 3"/>
  `);
}

function illustrationByCode(code) {
  if (code === "pump") return pumpSvg();
  if (code === "impeller") return impellerSvg();
  if (code === "seal") return sealSvg();
  if (code === "compressor") return compressorSvg();
  if (code === "breaker") return breakerSvg();
  if (code === "electric") return electricSvg();
  if (code === "transmitter") return transmitterSvg();
  if (code === "instrument") return instrumentSvg();
  if (code === "safety") return safetySvg();
  return genericBoxSvg();
}

function sealSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <circle cx="120" cy="82" r="36" fill="#94a3b8"/>
    <circle cx="120" cy="82" r="22" fill="#f8fafc"/>
    <circle cx="120" cy="82" r="9" fill="#334155"/>
    <rect x="80" y="55" width="80" height="12" rx="6" fill="#64748b"/>
  </svg>`;
}

function impellerSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <circle cx="120" cy="82" r="32" fill="#cbd5e1"/>
    <path d="M120 50 Q138 76 120 82 Q102 88 120 114 Q92 96 88 82 Q84 68 120 50Z" fill="#64748b"/>
    <path d="M152 82 Q126 100 120 82 Q114 64 88 82 Q106 54 120 50 Q134 46 152 82Z" fill="#94a3b8"/>
    <circle cx="120" cy="82" r="7" fill="#f8fafc"/>
  </svg>`;
}

function breakerSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="72" y="44" width="96" height="72" rx="10" fill="#1f2937"/>
    <rect x="86" y="60" width="68" height="18" rx="4" fill="#d1d5db"/>
    <rect x="108" y="82" width="24" height="22" rx="4" fill="#ef4444"/>
    <circle cx="120" cy="93" r="5" fill="#fee2e2"/>
  </svg>`;
}

function transmitterSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <circle cx="98" cy="78" r="26" fill="#64748b"/>
    <circle cx="98" cy="78" r="16" fill="#e2e8f0"/>
    <rect x="122" y="62" width="44" height="32" rx="8" fill="#334155"/>
    <rect x="136" y="74" width="16" height="8" rx="3" fill="#93c5fd"/>
  </svg>`;
}

function compressorSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="46" y="74" width="148" height="30" rx="8" fill="#9aa8b2"/>
    <rect x="60" y="58" width="46" height="18" rx="6" fill="#475569"/>
    <rect x="114" y="54" width="68" height="20" rx="6" fill="#64748b"/>
    <circle cx="76" cy="104" r="10" fill="#334155"/>
    <circle cx="166" cy="104" r="10" fill="#334155"/>
  </svg>`;
}

function pumpSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <defs>
      <linearGradient id="metalA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#dfe6e9"/><stop offset="100%" stop-color="#8a9aa3"/>
      </linearGradient>
      <linearGradient id="accentA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>
    <ellipse cx="126" cy="126" rx="80" ry="11" fill="rgba(20,30,40,.18)"/>
    <rect x="40" y="74" width="130" height="34" rx="8" fill="url(#metalA)"/>
    <circle cx="72" cy="92" r="20" fill="url(#accentA)"/>
    <circle cx="72" cy="92" r="8" fill="#f8fafc"/>
    <rect x="150" y="58" width="42" height="24" rx="6" fill="url(#metalA)"/>
    <rect x="164" y="82" width="14" height="30" rx="4" fill="#64748b"/>
  </svg>`;
}

function electricSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <defs>
      <linearGradient id="panelB" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
    </defs>
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="52" y="44" width="136" height="70" rx="10" fill="url(#panelB)"/>
    <rect x="64" y="56" width="50" height="18" rx="4" fill="#334155"/>
    <circle cx="80" cy="92" r="8" fill="#22c55e"/>
    <circle cx="104" cy="92" r="8" fill="#f59e0b"/>
    <circle cx="128" cy="92" r="8" fill="#ef4444"/>
    <rect x="144" y="56" width="30" height="48" rx="4" fill="#475569"/>
  </svg>`;
}

function instrumentSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <circle cx="88" cy="82" r="30" fill="#cbd5e1"/>
    <circle cx="88" cy="82" r="22" fill="#f8fafc"/>
    <line x1="88" y1="82" x2="102" y2="72" stroke="#2563eb" stroke-width="3"/>
    <rect x="128" y="62" width="56" height="40" rx="8" fill="#64748b"/>
    <rect x="138" y="72" width="36" height="8" rx="3" fill="#e2e8f0"/>
    <rect x="146" y="84" width="20" height="8" rx="3" fill="#94a3b8"/>
  </svg>`;
}

function safetySvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <path d="M120 44 L170 64 L160 110 L120 124 L80 110 L70 64 Z" fill="#ef4444"/>
    <path d="M120 56 L156 70 L148 104 L120 116 L92 104 L84 70 Z" fill="#fca5a5"/>
    <rect x="114" y="70" width="12" height="30" rx="4" fill="#7f1d1d"/>
    <circle cx="120" cy="108" r="6" fill="#7f1d1d"/>
  </svg>`;
}

function genericBoxSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="66" y="54" width="108" height="60" rx="10" fill="#94a3b8"/>
    <rect x="78" y="66" width="84" height="36" rx="6" fill="#e2e8f0"/>
    <rect x="102" y="40" width="36" height="16" rx="6" fill="#64748b"/>
  </svg>`;
}

function cameraSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="58" y="62" width="92" height="44" rx="10" fill="#334155"/>
    <circle cx="100" cy="84" r="15" fill="#e2e8f0"/>
    <circle cx="100" cy="84" r="8" fill="#2563eb"/>
    <rect x="146" y="74" width="32" height="16" rx="4" fill="#64748b"/>
    <rect x="168" y="84" width="28" height="8" rx="4" fill="#94a3b8"/>
  </svg>`;
}

function laptopSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="74" y="48" width="92" height="50" rx="6" fill="#475569"/>
    <rect x="82" y="56" width="76" height="34" rx="4" fill="#93c5fd"/>
    <path d="M58 104 H182 L172 114 H68 Z" fill="#64748b"/>
    <rect x="108" y="106" width="24" height="4" rx="2" fill="#cbd5e1"/>
  </svg>`;
}

function printerSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <rect x="64" y="64" width="112" height="42" rx="8" fill="#475569"/>
    <rect x="84" y="48" width="72" height="18" rx="4" fill="#e2e8f0"/>
    <rect x="90" y="78" width="60" height="18" rx="3" fill="#f8fafc"/>
    <circle cx="160" cy="84" r="4" fill="#22c55e"/>
  </svg>`;
}

function glovesSvg() {
  return `<svg class="part-illustration" viewBox="0 0 240 150" aria-hidden="true">
    <ellipse cx="120" cy="126" rx="78" ry="10" fill="rgba(20,30,40,.16)"/>
    <path d="M96 56 C98 50,106 50,108 56 L108 74 L112 74 L112 54 C114 48,122 48,124 54 L124 74 L128 74 L128 58 C130 52,138 52,140 58 L140 78 C140 92,132 104,120 110 C108 104,100 92,100 78 Z" fill="#93c5fd"/>
    <rect x="102" y="108" width="36" height="10" rx="5" fill="#60a5fa"/>
  </svg>`;
}

let currentModalItem = null;
let currentModalParts = [];

function bindDrawingModal() {
  document.getElementById("closeDrawingBtn").addEventListener("click", closeDrawingModal);
  document.getElementById("drawingModal").addEventListener("click", (event) => {
    if (event.target.id === "drawingModal") closeDrawingModal();
  });
  document.getElementById("printDrawingBtn").addEventListener("click", () => {
    const title = document.getElementById("drawingModalTitle").textContent || "الرسم الفني";
    const canvas = document.getElementById("drawingModalCanvas");
    printElement(canvas, title);
  });
  document.getElementById("exportDrawingPngBtn").addEventListener("click", exportDrawingAsPng);
  const stepBtn = document.getElementById("downloadStepBtn");
  if (stepBtn) {
    stepBtn.addEventListener("click", () => {
      if (currentModalItem) downloadStepFile(currentModalItem);
    });
  }

  // 2D / 3D Mode Switcher & 3D CAD Controls
  const mode2dBtn = document.getElementById("mode2dBtn");
  const mode3dBtn = document.getElementById("mode3dBtn");
  if (mode2dBtn && mode3dBtn) {
    mode2dBtn.addEventListener("click", () => switchViewerMode("2d"));
    mode3dBtn.addEventListener("click", () => switchViewerMode("3d"));
  }

  const explodeRange = document.getElementById("cadExplodeRange");
  if (explodeRange) {
    explodeRange.addEventListener("input", () => {
      if (state.cad3dController) state.cad3dController.setExplode(Number(explodeRange.value) / 100);
    });
  }

  const wireBtn = document.getElementById("cadWireframeBtn");
  if (wireBtn) {
    wireBtn.addEventListener("click", () => {
      if (!state.cad3dController) return;
      const isWire = state.cad3dController.toggleWireframe();
      wireBtn.classList.toggle("active", isWire);
    });
  }

  const simBtn = document.getElementById("cadSimBtn");
  if (simBtn) {
    simBtn.addEventListener("click", () => {
      if (!state.cad3dController) return;
      const isSim = state.cad3dController.toggleSimulation();
      simBtn.classList.toggle("active", isSim);
    });
  }

  const reset3dBtn = document.getElementById("cadResetBtn");
  if (reset3dBtn) {
    reset3dBtn.addEventListener("click", () => {
      if (!state.cad3dController) return;
      state.cad3dController.resetCamera();
      if (explodeRange) explodeRange.value = "0";
    });
  }

  // Quick navigation inside modal
  const partSelect = document.getElementById("drawingPartSelect");
  if (partSelect) {
    partSelect.addEventListener("change", () => {
      const selectedCode = partSelect.value;
      const target = currentModalParts.find((p) => p.code === selectedCode);
      if (target) openDrawingModal(target);
    });
  }

  const prevBtn = document.getElementById("prevDrawingBtn");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (!currentModalParts.length || !currentModalItem) return;
      const currentIndex = currentModalParts.findIndex((p) => p.code === currentModalItem.code);
      const prevIndex = (currentIndex - 1 + currentModalParts.length) % currentModalParts.length;
      openDrawingModal(currentModalParts[prevIndex]);
    });
  }

  const nextBtn = document.getElementById("nextDrawingBtn");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (!currentModalParts.length || !currentModalItem) return;
      const currentIndex = currentModalParts.findIndex((p) => p.code === currentModalItem.code);
      const nextIndex = (currentIndex + 1) % currentModalParts.length;
      openDrawingModal(currentModalParts[nextIndex]);
    });
  }

  // Zoom controls
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");

  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      state.zoomLevel = Math.min(2.4, (state.zoomLevel || 1) + 0.2);
      applyZoom();
    });
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      state.zoomLevel = Math.max(0.6, (state.zoomLevel || 1) - 0.2);
      applyZoom();
    });
  }
  if (zoomResetBtn) {
    zoomResetBtn.addEventListener("click", () => {
      state.zoomLevel = 1;
      applyZoom();
    });
  }

  // Modal tab buttons
  document.querySelectorAll(".modal-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".modal-tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".modal-tab-content").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      const targetContent = document.getElementById(`modalTab${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
      if (targetContent) targetContent.classList.add("active");
    });
  });

  // Keyboard navigation inside modal (ESC to close, Left/Right arrows to flip)
  document.addEventListener("keydown", (event) => {
    const modal = document.getElementById("drawingModal");
    if (!modal || !modal.classList.contains("open")) return;
    if (event.key === "Escape") closeDrawingModal();
    if (event.key === "ArrowRight") {
      const prev = document.getElementById("prevDrawingBtn");
      if (prev) prev.click();
    }
    if (event.key === "ArrowLeft") {
      const next = document.getElementById("nextDrawingBtn");
      if (next) next.click();
    }
  });
}

function applyZoom() {
  const svg = document.querySelector("#drawingModalCanvas svg");
  if (svg) {
    svg.style.transform = `scale(${state.zoomLevel || 1})`;
  }
}

function openDrawingModal(item) {
  if (!item) return;
  currentModalItem = item;
  currentModalParts = state.dashboard ? state.dashboard.classified : spareParts;
  state.zoomLevel = 1;

  const modal = document.getElementById("drawingModal");
  const meta = `${item.code} · ${item.system || ""} · المصنع: ${item.manufacturer || ""}`;

  document.getElementById("drawingModalTitle").innerHTML = `${escapeHtml(item.arabicName || item.name)} <span style="font-size:13px; font-weight:normal; color:#64748b;">(${escapeHtml(item.name || "")})</span>`;
  document.getElementById("drawingModalMeta").textContent = meta;

  const badge = document.getElementById("drawingModalCategoryBadge");
  if (badge) {
    badge.textContent = item.system || "قطع الغيار";
  }

  // Populate quick-select dropdown
  const partSelect = document.getElementById("drawingPartSelect");
  if (partSelect && currentModalParts.length) {
    partSelect.innerHTML = currentModalParts.map((p) => `
      <option value="${p.code}" ${p.code === item.code ? "selected" : ""}>${p.code} - ${p.arabicName}</option>
    `).join("");
  }

  // Get schematic data
  let schematicData = null;
  if (window.SmartStockDrawings && window.SmartStockDrawings.getPartSchematicData) {
    schematicData = window.SmartStockDrawings.getPartSchematicData(item);
  }

  // Render SVG
  const canvas = document.getElementById("drawingModalCanvas");
  canvas.innerHTML = partIllustrationSvg(item);
  applyZoom();

  // Render hotspots tags and wire interaction
  const hotspotsList = document.getElementById("drawingHotspotsList");
  const hotspots = (schematicData && schematicData.hotspots) ? schematicData.hotspots : [];

  if (hotspotsList) {
    if (hotspots.length > 0) {
      hotspotsList.innerHTML = `
        <span style="font-size:11px; font-weight:bold; color:#475569; width:100%;">المكونات الفنية ونقاط الفحص (انقر لإظهار الشرح والتوصية):</span>
        ${hotspots.map((spot, idx) => `
          <button class="hotspot-tag" type="button" data-spot-id="${spot.id || idx + 1}">
            <span class="hotspot-tag-num">${idx + 1}</span>
            <span>${spot.titleAr}</span>
          </button>
        `).join("")}
        <div id="hotspotActiveNote" class="hotspot-active-note" style="display:none; width:100%;"></div>
      `;

      // Bind hotspot tag click & hover
      hotspotsList.querySelectorAll(".hotspot-tag").forEach((btn) => {
        const spotId = btn.dataset.spotId;
        const spotData = hotspots.find((s, idx) => (s.id || idx + 1) == spotId);

        btn.addEventListener("mouseenter", () => highlightHotspot(spotId, spotData));
        btn.addEventListener("click", () => highlightHotspot(spotId, spotData, true));
      });

      // Bind SVG hotspot pin click
      canvas.querySelectorAll(".svg-hotspot-group").forEach((group) => {
        const spotId = group.dataset.spotId;
        const spotData = hotspots.find((s, idx) => (s.id || idx + 1) == spotId);

        group.addEventListener("click", (e) => {
          e.stopPropagation();
          highlightHotspot(spotId, spotData, true);
        });
        group.addEventListener("mouseenter", () => highlightHotspot(spotId, spotData));
      });
    } else {
      hotspotsList.innerHTML = `<span style="font-size:11px; color:#64748b;">رسم هندسي توضيحي للقطعة والمكونات</span>`;
    }
  }

  // Populate Tab 1: Specs & Standards
  const tabSpecs = document.getElementById("modalTabSpecs");
  if (tabSpecs) {
    const standard = item.standard || (schematicData ? schematicData.standard : "معايير الجودة الصناعية OEM");
    const materials = schematicData ? schematicData.materials : "سبائك معدنية ومطاطيات متوافقة مع معايير التشغيل";
    const description = schematicData ? schematicData.description : item.note || "";
    const checklist = (schematicData && schematicData.inspectionChecklist) ? schematicData.inspectionChecklist : [
      "فحص الأبعاد الهندسية والتوافق التداخلي.",
      "فحص عدم وجود خدوش أو تآكل ميكانيكي.",
      "مطابقة شهادة الاختبار الفني من المصنع."
    ];
    const decodedSegments = (window.SmartStockDrawings && window.SmartStockDrawings.decodePartCode)
      ? window.SmartStockDrawings.decodePartCode(item)
      : [];
    const attrs = item.attributes && Object.keys(item.attributes).length ? item.attributes : null;
    const tags = Array.isArray(item.tags) ? item.tags : [];

    tabSpecs.innerHTML = `
      <div class="spec-grid">
        <div class="spec-card">
          <h4>📌 التوصيف والمعايير القياسية</h4>
          <p style="margin:0 0 8px; font-size:12px; color:#334155; line-height:1.6;">${escapeHtml(description)}</p>
          <dl>
            <div><dt>المعيار الهندسي</dt><dd>${escapeHtml(standard)}</dd></div>
            <div><dt>العائلة الفنية</dt><dd>${escapeHtml(item.family || item.type || "industrial-part")}</dd></div>
            <div><dt>المواد والخامات</dt><dd>${escapeHtml(materials)}</dd></div>
            <div><dt>المرجع التقني</dt><dd>${escapeHtml(item.technicalReference || item.code)}</dd></div>
            <div><dt>المصنع المعتمد</dt><dd>${escapeHtml(item.manufacturer || "OEM")}</dd></div>
          </dl>
          ${tags.length ? `<div class="tag-pills">${tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("")}</div>` : ""}
        </div>

        ${attrs ? `
        <div class="spec-card">
          <h4>📐 الأبعاد والخصائص الهندسية (Attributes)</h4>
          <dl>
            ${Object.entries(attrs).map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd><code>${escapeHtml(String(v))}</code></dd></div>`).join("")}
          </dl>
        </div>` : ""}

        ${decodedSegments.length ? `
        <div class="spec-card">
          <h4>🔡 مفكك الترميز الهندسي (Code Convention)</h4>
          <dl>
            ${decodedSegments.map((seg) => `<div><dt>${escapeHtml(seg.label)} (<code>${escapeHtml(seg.code)}</code>)</dt><dd>${escapeHtml(seg.value)}</dd></div>`).join("")}
          </dl>
        </div>` : ""}

        <div class="spec-card">
          <h4>🔍 معايير الفحص والصيانة الوقائية</h4>
          <ul class="inspection-list">
            ${checklist.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
          </ul>
        </div>
      </div>
    `;
  }

  // Populate Tab 2: BOM & Modular Assembly
  renderBomTab(item);

  // Populate Tab 3: Inventory & ABC-VED
  const tabInventory = document.getElementById("modalTabInventory");
  if (tabInventory) {
    const prediction = state.dashboard && state.dashboard.predictions
      ? state.dashboard.predictions.find((p) => p.partCode === item.code)
      : predictReorderPoint(item);

    tabInventory.innerHTML = `
      <div class="spec-grid">
        <div class="spec-card">
          <h4>📊 تصنيف المخزون ومستوى الخطر</h4>
          <dl>
            <div><dt>تصنيف ABC-VED</dt><dd><span class="badge ${item.riskColor}">${item.matrixClass}</span> (${item.riskColor})</dd></div>
            <div><dt>حيوية القطعة (VED)</dt><dd>${translateVed(item.vedClass)}</dd></div>
            <div><dt>سياسة التخزين</dt><dd>${policyFor(item)}</dd></div>
            <div><dt>سعر الوحدة</dt><dd>${formatMoney(item.unitPrice)}</dd></div>
            <div><dt>الاستهلاك السنوي</dt><dd>${item.annualConsumptionQty} وحدة / سنة</dd></div>
          </dl>
        </div>

        <div class="spec-card">
          <h4>📦 مستويات الجرد وإعادة الطلب</h4>
          <dl>
            <div><dt>المخزون المتوفر حاليا</dt><dd><strong style="color:${item.currentStock <= (prediction ? prediction.recommendedReorderPoint : 0) ? '#dc2626' : '#16a34a'};">${item.currentStock} وحدة</strong></dd></div>
            <div><dt>نقطة إعادة الطلب المقترحة</dt><dd>${prediction ? prediction.recommendedReorderPoint : item.reorderPoint || "-"} وحدة</dd></div>
            <div><dt>مخزون الأمان (Safety)</dt><dd>${item.safetyStock} وحدة</dd></div>
            <div><dt>فترة التوريد (Lead Time)</dt><dd>${item.averageLeadTimeDays} يوم</dd></div>
            <div><dt>المورد المعتمد</dt><dd>${supplierName(item.supplierId)}</dd></div>
            <div><dt>موقع التخزين</dt><dd><code>${item.locationCode || "BIS-WH-01"}</code></dd></div>
          </dl>
          <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
            <button id="modalQuickOrderBtn" class="primary-button" type="button" style="padding:8px 12px; font-size:12px;">+ إطلاق طلب شراء للقطعة</button>
          </div>
        </div>
      </div>
    `;
    const qOrderBtn = document.getElementById("modalQuickOrderBtn");
    if (qOrderBtn) qOrderBtn.addEventListener("click", () => createPurchaseWorkflow(item));
  }

  // Populate Tab 4: Maintenance, Lifecycle & Thermal/Wear Performance Curve
  const tabMaintenance = document.getElementById("modalTabMaintenance");
  if (tabMaintenance) {
    const lifecycle = lifecycleFor(item);
    const prediction = state.dashboard && state.dashboard.predictions
      ? state.dashboard.predictions.find((p) => p.partCode === item.code)
      : predictReorderPoint(item);
    const purchaseWindow = lifecyclePurchaseWindow(item, prediction);

    tabMaintenance.innerHTML = `
      <div class="spec-grid">
        <div class="spec-card">
          <h4>⏱️ توصيات المصنع والعمر التشغيلي</h4>
          <dl>
            <div><dt>العمر التشغيلي بالساعات</dt><dd>${lifecycle.operatingLife}</dd></div>
            <div><dt>العمر التقويمي</dt><dd>${lifecycle.calendarLife}</dd></div>
            <div><dt>نمط الاستبدال</dt><dd>${lifecycle.replacementMode}</dd></div>
            <div><dt>المعيار المرجعي</dt><dd>${lifecycle.manufacturerStandard}</dd></div>
          </dl>
        </div>

        <div class="spec-card">
          <h4>📈 منحنى الاعتمادية والأداء (/test curve)</h4>
          <canvas id="partLifecycleChart" width="420" height="145"></canvas>
        </div>

        <div class="spec-card">
          <h4>🛒 نافذة اتخاذ قرار إعادة الشراء</h4>
          <p style="margin:0 0 10px; font-size:12px; color:#0369a1; background:#e0f2fe; padding:8px 12px; border-radius:6px; line-height:1.6;">
            <strong>توجيه ذكي:</strong> ${escapeHtml(purchaseWindow)}
          </p>
          <small style="color:#64748b; line-height:1.6;">
            <strong>توصية الصيانة:</strong> ${escapeHtml(lifecycle.recommendation)}
          </small>
        </div>
      </div>
    `;
    drawPartLifecycleChart(item);
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  switchViewerMode(state.modalViewMode || "2d");
}

function switchViewerMode(mode) {
  state.modalViewMode = mode;
  const mode2dBtn = document.getElementById("mode2dBtn");
  const mode3dBtn = document.getElementById("mode3dBtn");
  const canvas2d = document.getElementById("drawingModalCanvas");
  const viewport3d = document.getElementById("cad3dModalViewport");
  const tools2d = document.getElementById("zoomTools2d");
  const tools3d = document.getElementById("cad3dTools");

  if (mode2dBtn) mode2dBtn.classList.toggle("active", mode === "2d");
  if (mode3dBtn) mode3dBtn.classList.toggle("active", mode === "3d");
  if (canvas2d) canvas2d.style.display = mode === "2d" ? "grid" : "none";
  if (viewport3d) viewport3d.style.display = mode === "3d" ? "grid" : "none";
  if (tools2d) tools2d.style.display = mode === "2d" ? "flex" : "none";
  if (tools3d) tools3d.style.display = mode === "3d" ? "flex" : "none";

  if (state.cad3dController) {
    state.cad3dController.destroy();
    state.cad3dController = null;
  }

  if (mode === "3d" && viewport3d && currentModalItem && window.SmartStockCad3D) {
    const explodeRange = document.getElementById("cadExplodeRange");
    if (explodeRange) explodeRange.value = "0";
    const wireBtn = document.getElementById("cadWireframeBtn");
    if (wireBtn) wireBtn.classList.remove("active");
    const simBtn = document.getElementById("cadSimBtn");
    if (simBtn) simBtn.classList.add("active");
    state.cad3dController = window.SmartStockCad3D.createViewport(viewport3d, currentModalItem);
  }
}

function renderBomTab(item) {
  const tabBom = document.getElementById("modalTabBom");
  if (!tabBom) return;
  const bom = Array.isArray(item.bom) ? item.bom : [];
  if (!bom.length) {
    tabBom.innerHTML = `
      <div class="spec-grid">
        <div class="spec-card">
          <h4>🧩 قائمة المواد والتجميع (Bill of Materials)</h4>
          <p style="font-size:12px; color:#475569; line-height:1.7;">
            هذه القطعة عبارة عن مكوّن قياسي مفرد (Single Component). يتم ربطها تلقائياً داخل تجميعات المعدات مثل
            <strong>CNV-MOD-041</strong> و<strong>IGP-PRM-042</strong> و<strong>MTR-CIANO-125</strong>.
          </p>
        </div>
      </div>
    `;
    return;
  }

  const rows = bom.map((entry) => {
    const child = spareParts.find((p) => p.code.toUpperCase() === entry.code.toUpperCase());
    const available = child ? Number(child.currentStock || 0) : 0;
    const req = Number(entry.qty || 1);
    const possible = req > 0 ? Math.floor(available / req) : 0;
    const isShort = available < req;
    return { ...entry, child, available, req, possible, isShort };
  });

  const maxAssemblies = Math.min(...rows.map((r) => r.possible));
  const bottleneck = rows.find((r) => r.possible === maxAssemblies);

  tabBom.innerHTML = `
    <div class="spec-grid">
      <div class="spec-card">
        <h4>🧩 جاهزية التجميع وفق المخزون (Assembly Readiness)</h4>
        <div class="bom-readiness-banner ${maxAssemblies > 0 ? "ready" : "shortage"}">
          <strong>يمكن تجميع / صيانة: ${maxAssemblies} وحدة كاملة</strong>
          <span>${bottleneck ? `العنصر المحدد للقدرة (Bottleneck): ${escapeHtml(bottleneck.code)} (متوفر ${bottleneck.available})` : ""}</span>
        </div>
        <table class="report-table bom-table" style="width:100%; font-size:12px;">
          <thead>
            <tr><th>المكون</th><th>الكمية/وحدة</th><th>المتوفر</th><th>المصدر</th><th>الحالة</th></tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                <td><strong>${escapeHtml(r.name)}</strong><small>${escapeHtml(r.code)}</small></td>
                <td>${r.req} ${escapeHtml(r.unit || "piece")}</td>
                <td>${r.available}</td>
                <td><code>${escapeHtml(r.sourcing || "OEM")}</code></td>
                <td><span class="inventory-action ${r.isShort ? "critical" : "normal"}">${r.isShort ? "نقص" : "جاهز"}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function drawPartLifecycleChart(item) {
  const canvas = document.getElementById("partLifecycleChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Background grid
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  for (let y = 20; y <= 120; y += 25) {
    ctx.beginPath();
    ctx.moveTo(35, y);
    ctx.lineTo(w - 15, y);
    ctx.stroke();
  }

  // Reliability curve (Weibull-like wearout profile)
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const rel = Math.exp(-Math.pow(t * 1.15, 2.4));
    const px = 35 + t * (w - 55);
    const py = 120 - rel * 95;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Reorder trigger zone (Lead time + risk buffer before end of life)
  const triggerX = 35 + 0.72 * (w - 55);
  ctx.strokeStyle = "#dc2626";
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(triggerX, 18);
  ctx.lineTo(triggerX, 125);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#dc2626";
  ctx.font = "10px Segoe UI";
  ctx.fillText("نافذة إعادة الطلب", triggerX - 35, 14);
  ctx.fillStyle = "#475569";
  ctx.fillText("100%", 4, 28);
  ctx.fillText("50%", 8, 76);
  ctx.fillText("0%", 14, 122);
  ctx.fillText(`الاعتمادية مقابل ساعات التشغيل (${item.code})`, 110, 140);
}

async function downloadStepFile(item) {
  if (!item) return;
  if (location.protocol !== "file:") {
    try {
      const response = await fetch(`/api/parts/${encodeURIComponent(item.code)}/step`);
      if (response.ok && (response.headers.get("content-type") || "").includes("step")) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${item.code}.step`;
        link.click();
        URL.revokeObjectURL(url);
        showToast(`تم تنزيل ملف CAD القياسي: ${item.code}.step`);
        pushOutputLog(`تصدير ملف STEP للقطعة ${item.code}`, "نجاح");
        return;
      }
    } catch {
      // Static hosting (GitHub Pages / Netlify) falls back to client-side STEP export below.
    }
  }

  const safeName = String(item.name || item.code).replace(/['"]/g, "");
  const stepText = [
    "ISO-10303-21;",
    "HEADER;",
    `FILE_DESCRIPTION(('SAIFIDRIDI STOCK DZ Parametric CAD Exchange','${safeName} (${item.code})'),'2;1');`,
    `FILE_NAME('${item.code}.step','${new Date().toISOString().slice(0, 19)}',('SAIFIDRIDI STOCK DZ'),('SAIFIDRIDI STOCK DZ'),'CAD Exporter 2.0','SAIFIDRIDI STOCK DZ','');`,
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
    "ENDSEC;",
    "DATA;",
    `#10=PRODUCT('${item.code}','${safeName}','${item.standard || "OEM"}',(#20));`,
    `#20=PRODUCT_CONTEXT('',#30,'mechanical');`,
    `#30=APPLICATION_CONTEXT('core data for automotive mechanical design processes');`,
    "ENDSEC;",
    "END-ISO-10303-21;"
  ].join("\n");
  const blob = new Blob([stepText], { type: "application/step;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${item.code}.step`;
  link.click();
  URL.revokeObjectURL(url);
  showToast(`تم إنشاء وتنزيل ملف STEP: ${item.code}.step`);
  pushOutputLog(`تصدير ملف STEP للقطعة ${item.code}`, "نجاح");
}

function highlightHotspot(spotId, spotData, isClick = false) {
  document.querySelectorAll("#drawingHotspotsList .hotspot-tag").forEach((t) => {
    t.classList.toggle("active", t.dataset.spotId == spotId);
  });
  document.querySelectorAll("#drawingModalCanvas .svg-hotspot-group").forEach((g) => {
    g.classList.toggle("active", g.dataset.spotId == spotId);
  });

  const noteDiv = document.getElementById("hotspotActiveNote");
  if (noteDiv && spotData) {
    noteDiv.style.display = "block";
    noteDiv.innerHTML = `
      <strong>${spotId}. ${escapeHtml(spotData.titleAr)} <small style="color:#0369a1; font-weight:normal;">(${escapeHtml(spotData.titleEn)})</small></strong>
      <span>${escapeHtml(spotData.note)}</span>
    `;
  }
  if (state.cad3dController && state.cad3dController.highlightCallout) {
    state.cad3dController.highlightCallout(spotId);
  }
}

function closeDrawingModal() {
  if (state.cad3dController) {
    state.cad3dController.destroy();
    state.cad3dController = null;
  }
  const modal = document.getElementById("drawingModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function renderLifecycle() {
  const query = document.getElementById("lifecycleSearch").value.trim().toLowerCase();
  const system = document.getElementById("lifecycleFilter").value || "الكل";
  const classified = state.dashboard ? state.dashboard.classified : classifyAbcVed(spareParts);
  const predictions = state.dashboard ? state.dashboard.predictions : classified.map((item) => predictReorderPoint(item));

  const rows = classified.filter((item) => {
    const lifecycle = lifecycleFor(item);
    const matchesSystem = system === "الكل" || item.system === system;
    const text = `${item.name} ${item.arabicName} ${item.system} ${item.manufacturer} ${lifecycle.operatingLife} ${lifecycle.calendarLife}`.toLowerCase();
    return matchesSystem && text.includes(query);
  });

  document.getElementById("lifecycleGrid").innerHTML = rows
    .map((item) => {
      const lifecycle = lifecycleFor(item);
      const prediction = predictions.find((row) => row.partCode === item.code);
      const reorderLead = lifecyclePurchaseWindow(item, prediction);
      return `
        <article class="lifecycle-card">
          <div class="lifecycle-card-head">
            <div>
              <span>${item.system} · ${item.manufacturer}</span>
              <h3>${item.arabicName}</h3>
            </div>
            <strong class="badge ${item.riskColor}">${item.matrixClass}</strong>
          </div>

          <div class="lifecycle-stages">
            <div><b>1</b><span>شراء من ${supplierName(item.supplierId)}</span></div>
            <div><b>2</b><span>استلام وفحص مطابقات المصنع</span></div>
            <div><b>3</b><span>تخزين حسب VED ومدة الصلاحية</span></div>
            <div><b>4</b><span>استخدام في الصيانة الوقائية أو التصحيحية</span></div>
            <div><b>5</b><span>فحص حالة ثم استبدال أو التخلص</span></div>
          </div>

          <dl class="lifecycle-facts">
            <div><dt>العمر التشغيلي</dt><dd>${lifecycle.operatingLife}</dd></div>
            <div><dt>العمر التقويمي</dt><dd>${lifecycle.calendarLife}</dd></div>
            <div><dt>نمط الاستبدال</dt><dd>${lifecycle.replacementMode}</dd></div>
            <div><dt>مرجع المصنع</dt><dd>${lifecycle.manufacturerStandard}</dd></div>
            <div><dt>نافذة إعادة الطلب</dt><dd>${reorderLead}</dd></div>
          </dl>

          <p>${lifecycle.recommendation}</p>
        </article>
      `;
    })
    .join("");
}

function renderMonthlyInventory(parts, predictions) {
  const rows = parts
    .map((item) => {
      const prediction = predictions.find((row) => row.partCode === item.code);
      const monthlyDemand = item.annualConsumptionQty / 12;
      const coverageMonths = monthlyDemand > 0 ? item.currentStock / monthlyDemand : 999;
      const reorderGap = item.currentStock - prediction.recommendedReorderPoint;
      const monthsToReorder = monthlyDemand > 0 ? reorderGap / monthlyDemand : 999;
      return {
        item,
        prediction,
        coverageMonths,
        monthsToReorder,
        action: inventoryAction(item, coverageMonths, monthsToReorder)
      };
    })
    .sort((a, b) => actionWeight(b.action.level) - actionWeight(a.action.level));

  document.getElementById("monthlyInventoryTable").innerHTML = rows
    .map(({ item, prediction, coverageMonths, monthsToReorder, action }) => `
      <tr>
        <td><strong>${item.arabicName}</strong><small>${item.code} · ${item.manufacturer}</small></td>
        <td><span class="badge ${item.riskColor}">${item.matrixClass}</span></td>
        <td>${item.currentStock}</td>
        <td>${formatMonths(coverageMonths)}</td>
        <td>${prediction.recommendedReorderPoint}</td>
        <td>${monthsToReorder <= 0 ? "الآن" : formatMonths(monthsToReorder)}</td>
        <td><span class="inventory-action ${action.level}">${action.text}</span></td>
      </tr>
    `)
    .join("");
}

function handlePurchaseSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const input = Object.fromEntries(new FormData(form).entries());
  const result = upsertPurchasedPart({
    code: input.code,
    name: input.name,
    arabicName: input.arabicName,
    system: input.system,
    manufacturer: input.manufacturer,
    supplierId: input.supplierId,
    drawingCode: input.drawingCode || "",
    vedClass: input.vedClass,
    quantity: Number(input.quantity || 0),
    unitPrice: Number(input.unitPrice || 0),
    annualConsumptionQty: Number(input.annualConsumptionQty || 0),
    safetyStock: Number(input.safetyStock || 0),
    averageLeadTimeDays: Number(input.averageLeadTimeDays || 30),
    note: input.note || "تمت إضافتها من شاشة المشتريات."
  });

  persistCustomParts();
  refreshDashboard();
  form.reset();
  renderPurchaseFormOptions();
  showImportResult(`تم ${result === "updated" ? "تحديث مخزون القطعة الموجودة" : "إضافة قطعة جديدة"} وتصنيفها تلقائيا بنجاح.`);
}

function handleExcelCsvImport(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const rows = parseDelimitedText(String(reader.result || ""));
    let added = 0;
    let updated = 0;
    let skipped = 0;

    rows.forEach((row) => {
      if (!row.code || !row.name) {
        skipped += 1;
        return;
      }

      const result = upsertPurchasedPart({
        code: row.code,
        name: row.name,
        arabicName: row.arabicName || row.arabic || row.name,
        system: row.system || row.category || "مواد عامة",
        manufacturer: row.manufacturer || "Local Maintenance Workshop",
        supplierId: supplierIdFromName(row.supplier || row.supplierId),
        drawingCode: normalizeDrawingCode(row.drawingCode || row.drawing || row.artCode),
        vedClass: normalizeVed(row.vedClass || row.ved),
        quantity: Number(row.quantity || row.qty || row.currentStock || 0),
        unitPrice: Number(row.unitPrice || row.price || 0),
        annualConsumptionQty: Number(row.annualConsumptionQty || row.annual || row.quantity || 0),
        safetyStock: Number(row.safetyStock || 0),
        averageLeadTimeDays: Number(row.leadTimeDays || row.averageLeadTimeDays || 30),
        note: row.note || "تم استيرادها من ملف Excel CSV."
      });

      if (result === "updated") updated += 1;
      else added += 1;
    });

    persistCustomParts();
    refreshDashboard();
    showImportResult(`تم الاستيراد: ${added} إضافة جديدة، ${updated} تحديث، ${skipped} أسطر متجاهلة.`);
    event.target.value = "";
  };
  reader.readAsText(file, "utf-8");
}

function upsertPurchasedPart(input) {
  const code = String(input.code || "").trim().toUpperCase();
  const existing = spareParts.find((item) => item.code.toUpperCase() === code);
  const quantity = Math.max(0, Number(input.quantity || 0));

  if (existing) {
    existing.currentStock += quantity;
    existing.unitPrice = Number(input.unitPrice || existing.unitPrice);
    existing.annualConsumptionQty = Number(input.annualConsumptionQty || existing.annualConsumptionQty);
    existing.safetyStock = Number(input.safetyStock || existing.safetyStock);
    existing.averageLeadTimeDays = Number(input.averageLeadTimeDays || existing.averageLeadTimeDays);
    existing.vedClass = input.vedClass || existing.vedClass;
    existing.manufacturer = input.manufacturer || existing.manufacturer;
    existing.drawingCode = input.drawingCode || existing.drawingCode || "";
    existing.note = input.note || existing.note;
    existing.isCustom = true;
    return "updated";
  }

  spareParts.push({
    id: code,
    code,
    name: input.name,
    arabicName: input.arabicName || input.name,
    system: input.system || "مواد عامة",
    category: input.system || "مواد عامة",
    type: input.name,
    manufacturer: input.manufacturer || "Local Maintenance Workshop",
    supplierId: input.supplierId || "SUP-004",
    drawingCode: input.drawingCode || "",
    stockType: input.system === "مواد عامة" ? "MATERIALS_SUPPLIES" : "SAFETY_STOCK",
    vedClass: input.vedClass || "ESSENTIAL",
    unitPrice: Number(input.unitPrice || 0),
    annualConsumptionQty: Number(input.annualConsumptionQty || 0),
    currentStock: quantity,
    safetyStock: Number(input.safetyStock || 0),
    minStock: Math.max(1, Math.floor(Number(input.safetyStock || 0) * 0.6)),
    averageLeadTimeDays: Number(input.averageLeadTimeDays || 30),
    locationCode: `BIS-NEW-${String(spareParts.length + 1).padStart(3, "0")}`,
    targetMatrix: "AUTO",
    note: input.note || "قطعة مضافة من المشتريات.",
    isCustom: true
  });
  return "added";
}

function renderKpis(kpis) {
  document.getElementById("partsCount").textContent = kpis.partsCount;
  document.getElementById("inventoryValue").textContent = formatMoney(kpis.totalInventoryValue);
  document.getElementById("stagnantRatio").textContent = `${kpis.stagnantRatio}%`;
  document.getElementById("highAlerts").textContent = kpis.highAlerts;
}

function renderAlerts(predictions, classified) {
  const rows = predictions
    .map((prediction) => ({ ...prediction, part: classified.find((item) => item.code === prediction.partCode) }))
    .filter((item) => item.part)
    .sort((a, b) => alertWeight(b.alertLevel) - alertWeight(a.alertLevel))
    .slice(0, 9);

  const list = document.getElementById("alertsList");
  list.innerHTML = rows
    .map((item) => `
      <article class="alert-row">
        <div>
          <strong>${item.part.arabicName} · ${item.partCode}</strong>
          <small>المخزون الحالي ${item.currentStock} | نقطة الطلب ${item.recommendedReorderPoint} | نفاد تقديري خلال ${item.daysUntilStockout} يوم | ${item.part.matrixClass}</small>
        </div>
        <div class="alert-row-actions">
          ${["CRITICAL", "HIGH", "MEDIUM"].includes(item.alertLevel)
            ? `<button class="mini-order-btn" type="button" data-order-code="${item.partCode}">+ طلب شراء</button>`
            : ""}
          <span class="badge ${item.alertLevel}">${translateAlert(item.alertLevel)}</span>
        </div>
      </article>
    `)
    .join("");

  list.querySelectorAll("[data-order-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPart = classified.find((p) => p.code === btn.dataset.orderCode);
      if (targetPart) createPurchaseWorkflow(targetPart);
    });
  });
}

function renderMatrix(matrix, classified) {
  const colorByCell = {
    "A-V": "#dc2626",
    "A-E": "#ea580c",
    "A-D": "#ea580c",
    "B-V": "#ea580c",
    "B-E": "#ca8a04",
    "B-D": "#ca8a04",
    "C-V": "#ea580c",
    "C-E": "#ca8a04",
    "C-D": "#16a34a"
  };

  document.getElementById("matrixGrid").innerHTML = matrix
    .map((cell) => {
      const parts = classified.filter((item) => item.matrixClass === cell.cell);
      return `
        <article class="matrix-cell" style="background:${colorByCell[cell.cell]}">
          <h3>${cell.cell}</h3>
          <p>${cell.count} قطعة</p>
          <small>${matrixPolicy(cell.cell)}</small>
          <ul>${parts.slice(0, 4).map((item) => `<li>${item.arabicName}</li>`).join("")}</ul>
        </article>
      `;
    })
    .join("");
}

function getFilteredParts() {
  const all = state.dashboard ? state.dashboard.classified : classifyAbcVed(spareParts);
  const queryEl = document.getElementById("partsSearch");
  const query = queryEl ? queryEl.value.trim().toLowerCase() : "";
  const cat = state.currentPartsCategory || "all";

  return all.filter((item) => {
    const catKey = window.SmartStockDrawings && window.SmartStockDrawings.detectCategoryKey
      ? window.SmartStockDrawings.detectCategoryKey(item)
      : "all";
    const matchesCat = cat === "all" || catKey === cat;
    const text = `${item.code} ${item.name} ${item.arabicName} ${item.system} ${item.manufacturer} ${item.standard || ""} ${item.family || ""}`.toLowerCase();
    return matchesCat && text.includes(query);
  });
}

function renderPartsCategoryBar() {
  const bar = document.getElementById("partsCategoryBar");
  if (!bar || !window.SmartStockDrawings || !window.SmartStockDrawings.PART_CATEGORIES) return;
  const all = state.dashboard ? state.dashboard.classified : classifyAbcVed(spareParts);

  bar.innerHTML = window.SmartStockDrawings.PART_CATEGORIES
    .map((cat) => {
      const count = cat.key === "all"
        ? all.length
        : all.filter((item) => window.SmartStockDrawings.detectCategoryKey(item) === cat.key).length;
      if (cat.key !== "all" && count === 0) return "";
      const active = state.currentPartsCategory === cat.key ? "active" : "";
      return `
        <button class="parts-cat-card ${active}" type="button" data-cat-key="${cat.key}">
          <span>${cat.icon}</span>
          <span>${cat.label}</span>
          <span class="cat-count">${count}</span>
        </button>
      `;
    })
    .join("");

  bar.querySelectorAll(".parts-cat-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentPartsCategory = btn.dataset.catKey;
      const selectEl = document.getElementById("partsCategorySelect");
      if (selectEl) selectEl.value = state.currentPartsCategory;
      renderPartsCategoryBar();
      if (state.dashboard) renderPartsTable(state.dashboard.classified, state.dashboard.predictions);
    });
  });
}

function renderPartsTable(parts, predictions) {
  const filtered = getFilteredParts();
  const tbody = document.getElementById("partsTable");
  if (!tbody) return;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:#64748b; padding:24px;">لا توجد قطع مطابقة للبحث الحالي.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((partItem) => {
      const prediction = predictions.find((item) => item.partCode === partItem.code) || predictReorderPoint(partItem);
      const isLow = partItem.currentStock <= prediction.recommendedReorderPoint;
      return `
        <tr data-part-code="${escapeHtml(partItem.code)}">
          <td class="parts-thumb-cell">
            <div class="part-mini-preview">${partIllustrationSvg(partItem)}</div>
          </td>
          <td>
            <strong>${escapeHtml(partItem.code)}</strong>
            ${partItem.standard ? `<small>${escapeHtml(partItem.standard)}</small>` : ""}
          </td>
          <td>
            <strong>${escapeHtml(partItem.arabicName)}</strong>
            <small>${escapeHtml(partItem.name)}</small>
          </td>
          <td>${escapeHtml(partItem.system)}</td>
          <td>${escapeHtml(supplierName(partItem.supplierId))}</td>
          <td>
            <div class="stock-cell-controls">
              <button class="stock-step-btn" type="button" data-adjust-code="${escapeHtml(partItem.code)}" data-delta="-1" title="صرف وحدة للصيانة">-</button>
              <strong style="color:${isLow ? '#dc2626' : '#12211f'}">${partItem.currentStock}</strong>
              <button class="stock-step-btn" type="button" data-adjust-code="${escapeHtml(partItem.code)}" data-delta="1" title="استلام وحدة للمخزون">+</button>
            </div>
          </td>
          <td><span class="badge ${partItem.riskColor}">${partItem.matrixClass}</span></td>
          <td>${prediction.recommendedReorderPoint}</td>
          <td>${policyFor(partItem)}</td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("tr[data-part-code]").forEach((row) => {
    row.addEventListener("click", () => {
      const target = filtered.find((p) => p.code === row.dataset.partCode);
      if (target) openDrawingModal(target);
    });
  });

  tbody.querySelectorAll(".stock-step-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      adjustPartStock(btn.dataset.adjustCode, Number(btn.dataset.delta));
    });
  });
}

function adjustPartStock(code, delta) {
  const partItem = spareParts.find((p) => p.code === code);
  if (!partItem) return;
  partItem.currentStock = Math.max(0, Number(partItem.currentStock || 0) + delta);
  partItem.isCustom = true;
  persistCustomParts();
  refreshDashboard();
  const actionLabel = delta > 0 ? "استلام" : "صرف صيانة";
  pushOutputLog(`${actionLabel}: تعديل رصيد ${partItem.code} إلى ${partItem.currentStock}`, "نجاح");
  showToast(`تم تحديث رصيد ${partItem.code}: ${partItem.currentStock} وحدة`);
}

function loadCompanyWorkflows() {
  try {
    const saved = JSON.parse(localStorage.getItem(companyKey("workflows")) || "null");
    if (Array.isArray(saved) && saved.length) {
      state.workflows = saved;
      return;
    }
  } catch {
    // ignore storage errors
  }
  const classified = classifyAbcVed(spareParts);
  const predictions = classified.map((p) => predictReorderPoint(p));
  const urgent = predictions.filter((p) => ["CRITICAL", "HIGH"].includes(p.alertLevel)).slice(0, 2);
  state.workflows = urgent.map((u, idx) => {
    const p = classified.find((item) => item.code === u.partCode);
    const qty = Math.max(2, u.recommendedReorderPoint - p.currentStock + p.safetyStock);
    return {
      id: `WF-${1001 + idx}`,
      partCode: p.code,
      partName: p.arabicName,
      quantity: qty,
      estimatedCost: qty * (p.unitPrice || 0),
      supplierId: p.supplierId,
      status: idx === 0 ? "DOCUMENT_CHECK" : "REQUESTED",
      createdAt: new Date().toISOString()
    };
  });
  saveCompanyWorkflows();
}

function saveCompanyWorkflows() {
  localStorage.setItem(companyKey("workflows"), JSON.stringify(state.workflows));
}

function createPurchaseWorkflow(partItem) {
  if (!partItem) return;
  const pred = predictReorderPoint(partItem);
  const qty = Math.max(2, pred.recommendedReorderPoint - partItem.currentStock + partItem.safetyStock);
  const wf = {
    id: `WF-${Math.floor(1000 + Math.random() * 9000)}`,
    partCode: partItem.code,
    partName: partItem.arabicName || partItem.name,
    quantity: qty,
    estimatedCost: qty * (partItem.unitPrice || 0),
    supplierId: partItem.supplierId,
    status: "REQUESTED",
    createdAt: new Date().toISOString()
  };
  state.workflows.unshift(wf);
  saveCompanyWorkflows();
  renderWorkflows();
  pushOutputLog(`إنشاء طلب شراء ${wf.id} للقطعة ${partItem.code} (الكمية: ${qty})`, "نجاح");
  showToast(`تم إنشاء طلب الشراء ${wf.id} للقطعة ${partItem.code}`);
}

function advanceWorkflow(wfId, reject = false) {
  const wf = state.workflows.find((w) => w.id === wfId);
  if (!wf) return;
  const stages = ["REQUESTED", "DOCUMENT_CHECK", "APPROVED", "ORDERED", "RECEIVED"];
  if (reject) {
    wf.status = "REJECTED";
    pushOutputLog(`تم رفض طلب الشراء ${wf.id}`, "تنبيه");
    showToast(`تم رفض الطلب ${wf.id}`, "warning");
  } else {
    const idx = stages.indexOf(wf.status);
    if (idx >= 0 && idx < stages.length - 1) {
      wf.status = stages[idx + 1];
      if (wf.status === "RECEIVED") {
        const target = spareParts.find((p) => p.code === wf.partCode);
        if (target) {
          target.currentStock += Number(wf.quantity || 0);
          target.isCustom = true;
          persistCustomParts();
          refreshDashboard();
        }
        pushOutputLog(`تم استلام الطلب ${wf.id} وتحديث مخزون ${wf.partCode} (+${wf.quantity})`, "نجاح");
        showToast(`تم استلام الطلب ${wf.id} وإضافة +${wf.quantity} إلى المخزون!`);
      } else {
        pushOutputLog(`تمرير الطلب ${wf.id} إلى مرحلة: ${translateWorkflowStatus(wf.status)}`, "نجاح");
        showToast(`الطلب ${wf.id}: ${translateWorkflowStatus(wf.status)}`);
      }
    }
  }
  saveCompanyWorkflows();
  renderWorkflows();
}

function translateWorkflowStatus(status) {
  return {
    REQUESTED: "1. طلب شراء",
    DOCUMENT_CHECK: "2. فحص الوثائق",
    APPROVED: "3. اعتماد رسمي",
    ORDERED: "4. أمر شراء لدى المورد",
    RECEIVED: "5. تم الاستلام والتخزين",
    REJECTED: "مرفوض"
  }[status] || status;
}

function renderWorkflows() {
  const tbody = document.getElementById("workflowTableBody");
  const badge = document.getElementById("workflowCountBadge");
  if (badge) badge.textContent = `${state.workflows.length} طلب`;
  if (!tbody) return;

  if (!state.workflows.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748b; padding:20px;">لا توجد طلبات شراء مفتوحة. يمكنك إطلاق طلب من التنبيهات أو الزر أعلاه.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.workflows
    .map((wf) => {
      const done = wf.status === "RECEIVED" || wf.status === "REJECTED";
      const nextLabel = wf.status === "ORDERED" ? "تأكيد الاستلام (+مخزون)" : "اعتماد وتمرير";
      return `
        <tr>
          <td><strong>${escapeHtml(wf.id)}</strong></td>
          <td><strong>${escapeHtml(wf.partName)}</strong><small>${escapeHtml(wf.partCode)}</small></td>
          <td>${wf.quantity}</td>
          <td>${formatMoney(wf.estimatedCost)}</td>
          <td>${escapeHtml(supplierName(wf.supplierId))}</td>
          <td><span class="inventory-action ${wf.status === "REJECTED" ? "critical" : wf.status === "RECEIVED" ? "normal" : "medium"}">${translateWorkflowStatus(wf.status)}</span></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${!done ? `<button class="mini-order-btn" type="button" data-wf-advance="${escapeHtml(wf.id)}">${nextLabel}</button>` : ""}
              ${!done ? `<button class="mini-reject-btn" type="button" data-wf-reject="${escapeHtml(wf.id)}">رفض</button>` : `<span style="color:#64748b; font-size:12px;">مكتمل</span>`}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-wf-advance]").forEach((btn) => {
    btn.addEventListener("click", () => advanceWorkflow(btn.dataset.wfAdvance, false));
  });
  tbody.querySelectorAll("[data-wf-reject]").forEach((btn) => {
    btn.addEventListener("click", () => advanceWorkflow(btn.dataset.wfReject, true));
  });
}

function showToast(message, variant = "success") {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = `toast-item ${variant}`;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("fade-out");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

async function loadReport() {
  const report = {
    title: "SAIFIDRIDI STOCK DZ - تقرير كفاءة المخزون والمشتريات",
    generatedAt: new Date().toISOString(),
    summary: {
      totalInventoryValue: state.dashboard.kpis.totalInventoryValue,
      stagnantRatio: `${state.dashboard.kpis.stagnantRatio}%`,
      highAlerts: state.dashboard.kpis.highAlerts,
      recommendation: "تركيز الرقابة اليومية على A-V وB-V، ضبط حدود C-D لتقليل المخزون الراكد، وربط طلبات الشراء بمسار الموافقات."
    },
    abcVedPolicies: {
      "A-V": "رقابة يومية، مخزون أمان إلزامي، موافقة عاجلة، ومورد بديل.",
      "B-V / C-V": "كمية صغيرة لكن لا يسمح بالنفاد لأنها تمنع توقف الإنتاج أو تمس السلامة.",
      "A-E / B-E": "مراجعة شهرية مع مراعاة فترة التوريد والندرة.",
      "C-D": "تخفيض تدريجي وحد أقصى صارم لمنع الركود."
    },
    criticalExamples: state.dashboard.classified
      .filter((item) => ["A-V", "B-V", "C-V"].includes(item.matrixClass))
      .map((item) => {
        const lifecycle = lifecycleFor(item);
        return {
          code: item.code,
          name: item.arabicName,
          manufacturer: item.manufacturer,
          matrix: item.matrixClass,
          stock: item.currentStock,
          lifecycle: `${lifecycle.operatingLife} / ${lifecycle.calendarLife}`,
          replacementMode: lifecycle.replacementMode
        };
      })
  };

  const rows = state.dashboard.classified
    .slice()
    .sort((a, b) => (b.annualConsumptionValue || 0) - (a.annualConsumptionValue || 0))
    .slice(0, 12);

  document.getElementById("reportOutput").innerHTML = `
    <section class="report-card">
      <h3>${report.title}</h3>
      <p>تاريخ الإنشاء: ${new Date(report.generatedAt).toLocaleString("ar-DZ")}</p>
    </section>
    <section class="report-kpis">
      <article><span>قيمة المخزون</span><strong>${formatMoney(report.summary.totalInventoryValue)}</strong></article>
      <article><span>نسبة الركود</span><strong>${report.summary.stagnantRatio}</strong></article>
      <article><span>تنبيهات عالية</span><strong>${report.summary.highAlerts}</strong></article>
    </section>
    <section class="report-card">
      <h4>توصية تنفيذية</h4>
      <p>${report.summary.recommendation}</p>
    </section>
    <section class="report-card">
      <h4>سياسات ABC-VED</h4>
      <div class="policy-grid">
        ${Object.entries(report.abcVedPolicies).map(([k, v]) => `<div><strong>${k}</strong><span>${v}</span></div>`).join("")}
      </div>
    </section>
    <section class="report-card">
      <h4>أهم القطع حسب القيمة السنوية</h4>
      <div class="table-wrap">
        <table class="report-table">
          <thead><tr><th>القطعة</th><th>التصنيف</th><th>المخزون</th><th>القيمة السنوية</th><th>الإجراء</th></tr></thead>
          <tbody>
            ${rows.map((item) => `<tr>
              <td><strong>${item.arabicName}</strong><small>${item.code}</small></td>
              <td><span class="badge ${item.riskColor}">${item.matrixClass}</span></td>
              <td>${item.currentStock}</td>
              <td>${formatMoney(item.annualConsumptionValue || 0)}</td>
              <td>${policyFor(item)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
  renderOutputLog();
}

function printElement(element, title) {
  if (!element) return;

  const printableWindow = window.open("", "_blank", "width=1100,height=800");
  if (!printableWindow) {
    window.print();
    return;
  }

  const styles = Array.from(document.querySelectorAll("style, link[rel='stylesheet']"))
    .map((node) => node.outerHTML)
    .join("\n");
  const cloned = element.cloneNode(true);
  const sourceCanvases = element.querySelectorAll("canvas");
  const clonedCanvases = cloned.querySelectorAll("canvas");

  clonedCanvases.forEach((canvas, index) => {
    const sourceCanvas = sourceCanvases[index];
    if (!sourceCanvas) return;
    const image = document.createElement("img");
    image.src = sourceCanvas.toDataURL("image/png");
    image.alt = "رسم بياني";
    image.style.maxWidth = "100%";
    canvas.replaceWith(image);
  });

  cloned.querySelectorAll("button, input, select").forEach((node) => {
    if (node.tagName === "INPUT") {
      const span = document.createElement("span");
      span.textContent = node.value || node.placeholder || "";
      node.replaceWith(span);
    } else if (node.tagName === "SELECT") {
      const span = document.createElement("span");
      span.textContent = node.options[node.selectedIndex] ? node.options[node.selectedIndex].textContent : "";
      node.replaceWith(span);
    } else {
      node.remove();
    }
  });

  printableWindow.document.write(`
    <!doctype html>
    <html lang="ar" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)} - SAIFIDRIDI STOCK DZ</title>
        ${styles}
        <style>
          body {
            display: block;
            background: #ffffff;
            padding: 24px;
          }
          .print-cover {
            border-bottom: 2px solid #0f766e;
            margin-bottom: 22px;
            padding-bottom: 14px;
          }
          .print-cover h1 {
            font-size: 26px;
            margin-bottom: 8px;
          }
          .print-cover p {
            color: #536764;
            margin: 0;
          }
          .sidebar,
          .topbar,
          .print-panel-button,
          .primary-button,
          .secondary-button {
            display: none !important;
          }
          .panel,
          .catalog-card,
          .workflow-step,
          .kpi {
            box-shadow: none;
            break-inside: avoid;
          }
          .view {
            display: block;
          }
          @page {
            margin: 14mm;
          }
        </style>
      </head>
      <body>
        <header class="print-cover">
          <img src="smartstock-dz-logo.jpg" alt="Dz SmartStock Logo" style="height:60px;width:auto;display:block;margin-bottom:8px;background:#ffffff;border-radius:8px;padding:3px;" />
          <h1>SAIFIDRIDI STOCK DZ</h1>
          <p>${escapeHtml(title)} · تاريخ الطباعة: ${new Date().toLocaleString("ar-DZ")}</p>
        </header>
        ${cloned.outerHTML}
      </body>
    </html>
  `);

  printableWindow.document.close();
  printableWindow.focus();
  setTimeout(() => {
    printableWindow.print();
    printableWindow.close();
  }, 300);
}

function buildDashboard(parts) {
  const classified = classifyAbcVed(parts);
  const predictions = classified.map((item) => predictReorderPoint(item));
  const totalInventoryValue = classified.reduce((sum, item) => sum + item.currentStock * item.unitPrice, 0);
  const stagnantValue = classified
    .filter((item) => item.matrixClass === "C-D")
    .reduce((sum, item) => sum + item.currentStock * item.unitPrice, 0);

  return {
    kpis: {
      partsCount: classified.length,
      suppliersCount: suppliers.length,
      totalInventoryValue,
      stagnantRatio: round((stagnantValue / totalInventoryValue) * 100),
      highAlerts: predictions.filter((item) => ["HIGH", "CRITICAL"].includes(item.alertLevel)).length
    },
    matrix: buildMatrix(classified),
    classified,
    predictions
  };
}

function classifyAbcVed(parts) {
  const enriched = parts
    .map((item) => ({ ...item, annualConsumptionValue: item.annualConsumptionQty * item.unitPrice }))
    .sort((a, b) => b.annualConsumptionValue - a.annualConsumptionValue);
  const totalValue = enriched.reduce((sum, item) => sum + item.annualConsumptionValue, 0);
  let cumulativePercent = 0;

  return enriched.map((item) => {
    const contributionPercent = totalValue === 0 ? 0 : (item.annualConsumptionValue / totalValue) * 100;
    cumulativePercent += contributionPercent;
    const abcClass = cumulativePercent <= 80 ? "A" : cumulativePercent <= 95 ? "B" : "C";
    const vedLetter = item.vedClass === "VITAL" ? "V" : item.vedClass === "ESSENTIAL" ? "E" : "D";

    return {
      ...item,
      abcClass,
      matrixClass: `${abcClass}-${vedLetter}`,
      contributionPercent: round(contributionPercent),
      cumulativePercent: round(cumulativePercent),
      riskColor: getRiskColor(abcClass, item.vedClass)
    };
  });
}

function predictReorderPoint(item) {
  const dailyDemand = item.annualConsumptionQty / 365;
  const transportRiskFactor = item.vedClass === "VITAL" ? 1.25 : 1.15;
  const reorderPoint = Math.ceil(dailyDemand * item.averageLeadTimeDays * transportRiskFactor + item.safetyStock);
  const daysUntilStockout = dailyDemand === 0 ? 999 : Math.floor(item.currentStock / dailyDemand);

  return {
    partCode: item.code,
    partName: item.name,
    predictedDailyDemand: round(dailyDemand),
    leadTimeDays: item.averageLeadTimeDays,
    transportRiskFactor,
    safetyStock: item.safetyStock,
    currentStock: item.currentStock,
    recommendedReorderPoint: reorderPoint,
    daysUntilStockout,
    alertLevel: getAlertLevel(item.currentStock, reorderPoint, item.vedClass)
  };
}

function buildMatrix(classified) {
  return ["A-V", "A-E", "A-D", "B-V", "B-E", "B-D", "C-V", "C-E", "C-D"].map((cell) => ({
    cell,
    count: classified.filter((item) => item.matrixClass === cell).length
  }));
}

function drawRiskChart(parts) {
  const canvas = document.getElementById("riskChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const total = Math.max(parts.length, 1);
  const counts = {
    RED: parts.filter((item) => item.riskColor === "RED").length,
    ORANGE: parts.filter((item) => item.riskColor === "ORANGE").length,
    YELLOW: parts.filter((item) => item.riskColor === "YELLOW").length,
    GREEN: parts.filter((item) => item.riskColor === "GREEN").length
  };
  const entries = Object.entries(counts);
  const max = Math.max(...entries.map(([, value]) => value), 1);
  const colors = { RED: "#dc2626", ORANGE: "#ea580c", YELLOW: "#ca8a04", GREEN: "#16a34a" };

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal guide lines
  ctx.strokeStyle = "#e2ece9";
  ctx.lineWidth = 1;
  entries.forEach((_, index) => {
    const y = 34 + index * 56;
    ctx.beginPath();
    ctx.moveTo(150, y + 36);
    ctx.lineTo(canvas.width - 20, y + 36);
    ctx.stroke();
  });

  entries.forEach(([label, value], index) => {
    const y = 34 + index * 56;
    const barMaxW = canvas.width - 210;
    const width = Math.max(6, (value / max) * barMaxW);
    const pct = Math.round((value / total) * 100);

    // Track
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(150, y, barMaxW, 24);

    // Value Bar
    ctx.fillStyle = colors[label];
    ctx.fillRect(150, y, width, 24);

    // Labels
    ctx.font = "bold 14px Segoe UI";
    ctx.textAlign = "right";
    ctx.fillStyle = "#12211f";
    ctx.fillText(`${translateRisk(label)} (${value})`, 138, y + 17);

    ctx.font = "bold 12px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.fillText(`${pct}%`, 156 + width, y + 17);
  });

  // ABC Summary footer
  const aCount = parts.filter((p) => p.abcClass === "A").length;
  const bCount = parts.filter((p) => p.abcClass === "B").length;
  const cCount = parts.filter((p) => p.abcClass === "C").length;
  ctx.font = "12px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillStyle = "#0f766e";
  ctx.fillText(`توزيع ABC: الفئة A (${aCount}) · الفئة B (${bCount}) · الفئة C (${cCount})`, canvas.width / 2, canvas.height - 10);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed: ${url}`);
  return response.json();
}

function getRiskColor(abcClass, vedClass) {
  if (abcClass === "A" && vedClass === "VITAL") return "RED";
  if (abcClass === "A" || vedClass === "VITAL") return "ORANGE";
  if (abcClass === "B" || vedClass === "ESSENTIAL") return "YELLOW";
  return "GREEN";
}

function getAlertLevel(currentStock, reorderPoint, vedClass) {
  if (currentStock <= reorderPoint * 0.5 && vedClass === "VITAL") return "CRITICAL";
  if (currentStock <= reorderPoint) return "HIGH";
  if (currentStock <= reorderPoint * 1.25) return "MEDIUM";
  return "LOW";
}

function policyFor(item) {
  if (item.matrixClass === "A-V") return "رقابة يومية ومخزون أمان إلزامي";
  if (["B-V", "C-V"].includes(item.matrixClass)) return "منع النفاد ولو بقيمة منخفضة";
  if (["A-E", "B-E"].includes(item.matrixClass)) return "مراجعة شهرية وربط بفترة التوريد";
  if (item.matrixClass === "C-D") return "حد أقصى صارم لتقليل الركود";
  return "رقابة دورية حسب الاستهلاك";
}

function lifecycleFor(item) {
  return lifecycleRules.find((ruleItem) => item.code.startsWith(ruleItem.prefix)) || {
    operatingLife: "حسب توصية المصنع",
    calendarLife: "حسب ظروف التشغيل",
    replacementMode: "حسب الحالة",
    recommendation: "يربط قرار الاستبدال بتوصيات المصنع، تاريخ الأعطال، ونتائج الفحص الفني.",
    manufacturerStandard: item.manufacturer
  };
}

function lifecyclePurchaseWindow(item, prediction) {
  const leadTimeMonths = Math.max(1, Math.ceil(item.averageLeadTimeDays / 30));
  const riskBufferMonths = item.vedClass === "VITAL" ? 2 : item.vedClass === "ESSENTIAL" ? 1 : 0;
  const beforeEndOfLife = leadTimeMonths + riskBufferMonths;
  const reorderPoint = prediction ? prediction.recommendedReorderPoint : predictReorderPoint(item).recommendedReorderPoint;

  if (item.vedClass === "VITAL") {
    return `ابدأ الشراء قبل نهاية العمر بـ ${beforeEndOfLife} شهر، ولا تنتظر نزول المخزون إلى ${reorderPoint}.`;
  }

  return `ابدأ الشراء قبل نهاية العمر بـ ${beforeEndOfLife} شهر أو عند بلوغ نقطة الطلب ${reorderPoint}.`;
}

function inventoryAction(item, coverageMonths, monthsToReorder) {
  if (item.currentStock <= item.safetyStock && item.vedClass === "VITAL") {
    return { level: "critical", text: "خطر: شراء عاجل قبل توقف الإنتاج" };
  }
  if (monthsToReorder <= 0) {
    return { level: "high", text: "إطلاق طلب شراء الآن" };
  }
  if (monthsToReorder <= 1) {
    return { level: "medium", text: "تحضير طلب شراء هذا الشهر" };
  }
  if (coverageMonths <= 3 && item.vedClass !== "DESIRABLE") {
    return { level: "medium", text: "مراقبة لصيقة وربط بخطة الصيانة" };
  }
  if (coverageMonths > 18 && item.matrixClass === "C-D") {
    return { level: "low", text: "فائض محتمل: راجع المخزون الراكد" };
  }
  return { level: "normal", text: "الوضع مستقر" };
}

function actionWeight(level) {
  return { critical: 5, high: 4, medium: 3, low: 2, normal: 1 }[level] || 0;
}

function formatMonths(value) {
  if (!Number.isFinite(value) || value >= 900) return "غير محدود";
  if (value <= 0) return "0 شهر";
  if (value < 1) return `${Math.ceil(value * 30)} يوم`;
  return `${round(value)} شهر`;
}

function persistCustomParts() {
  const custom = spareParts.filter((item) => item.isCustom);
  localStorage.setItem(companyKey("parts"), JSON.stringify(custom));
}

function loadSavedParts() {
  try {
    return JSON.parse(localStorage.getItem(companyKey("parts")) || "[]");
  } catch {
    return [];
  }
}

function mergeSavedParts(base, saved) {
  const result = base.map((item) => ({ ...item }));
  saved.forEach((savedItem) => {
    const index = result.findIndex((item) => item.code === savedItem.code);
    if (index >= 0) result[index] = { ...result[index], ...savedItem, isCustom: true };
    else result.push({ ...savedItem, isCustom: true });
  });
  return result;
}

function parseDelimitedText(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const delimiter = lines[0].includes(";") ? ";" : lines[0].includes("\t") ? "\t" : ",";
  const headers = splitDelimitedLine(lines[0], delimiter).map(normalizeHeader);

  return lines.slice(1).map((line) => {
    const values = splitDelimitedLine(line, delimiter);
    return headers.reduce((row, header, index) => {
      row[header] = values[index] ? values[index].trim() : "";
      return row;
    }, {});
  });
}

function splitDelimitedLine(line, delimiter) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      result.push(current.replace(/^"|"$/g, ""));
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.replace(/^"|"$/g, ""));
  return result;
}

function normalizeHeader(header) {
  const key = String(header || "").trim().replace(/\s+/g, "").toLowerCase();
  const map = {
    code: "code",
    partcode: "code",
    الكود: "code",
    name: "name",
    الاسم: "name",
    arabicname: "arabicName",
    arabic: "arabicName",
    الاسمالعربي: "arabicName",
    system: "system",
    category: "system",
    النظام: "system",
    manufacturer: "manufacturer",
    المصنع: "manufacturer",
    supplier: "supplier",
    المورد: "supplier",
    ved: "vedClass",
    vedclass: "vedClass",
    quantity: "quantity",
    qty: "quantity",
    الكمية: "quantity",
    unitprice: "unitPrice",
    price: "unitPrice",
    السعر: "unitPrice",
    annualconsumptionqty: "annualConsumptionQty",
    annual: "annualConsumptionQty",
    الاستهلاكالسنوي: "annualConsumptionQty",
    safetystock: "safetyStock",
    مخزونالأمان: "safetyStock",
    leadtimedays: "leadTimeDays",
    averagleadtimedays: "leadTimeDays",
    فترةالتوريد: "leadTimeDays",
    note: "note",
    ملاحظة: "note"
  };
  return map[key] || key;
}

function downloadCsvTemplate() {
  const headers = "code,name,arabicName,system,manufacturer,supplier,drawingCode,vedClass,quantity,unitPrice,annualConsumptionQty,safetyStock,leadTimeDays,note";
  const sample = "PMP-SEAL-041,Mechanical seal kit,طقم أختام ميكانيكية,المضخات,Baker Hughes,Baker Hughes,seal,VITAL,4,450000,12,2,35,شراء جديد للمضخة الحرجة";
  const blob = new Blob([`\ufeff${headers}\n${sample}\n`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "saifidridi-stock-import-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function supplierIdFromName(value) {
  if (!value) return "SUP-004";
  const normalized = String(value).trim().toLowerCase();
  const supplier = suppliers.find((item) => item.id.toLowerCase() === normalized || item.name.toLowerCase() === normalized);
  return supplier ? supplier.id : "SUP-004";
}

function normalizeVed(value) {
  const normalized = String(value || "").trim().toUpperCase();
  if (["VITAL", "V", "حيوية"].includes(normalized)) return "VITAL";
  if (["DESIRABLE", "D", "ثانوية"].includes(normalized)) return "DESIRABLE";
  return "ESSENTIAL";
}

function normalizeDrawingCode(value) {
  const normalized = String(value || "").trim().toLowerCase();
  const map = {
    pump: "pump",
    impeller: "impeller",
    seal: "seal",
    compressor: "compressor",
    breaker: "breaker",
    electric: "electric",
    transmitter: "transmitter",
    instrument: "instrument",
    safety: "safety",
    generic: "generic"
  };
  return map[normalized] || "";
}

function exportDrawingAsPng() {
  if (state.modalViewMode === "3d" && state.cad3dController && state.cad3dController.exportPng) {
    const code = (document.getElementById("drawingModalMeta").textContent || "cad3d").split("·")[0].trim();
    if (state.cad3dController.exportPng(`${code}-inkworks-3d.png`)) {
      showImportResult("تم تصدير اللوحة ثلاثية الأبعاد (Inkworks) بصيغة PNG.");
      return;
    }
  }
  const svg = document.querySelector("#drawingModalCanvas svg");
  if (!svg) return;

  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 860;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f2f7f8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const ratio = Math.min(canvas.width / img.width, canvas.height / img.height) * 0.9;
    const w = img.width * ratio;
    const h = img.height * ratio;
    const x = (canvas.width - w) / 2;
    const y = (canvas.height - h) / 2;
    ctx.drawImage(img, x, y, w, h);
    const link = document.createElement("a");
    const code = (document.getElementById("drawingModalMeta").textContent || "drawing").split("·")[0].trim();
    link.download = `${code}-drawing.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    URL.revokeObjectURL(url);
    showImportResult("تم تصدير الرسم الفني بصيغة PNG.");
  };
  img.src = url;
}

function showImportResult(message) {
  const target = document.getElementById("importResult");
  target.textContent = message;
  target.classList.add("visible");
  pushOutputLog(message, "نجاح");
}

function pushOutputLog(message, status = "معلومة") {
  state.outputLog.unshift({
    time: new Date().toLocaleString("ar-DZ"),
    message,
    status
  });
  state.outputLog = state.outputLog.slice(0, 40);
  renderOutputLog();
}

function renderOutputLog() {
  const body = document.getElementById("outputLogTable");
  if (!body) return;
  const rows = state.outputLog.length
    ? state.outputLog
    : [{ time: new Date().toLocaleString("ar-DZ"), message: "لا توجد عمليات بعد. ستظهر نتائج الإضافة والاستيراد هنا.", status: "معلومة" }];
  body.innerHTML = rows
    .map((row) => `<tr><td>${row.time}</td><td>${escapeHtml(row.message)}</td><td>${row.status}</td></tr>`)
    .join("");
}

function loadCompanies() {
  return JSON.parse(localStorage.getItem("saifidridi-stock-companies") || "[]");
}

function saveCompanies(companies) {
  localStorage.setItem("saifidridi-stock-companies", JSON.stringify(companies));
}

function loadUsers() {
  return JSON.parse(localStorage.getItem("saifidridi-stock-users") || "[]");
}

function saveUsers(users) {
  localStorage.setItem("saifidridi-stock-users", JSON.stringify(users));
}

function saveSession(session) {
  localStorage.setItem("saifidridi-stock-session", JSON.stringify(session));
}

function loadSession() {
  try {
    const session = JSON.parse(localStorage.getItem("saifidridi-stock-session") || "null");
    if (!session) return null;
    const user = loadUsers().find((item) => item.id === session.userId);
    const company = loadCompanies().find((item) => item.id === session.companyId);
    return user && company ? { user, company } : null;
  } catch {
    return null;
  }
}

function companyKey(suffix) {
  const companyId = state.currentCompany ? state.currentCompany.id : "public";
  return `saifidridi-stock-company-${companyId}-${suffix}`;
}

function generateCompanyCode() {
  let code = "";
  const companies = loadCompanies();
  do {
    code = `SDZ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  } while (companies.some((item) => item.code === code));
  return code;
}

function cryptoId(prefix) {
  const random = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`;
}

function setAuthMessage(message) {
  const target = document.getElementById("authMessage");
  target.textContent = message;
  target.classList.toggle("visible", Boolean(message));
}

function matrixPolicy(cell) {
  if (cell === "A-V") return "أولوية قصوى: قيمة عالية وحيوية";
  if (["B-V", "C-V"].includes(cell)) return "حيوية: لا يسمح بالنفاد";
  if (["A-E", "B-E"].includes(cell)) return "ضرورية: تخطيط شهري";
  if (cell === "C-D") return "ثانوية: ضبط الركود";
  return "رقابة دورية";
}

function supplierName(id) {
  return (suppliers.find((item) => item.id === id) || {}).name || "غير محدد";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function alertWeight(level) {
  return { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }[level] || 0;
}

function translateAlert(level) {
  return { CRITICAL: "حرج", HIGH: "عال", MEDIUM: "متوسط", LOW: "منخفض" }[level] || level;
}

function translateRisk(level) {
  return { RED: "أحمر", ORANGE: "برتقالي", YELLOW: "أصفر", GREEN: "أخضر" }[level] || level;
}

function translateVed(level) {
  return { VITAL: "حيوية", ESSENTIAL: "ضرورية", DESIRABLE: "ثانوية" }[level] || level;
}

function round(value) {
  return Math.round((value || 0) * 100) / 100;
}

function formatMoney(value) {
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 0
  }).format(value || 0);
}

