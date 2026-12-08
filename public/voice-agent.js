(function initSpeechToSpeechWidget() {
  if (window.__S2S_VOICE_WIDGET_LOADED__) return;
  window.__S2S_VOICE_WIDGET_LOADED__ = true;

  const SERVICE_MODE = window.__VOICE_SERVICE_MODE__ || "smartstock";
  const STORAGE_WS_KEY = "s2s_realtime_ws_url";
  const STORAGE_API_KEY = "s2s_smartstock_api_url";

  const DEFAULT_WS_URL = "ws://127.0.0.1:8765/v1/realtime";
  const DEFAULT_SMARTSTOCK_API =
    SERVICE_MODE === "smartstock" && window.location.port === "3000"
      ? ""
      : "http://127.0.0.1:3000";

  const AGRI_KB = {
    dates: {
      commodity: "تمور دقلة نور الجزائرية",
      markets: [
        { market: "الإمارات (دبي)", priceUsdPerTon: "2750-2900", note: "هامش ربحي يتجاوز 20% مقارنة بأسعار بسكرة" },
        { market: "المملكة العربية السعودية", priceUsdPerTon: "2600", note: "طلب مرتفع لموسم الضيافة" }
      ],
      corridor: "شحن بحري مبرد 40 قدم (+4°C) من ميناء الجزائر/جنجن إلى جبل علي (12-14 يوماً)",
      gafta: "رسوم جمركية 0% مع شهادة منشأ عربية وشهادة صحة نباتية"
    },
    olive_oil: {
      commodity: "زيت زيتون بكر ممتاز",
      markets: [
        { origin: "تونس (صفاقس وقبلي)", priceUsdPerTon: "7400-7800", note: "الشملالي والشيشي العضوي حموضة < 0.28%" },
        { origin: "الجزائر (تيزي وزو وبجاية)", priceUsdPerTon: "7200", note: "فليكسي تانك معفى جمركياً (GAFTA)" },
        { origin: "المغرب (سهل مكناس)", priceUsdPerTon: "7550", note: "البيشولين المعصور على البارد" }
      ],
      escrow: "يُؤمّن الدفع عبر حساب الضمان Escrow ولا يُحرر إلا بعد الفحص المخبري"
    },
    citrus: {
      commodity: "الموالح والبرتقال",
      corridor: "ميناء دمياط / الإسكندرية -> ميناء جدة الإسلامي (3-4 أيام إبحار)",
      packaging: "كرتون تلسكوبي 15 كغ مهوى على طبالي ISPM-15 (+3°C إلى +5°C)",
      docs: ["شهادة الحجر الزراعي", "تحليل متبقيات المبيدات", "تصريح SFDA / فسح", "شهادة المنشأ العربية"]
    },
    potatoes: {
      commodity: "البطاطس",
      note: "بورصة الأسعار الزراعية العربية للمقارنة بين مصر والجزائر والمغرب والسعودية مع شحن مبرد (+4°C إلى +6°C)."
    }
  };

  const LOCAL_TOOLS = [
    {
      type: "function",
      name: "smartstock_get_dashboard",
      description: "الحصول على مؤشرات لوحة القيادة والتنبيهات الحرجة وقيمة المخزون في SmartStock DZ.",
      parameters: { type: "object", properties: {}, additionalProperties: false }
    },
    {
      type: "function",
      name: "smartstock_search_parts",
      description: "البحث عن قطع الغيار في SmartStock DZ بالاسم أو الرمز أو تصنيف VED.",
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
      description: "تفاصيل قطعة غيار محددة وتوقعات إعادة الطلب.",
      parameters: {
        type: "object",
        properties: { code: { type: "string" } },
        required: ["code"],
        additionalProperties: false
      }
    },
    {
      type: "function",
      name: "smartstock_create_workflow",
      description: "إنشاء طلب شراء رسمي جديد لقطعة غيار في SmartStock DZ.",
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
      description: "استعلام أسعار السلع الزراعية العربية وأسواق التصدير في منصة ArabAgriTrade.",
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
      description: "شروط اتفاقية GAFTA (0% رسوم) ومسارات الشحن المبرد ونظام الضمان Escrow.",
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

  const PROMPTS =
    SERVICE_MODE === "agri2026"
      ? [
          "أسعار تصدير 500 طن تمور دقلة نور",
          "شروط GAFTA وتصدير الموالح",
          "عروض زيت الزيتون ونظام Escrow",
          "ما هي التنبيهات الحرجة في SmartStock DZ؟"
        ]
      : [
          "ما هي التنبيهات الحرجة في المخزون؟",
          "ابحث عن قطع VITAL للمضخات",
          "تفاصيل القطعة PMP-SEAL-001",
          "أسعار تصدير تمور دقلة نور في ArabAgriTrade"
        ];

  const SYSTEM_INSTRUCTIONS =
    SERVICE_MODE === "agri2026"
      ? "أنت المساعد الصوتي الذكي لمنصة سوقنا الزراعي العربي (ArabAgriTrade) المرتبطة أيضاً بمنصة SmartStock DZ. أجب باللغة العربية باختصار ووضوح، واستخدم الأدوات المتاحة لجلب أسعار السلع، شروط GAFTA، ممرات الشحن المبرد، أو حالة المخزون من SmartStock DZ عند السؤال عنها."
      : "أنت المساعد الصوتي الذكي لمنصة إدارة المخزون الصناعي SAIFIDRIDI STOCK DZ المرتبطة أيضاً بمنصة سوقنا الزراعي العربي ArabAgriTrade. أجب باللغة العربية باختصار ووضوح، واستخدم الأدوات المتاحة للاستعلام عن المخزون والقطع الحرجة وطلبات الشراء أو بيانات ArabAgriTrade.";

  const style = document.createElement("style");
  style.textContent = `
    .s2s-fab {
      position: fixed; bottom: 22px; left: 22px; z-index: 9998;
      display: inline-flex; align-items: center; gap: 8px;
      padding: 12px 18px; border-radius: 999px; border: none; cursor: pointer;
      background: linear-gradient(135deg, #0f766e, #047857); color: #fff;
      font-family: inherit; font-size: 14px; font-weight: 700;
      box-shadow: 0 12px 30px rgba(15, 118, 110, 0.35);
      transition: transform .18s ease, box-shadow .18s ease;
    }
    .s2s-fab:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(15, 118, 110, 0.45); }
    .s2s-fab.listening { background: linear-gradient(135deg, #dc2626, #ea580c); animation: s2s-pulse 1.4s infinite; }
    @keyframes s2s-pulse { 0%,100%{ box-shadow: 0 0 0 0 rgba(220,38,38,.45);} 50%{ box-shadow: 0 0 0 12px rgba(220,38,38,0);} }
    .s2s-panel {
      position: fixed; bottom: 82px; left: 22px; z-index: 9999;
      width: min(390px, calc(100vw - 32px)); max-height: 76vh;
      background: #0f172a; color: #f8fafc; border: 1px solid rgba(148,163,184,.25);
      border-radius: 18px; box-shadow: 0 24px 60px rgba(2,6,23,.55);
      display: none; flex-direction: column; overflow: hidden; direction: rtl;
      font-family: "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif;
    }
    .s2s-panel.open { display: flex; }
    .s2s-head {
      padding: 12px 14px; background: rgba(15, 118, 110, 0.22);
      border-bottom: 1px solid rgba(148,163,184,.2);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .s2s-head-title { font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 6px; }
    .s2s-badge { font-size: 11px; padding: 2px 8px; border-radius: 999px; background: rgba(16,185,129,.2); color: #6ee7b7; }
    .s2s-badge.off { background: rgba(248,113,113,.2); color: #fca5a5; }
    .s2s-close { background: transparent; border: none; color: #cbd5e1; font-size: 18px; cursor: pointer; }
    .s2s-cfg { padding: 10px 14px; background: rgba(30,41,59,.7); border-bottom: 1px solid rgba(148,163,184,.15); font-size: 12px; display: none; gap: 6px; flex-direction: column; }
    .s2s-cfg.open { display: flex; }
    .s2s-cfg input { width: 100%; padding: 6px 8px; border-radius: 8px; border: 1px solid #334155; background: #020617; color: #e2e8f0; font-size: 12px; direction: ltr; }
    .s2s-log { padding: 12px 14px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 8px; font-size: 13px; max-height: 300px; }
    .s2s-msg { padding: 8px 11px; border-radius: 12px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
    .s2s-msg.user { background: #1e293b; align-self: flex-start; border: 1px solid #334155; }
    .s2s-msg.ai { background: rgba(15, 118, 110, 0.25); align-self: flex-end; border: 1px solid rgba(20,184,166,.35); }
    .s2s-msg.sys { background: rgba(245, 158, 11, 0.14); color: #fde68a; font-size: 12px; border: 1px solid rgba(245,158,11,.25); }
    .s2s-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 14px 4px; }
    .s2s-chip { font-size: 11px; padding: 4px 9px; border-radius: 999px; border: 1px solid #334155; background: #1e293b; color: #cbd5e1; cursor: pointer; }
    .s2s-chip:hover { border-color: #14b8a6; color: #fff; }
    .s2s-controls { padding: 10px 14px 12px; border-top: 1px solid rgba(148,163,184,.2); display: flex; flex-direction: column; gap: 8px; }
    .s2s-row { display: flex; gap: 6px; }
    .s2s-btn { flex: 1; padding: 8px 10px; border-radius: 10px; border: none; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; color: #fff; background: #0f766e; }
    .s2s-btn.secondary { background: #334155; flex: 0 0 auto; }
    .s2s-btn.danger { background: #dc2626; }
    .s2s-input { flex: 1; padding: 8px 10px; border-radius: 10px; border: 1px solid #334155; background: #020617; color: #f8fafc; font-family: inherit; font-size: 13px; }
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "s2s-fab";
  fab.innerHTML = `<span>🎙️</span><span>المساعد الصوتي</span>`;

  const panel = document.createElement("section");
  panel.className = "s2s-panel";
  panel.setAttribute("aria-label", "Speech-to-Speech Realtime Voice Agent");
  panel.innerHTML = `
    <div class="s2s-head">
      <div class="s2s-head-title">
        <span>🎙️</span>
        <span>${SERVICE_MODE === "agri2026" ? "صوت سوقنا الزراعي" : "صوت SmartStock DZ"}</span>
        <span id="s2sStatusBadge" class="s2s-badge off">غير متصل</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <button id="s2sToggleCfg" class="s2s-close" type="button" title="إعدادات الخادم">⚙️</button>
        <button id="s2sCloseBtn" class="s2s-close" type="button" title="إغلاق">×</button>
      </div>
    </div>
    <div id="s2sCfgBox" class="s2s-cfg">
      <label>رابط خادم speech-to-speech Realtime (WS):
        <input id="s2sWsInput" type="text" />
      </label>
      <label>رابط خادم SmartStock DZ API:
        <input id="s2sApiInput" type="text" placeholder="http://127.0.0.1:3000" />
      </label>
      <button id="s2sSaveCfg" class="s2s-btn" type="button">حفظ الإعدادات</button>
    </div>
    <div id="s2sLog" class="s2s-log"></div>
    <div id="s2sChips" class="s2s-chips"></div>
    <div class="s2s-controls">
      <div class="s2s-row">
        <button id="s2sConnectBtn" class="s2s-btn" type="button">اتصال بخادم الصوت</button>
        <button id="s2sMicBtn" class="s2s-btn secondary" type="button">تشغيل الميكروفون</button>
      </div>
      <form id="s2sTextForm" class="s2s-row">
        <input id="s2sTextInput" class="s2s-input" type="text" placeholder="اكتب أو اسأل مباشرة..." />
        <button class="s2s-btn secondary" type="submit">إرسال</button>
      </form>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const badge = panel.querySelector("#s2sStatusBadge");
  const logEl = panel.querySelector("#s2sLog");
  const cfgBox = panel.querySelector("#s2sCfgBox");
  const wsInput = panel.querySelector("#s2sWsInput");
  const apiInput = panel.querySelector("#s2sApiInput");
  const connectBtn = panel.querySelector("#s2sConnectBtn");
  const micBtn = panel.querySelector("#s2sMicBtn");
  const textForm = panel.querySelector("#s2sTextForm");
  const textInput = panel.querySelector("#s2sTextInput");
  const chipsEl = panel.querySelector("#s2sChips");

  wsInput.value = localStorage.getItem(STORAGE_WS_KEY) || DEFAULT_WS_URL;
  apiInput.value = localStorage.getItem(STORAGE_API_KEY) ?? DEFAULT_SMARTSTOCK_API;

  let ws = null;
  let audioCtx = null;
  let micStream = null;
  let micProcessor = null;
  let micActive = false;
  let nextPlayTime = 0;
  let activeSources = [];
  let activeAiMsgEl = null;

  function addMessage(role, text) {
    const el = document.createElement("div");
    el.className = `s2s-msg ${role}`;
    el.textContent = text;
    logEl.appendChild(el);
    logEl.scrollTop = logEl.scrollHeight;
    return el;
  }

  addMessage(
    "sys",
    "مربوط مع huggingface/speech-to-speech عبر بروتوكول OpenAI Realtime، مع جسر أدوات لـ SmartStock DZ و ArabAgriTrade."
  );

  PROMPTS.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "s2s-chip";
    btn.textContent = p;
    btn.addEventListener("click", () => sendUserText(p));
    chipsEl.appendChild(btn);
  });

  fab.addEventListener("click", () => panel.classList.toggle("open"));
  panel.querySelector("#s2sCloseBtn").addEventListener("click", () => panel.classList.remove("open"));
  panel.querySelector("#s2sToggleCfg").addEventListener("click", () => cfgBox.classList.toggle("open"));
  panel.querySelector("#s2sSaveCfg").addEventListener("click", () => {
    localStorage.setItem(STORAGE_WS_KEY, wsInput.value.trim() || DEFAULT_WS_URL);
    localStorage.setItem(STORAGE_API_KEY, apiInput.value.trim());
    cfgBox.classList.remove("open");
    addMessage("sys", "تم حفظ إعدادات الخادم.");
  });

  function setStatus(connected) {
    badge.textContent = connected ? "متصل" : "غير متصل";
    badge.classList.toggle("off", !connected);
    connectBtn.textContent = connected ? "قطع الاتصال" : "اتصال بخادم الصوت";
    connectBtn.classList.toggle("danger", connected);
  }

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function stopPlayback() {
    activeSources.forEach((src) => {
      try { src.stop(); } catch {}
    });
    activeSources = [];
    if (audioCtx) nextPlayTime = audioCtx.currentTime;
  }

  function playPcm16Base64(b64, sampleRate = 16000) {
    const ctx = ensureAudioContext();
    const raw = atob(b64);
    const len = raw.length;
    const buf = new ArrayBuffer(len);
    const view = new Uint8Array(buf);
    for (let i = 0; i < len; i++) view[i] = raw.charCodeAt(i);
    const int16 = new Int16Array(buf);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

    const audioBuf = ctx.createBuffer(1, float32.length, sampleRate);
    audioBuf.copyToChannel(float32, 0);
    const src = ctx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(ctx.destination);
    const startAt = Math.max(ctx.currentTime + 0.02, nextPlayTime);
    src.start(startAt);
    nextPlayTime = startAt + audioBuf.duration;
    activeSources.push(src);
    src.onended = () => {
      activeSources = activeSources.filter((s) => s !== src);
    };
  }

  function floatTo16kPcmBase64(inputFloat, inputRate) {
    const targetRate = 16000;
    const ratio = inputRate / targetRate;
    const outLen = Math.max(1, Math.floor(inputFloat.length / ratio));
    const pcm = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const idx = Math.min(inputFloat.length - 1, Math.floor(i * ratio));
      const s = Math.max(-1, Math.min(1, inputFloat[idx]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(pcm.buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function executeBridgeTool(name, args) {
    const apiBase = (apiInput.value.trim() || DEFAULT_SMARTSTOCK_API).replace(/\/$/, "");
    if (name.startsWith("agri_")) {
      if (name === "agri_market_prices") {
        const c = String(args.commodity || "all").toLowerCase();
        return c === "all" ? AGRI_KB : AGRI_KB[c] || { error: "Unknown commodity" };
      }
      if (name === "agri_gafta_and_logistics") {
        const topic = String(args.topic || "gafta").toLowerCase();
        const map = {
          gafta: { duty: "0% بموجب اتفاقية GAFTA", docs: ["شهادة منشأ عربية", "شهادة صحة نباتية", "تحليل متبقيات المبيدات"] },
          cold_chain: { corridors: ["الجزائر -> جبل علي (+4°C، 12-14 يوماً)", "دمياط -> جدة (+3 إلى +5°C، 3-4 أيام)"] },
          escrow: { rule: "الضمان المالي Escrow يحمي المشتري والمورد حتى فحص الشحنة بميناء الوصول" }
        };
        return map[topic] || map.gafta;
      }
    }

    const endpoint = `${apiBase}/api/voice/tool`;
    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, arguments: args || {} })
      });
      const json = await resp.json();
      return json.output ?? json;
    } catch (err) {
      return {
        error: "تعذر الوصول إلى خادم SmartStock DZ المحلي",
        details: String(err.message || err),
        hint: "شغّل خادم SmartStock DZ عبر npm start على المنفذ 3000"
      };
    }
  }

  async function handleServerEvent(ev) {
    if (!ev || !ev.type) return;

    if (ev.type === "session.created") {
      setStatus(true);
      let tools = LOCAL_TOOLS;
      const apiBase = (apiInput.value.trim() || DEFAULT_SMARTSTOCK_API).replace(/\/$/, "");
      try {
        const cfg = await fetch(`${apiBase}/api/voice/config`).then((r) => (r.ok ? r.json() : null));
        if (cfg && Array.isArray(cfg.tools)) tools = cfg.tools;
      } catch {}

      ws.send(
        JSON.stringify({
          type: "session.update",
          session: {
            type: "realtime",
            instructions: SYSTEM_INSTRUCTIONS,
            tools,
            audio: {
              input: {
                format: { type: "audio/pcm", rate: 16000 },
                turn_detection: { type: "server_vad", interrupt_response: true }
              },
              output: { format: { type: "audio/pcm", rate: 16000 } }
            }
          }
        })
      );
      addMessage("sys", "تم تهيئة الجلسة الصوتية بنجاح. يمكنك التحدث الآن أو إرسال سؤال نصي.");
    } else if (ev.type === "input_audio_buffer.speech_started") {
      stopPlayback();
    } else if (ev.type === "conversation.item.input_audio_transcription.completed") {
      if (ev.transcript) addMessage("user", ev.transcript);
    } else if (ev.type === "response.output_audio.delta" && ev.delta) {
      playPcm16Base64(ev.delta, 16000);
    } else if (ev.type === "response.output_audio_transcript.delta" && ev.delta) {
      if (!activeAiMsgEl) activeAiMsgEl = addMessage("ai", "");
      activeAiMsgEl.textContent += ev.delta;
      logEl.scrollTop = logEl.scrollHeight;
    } else if (ev.type === "response.output_audio_transcript.done") {
      if (ev.transcript && activeAiMsgEl) activeAiMsgEl.textContent = ev.transcript;
      activeAiMsgEl = null;
    } else if (ev.type === "response.function_call_arguments.done") {
      let parsedArgs = {};
      try { parsedArgs = ev.arguments ? JSON.parse(ev.arguments) : {}; } catch {}
      addMessage("sys", `⚙️ تنفيذ أداة: ${ev.name}`);
      const output = await executeBridgeTool(ev.name, parsedArgs);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "conversation.item.create",
            item: {
              type: "function_call_output",
              call_id: ev.call_id,
              output: JSON.stringify(output)
            }
          })
        );
        ws.send(JSON.stringify({ type: "response.create" }));
      }
    } else if (ev.type === "error") {
      addMessage("sys", `⚠️ خطأ: ${ev.error?.message || JSON.stringify(ev)}`);
    }
  }

  function connectWs() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      stopMic();
      ws.close();
      return;
    }
    const url = wsInput.value.trim() || DEFAULT_WS_URL;
    try {
      ws = new WebSocket(url);
    } catch (err) {
      addMessage("sys", `تعذر فتح الاتصال: ${err.message}`);
      return;
    }
    ws.onmessage = (msg) => {
      try {
        handleServerEvent(JSON.parse(msg.data));
      } catch {}
    };
    ws.onclose = () => {
      setStatus(false);
      stopMic();
      addMessage(
        "sys",
        "انقطع الاتصال بخادم speech-to-speech. تأكد من تشغيل: speech-to-speech serve (المنفذ 8765)."
      );
    };
    ws.onerror = () => {
      addMessage(
        "sys",
        "تعذر الاتصال بـ " + url + ". يمكنك استخدام الاستعلام المباشر عبر الأزرار السريعة ريثما تشغل خادم speech-to-speech."
      );
    };
  }

  async function startMic() {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      addMessage("sys", "اتصل أولاً بخادم الصوت ثم شغّل الميكروفون.");
      return;
    }
    const ctx = ensureAudioContext();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = ctx.createMediaStreamSource(micStream);
    micProcessor = ctx.createScriptProcessor(4096, 1, 1);
    micProcessor.onaudioprocess = (e) => {
      if (!micActive || !ws || ws.readyState !== WebSocket.OPEN) return;
      const b64 = floatTo16kPcmBase64(e.inputBuffer.getChannelData(0), ctx.sampleRate);
      ws.send(JSON.stringify({ type: "input_audio_buffer.append", audio: b64 }));
    };
    source.connect(micProcessor);
    micProcessor.connect(ctx.destination);
    micActive = true;
    fab.classList.add("listening");
    micBtn.textContent = "إيقاف الميكروفون";
    micBtn.classList.add("danger");
  }

  function stopMic() {
    micActive = false;
    fab.classList.remove("listening");
    micBtn.textContent = "تشغيل الميكروفون";
    micBtn.classList.remove("danger");
    if (micProcessor) {
      try { micProcessor.disconnect(); } catch {}
      micProcessor = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  async function runOfflinePreviewQuery(text) {
    const lower = text.toLowerCase();
    if (lower.includes("تمور") || lower.includes("دقلة")) {
      return await executeBridgeTool("agri_market_prices", { commodity: "dates" });
    }
    if (lower.includes("زيت") || lower.includes("escrow")) {
      return await executeBridgeTool("agri_market_prices", { commodity: "olive_oil" });
    }
    if (lower.includes("gafta") || lower.includes("موالح") || lower.includes("شحن")) {
      return await executeBridgeTool("agri_gafta_and_logistics", { topic: lower.includes("شحن") ? "cold_chain" : "gafta" });
    }
    const codeMatch = text.match(/[A-Z]{2,5}-[A-Z0-9]{2,5}-\d{2,4}/i);
    if (codeMatch) {
      return await executeBridgeTool("smartstock_get_part", { code: codeMatch[0].toUpperCase() });
    }
    if (lower.includes("vital") || lower.includes("مضخ")) {
      return await executeBridgeTool("smartstock_search_parts", { ved: "VITAL" });
    }
    if (SERVICE_MODE === "agri2026" && !lower.includes("smartstock") && !lower.includes("مخزون")) {
      return await executeBridgeTool("agri_market_prices", { commodity: "all" });
    }
    return await executeBridgeTool("smartstock_get_dashboard", {});
  }

  async function sendUserText(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    addMessage("user", clean);

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "conversation.item.create",
          item: {
            type: "message",
            role: "user",
            content: [{ type: "input_text", text: clean }]
          }
        })
      );
      ws.send(JSON.stringify({ type: "response.create" }));
      return;
    }

    const preview = await runOfflinePreviewQuery(clean);
    const formatted = JSON.stringify(preview, null, 2);
    addMessage("ai", formatted);
    if ("speechSynthesis" in window) {
      try {
        const utter = new SpeechSynthesisUtterance(
          preview.error ? preview.error : "تم جلب البيانات المطلوبة بنجاح وهي معروضة في النافذة."
        );
        utter.lang = "ar-SA";
        window.speechSynthesis.speak(utter);
      } catch {}
    }
  }

  connectBtn.addEventListener("click", connectWs);
  micBtn.addEventListener("click", () => {
    if (micActive) stopMic();
    else startMic().catch((err) => addMessage("sys", `تعذر تشغيل الميكروفون: ${err.message}`));
  });
  textForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = textInput.value;
    textInput.value = "";
    sendUserText(val);
  });
})();
