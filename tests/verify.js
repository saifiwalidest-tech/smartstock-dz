const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const {
  createAppServer,
  classifyAbcVed,
  predictReorderPoint,
  computeBomReadiness,
  generateStepContent,
  SEED_PARTS
} = require("../server/server");

const ROOT = path.join(__dirname, "..");

async function runTests() {
  console.log("1. Checking JS syntax across server and frontend files...");
  const jsFiles = [
    "server/server.js",
    "public/app.js",
    "public/drawings.js",
    "public/cad3d.js",
    "public/voice-agent.js"
  ];
  for (const rel of jsFiles) {
    execFileSync(process.execPath, ["--check", path.join(ROOT, rel)]);
    console.log(`   OK: ${rel}`);
  }

  console.log("2. Checking HTML & frontend consistency...");
  const html = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
  for (const requiredId of [
    "demoLoginBtn",
    "rolePermissionsBadge",
    "partsCategoryBar",
    "partsSearch",
    "partsCategorySelect",
    "openAllDrawingsBtn",
    "workflowTableBody",
    "mode2dBtn",
    "mode3dBtn",
    "cad3dModalViewport",
    "downloadStepBtn",
    "modalTabBom",
    "platformGuideBanner",
    "platformTopVideoPlayer",
    "toastStack"
  ]) {
    assert.ok(html.includes(`id="${requiredId}"`), `Missing element #${requiredId} in index.html`);
  }
  assert.ok(html.includes("smartstock-dz-explainer-4min.mp4"), "4-min explainer video must be linked in index.html");
  assert.ok(fs.existsSync(path.join(ROOT, "public", "smartstock-dz-explainer-4min.mp4")), "Missing smartstock-dz-explainer-4min.mp4");
  assert.ok(html.includes('<script src="cad3d.js"></script>'), "cad3d.js must be loaded in index.html");

  const drawingsJs = fs.readFileSync(path.join(ROOT, "public", "drawings.js"), "utf8");
  assert.ok(drawingsJs.includes('id="bgGrid"'), "SVG pattern #bgGrid must be defined in drawings.js");
  assert.ok(!drawingsJs.includes("المكexpansionبوسة"), "Typo should be fixed in drawings.js");

  const vm = require("node:vm");
  for (const deck of [
    { file: "defense.html", count: 9 },
    { file: "pitch-deck.html", count: 13 }
  ]) {
    const deckHtml = fs.readFileSync(path.join(ROOT, "public", deck.file), "utf8");
    const m = deckHtml.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(m, `Missing inline script in ${deck.file}`);
    new vm.Script(m[1]);
    for (let i = 0; i < deck.count; i++) {
      assert.ok(deckHtml.includes(`data-step="${i}"`), `Missing station ${i} in ${deck.file}`);
    }
    console.log(`   OK: ${deck.file} (${deck.count} stations)`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, "public", "smartstock_dz_logo.svg")), "Missing smartstock_dz_logo.svg");

  console.log("3. Testing ABC-VED, Reorder Point, BOM Readiness, and STEP export units...");
  const classified = classifyAbcVed(SEED_PARTS);
  assert.equal(classified.length, SEED_PARTS.length);
  assert.ok(classified.every((p) => ["A", "B", "C"].includes(p.abcClass)));
  assert.ok(classified.every((p) => ["RED", "ORANGE", "YELLOW", "GREEN"].includes(p.riskColor)));

  const mtr = classified.find((p) => p.code === "MTR-CIANO-125");
  assert.ok(mtr, "Seed should include MTR-CIANO-125");
  const pred = predictReorderPoint(mtr);
  assert.ok(pred.recommendedReorderPoint >= mtr.safetyStock);

  const conveyor = SEED_PARTS.find((p) => p.code === "CNV-MOD-041");
  const bom = computeBomReadiness(conveyor, SEED_PARTS);
  assert.ok(bom && bom.items.length === 3);
  assert.ok(bom.maxBuildableAssemblies >= 0);

  const stepText = generateStepContent(mtr);
  assert.ok(stepText.startsWith("ISO-10303-21;"));
  assert.ok(stepText.includes("END-ISO-10303-21;"));
  assert.ok(stepText.includes("MTR-CIANO-125"));

  console.log("4. Testing HTTP REST API & static serving end-to-end...");
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "smartstock-test-"));
  const tempStore = path.join(tempDir, "store.json");
  const server = createAppServer({ storeFile: tempStore });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, "ok");

    const openApiRes = await fetch(`${baseUrl}/api/openapi.json`);
    assert.equal(openApiRes.status, 200);
    const openApi = await openApiRes.json();
    assert.equal(openApi.openapi, "3.0.3");

    const searchRes = await fetch(`${baseUrl}/api/parts?q=IGP-PRM-042`);
    assert.equal(searchRes.status, 200);
    const searchItems = await searchRes.json();
    assert.equal(searchItems.length, 1);
    assert.equal(searchItems[0].code, "IGP-PRM-042");

    const detailRes = await fetch(`${baseUrl}/api/parts/CNV-MOD-041`);
    assert.equal(detailRes.status, 200);
    const detail = await detailRes.json();
    assert.ok(detail.bomReadiness);
    assert.equal(detail.stepDownloadUrl, "/api/parts/CNV-MOD-041/step");

    const stepRes = await fetch(`${baseUrl}/api/parts/IGP-PRM-042/step`);
    assert.equal(stepRes.status, 200);
    assert.ok((stepRes.headers.get("content-type") || "").includes("application/step"));
    const stepBody = await stepRes.text();
    assert.ok(stepBody.includes("ISO-10303-21;"));

    const badPost = await fetch(`${baseUrl}/api/parts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Missing code" })
    });
    assert.equal(badPost.status, 400);

    const createPartRes = await fetch(`${baseUrl}/api/parts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: "TST-VAL-999",
        name: "Test Valve",
        arabicName: "صمام اختبار",
        vedClass: "VITAL",
        quantity: 10,
        unitPrice: 50000
      })
    });
    assert.equal(createPartRes.status, 201);

    const stockRes = await fetch(`${baseUrl}/api/parts/TST-VAL-999/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movementType: "MAINTENANCE_USE", delta: 3 })
    });
    assert.equal(stockRes.status, 200);
    const stockPayload = await stockRes.json();
    assert.equal(stockPayload.part.currentStock, 7);

    const wfCreate = await fetch(`${baseUrl}/api/workflows`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partCode: "TST-VAL-999", quantity: 5 })
    });
    assert.equal(wfCreate.status, 201);
    const wf = await wfCreate.json();
    assert.equal(wf.status, "REQUESTED");

    for (const expectedStatus of ["DOCUMENT_CHECK", "APPROVED", "ORDERED", "RECEIVED"]) {
      const adv = await fetch(`${baseUrl}/api/workflows/${wf.id}/advance`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      assert.equal(adv.status, 200);
      const advJson = await adv.json();
      assert.equal(advJson.status, expectedStatus);
    }

    const updatedDetail = await (await fetch(`${baseUrl}/api/parts/TST-VAL-999`)).json();
    assert.equal(updatedDetail.part.currentStock, 12);

    const csvRes = await fetch(`${baseUrl}/data/awesome-industrial-datasets.csv`);
    assert.equal(csvRes.status, 200);
    assert.ok((csvRes.headers.get("content-type") || "").includes("text/csv"));

    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);

    const defenseRes = await fetch(`${baseUrl}/defense.html`);
    assert.equal(defenseRes.status, 200);

    const pitchRes = await fetch(`${baseUrl}/pitch-deck.html`);
    assert.equal(pitchRes.status, 200);

    const logoRes = await fetch(`${baseUrl}/smartstock_dz_logo.svg`);
    assert.equal(logoRes.status, 200);
    assert.ok((logoRes.headers.get("content-type") || "").includes("image/svg+xml"));

    const voiceCfgRes = await fetch(`${baseUrl}/api/voice/config`);
    assert.equal(voiceCfgRes.status, 200);
    const voiceCfg = await voiceCfgRes.json();
    assert.ok(voiceCfg.realtimeWsUrl.includes("/v1/realtime"));
    assert.ok(Array.isArray(voiceCfg.tools) && voiceCfg.tools.length >= 6);

    const voiceSmartToolRes = await fetch(`${baseUrl}/api/voice/tool`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "smartstock_get_dashboard", arguments: {} })
    });
    assert.equal(voiceSmartToolRes.status, 200);
    const voiceSmartTool = await voiceSmartToolRes.json();
    assert.equal(voiceSmartTool.ok, true);
    assert.ok(voiceSmartTool.output.kpis.partsCount >= SEED_PARTS.length);

    const voiceAgriToolRes = await fetch(`${baseUrl}/api/voice/tool`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "agri_market_prices", arguments: { commodity: "dates" } })
    });
    assert.equal(voiceAgriToolRes.status, 200);
    const voiceAgriTool = await voiceAgriToolRes.json();
    assert.equal(voiceAgriTool.ok, true);
    assert.ok(voiceAgriTool.output.commodity.includes("دقلة نور"));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  console.log("ALL TESTS PASSED!");
}

runTests().catch((error) => {
  console.error("TEST FAILED:", error);
  process.exit(1);
});
