"""
Unified huggingface/speech-to-speech --tool-module for:
  1. SAIFIDRIDI STOCK DZ (SmartStock DZ) REST API
  2. ArabAgriTrade (https://didadod.github.io/agri2026/) agricultural trade intelligence

Usage with huggingface/speech-to-speech:
  speech-to-speech local --tool-module ai.speech_to_speech_tools
  speech-to-speech talk --url ws://127.0.0.1:8765/v1/realtime --tool-module ai.speech_to_speech_tools
"""

from __future__ import annotations

import asyncio
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Any

try:
    from speech_to_speech.api.openai_realtime.audio_client import ToolResult
except ImportError:
    @dataclass(frozen=True)
    class ToolResult:  # type: ignore[no-redef]
        """Fallback ToolResult when tested outside speech-to-speech."""

        output: Any
        create_response: bool = True


SMARTSTOCK_API_URL = os.environ.get("SMARTSTOCK_API_URL", "http://127.0.0.1:3000").rstrip("/")
AGRI2026_URL = os.environ.get("AGRI2026_URL", "https://didadod.github.io/agri2026/").rstrip("/") + "/"

ARAB_AGRI_MARKET_DATA: dict[str, dict[str, Any]] = {
    "dates": {
        "commodity_ar": "تمور دقلة نور الجزائرية",
        "top_markets": [
            {"market": "الإمارات (دبي)", "price_usd_per_ton": "2750-2900", "margin_note": "هامش ربحي يتجاوز 20% مقارنة بأسعار بسكرة"},
            {"market": "المملكة العربية السعودية", "price_usd_per_ton": "2600", "margin_note": "طلب مرتفع لموسم الضيافة"},
        ],
        "gafta_duty": "0% معفاة بالكامل",
        "cold_chain": "حاويات مبردة 40 قدم (+4°C) من ميناء الجزائر/جنجن إلى جبل علي (12-14 يوماً)",
    },
    "olive_oil": {
        "commodity_ar": "زيت زيتون بكر ممتاز",
        "top_markets": [
            {"origin": "تونس (صفاقس وقبلي - الشملالي/الشيشي)", "price_usd_per_ton": "7400-7800", "acidity": "< 0.28%", "certs": ["Organic EU", "USDA", "IOC"]},
            {"origin": "الجزائر (تيزي وزو وبجاية)", "price_usd_per_ton": "7200", "packaging": "Flexitank", "duty": "معفى جمركياً (GAFTA)"},
            {"origin": "المغرب (سهل مكناس - بيشولين)", "price_usd_per_ton": "7550", "note": "معصور على البارد"},
        ],
        "escrow": "ضمان تجاري Escrow: لا يُحرر المبلغ إلا بعد فحص المختبر المعتمد لعينة الشحنة بميناء الاستلام.",
    },
    "citrus": {
        "commodity_ar": "الموالح والبرتقال",
        "corridor": "ميناء دمياط / الإسكندرية -> ميناء جدة الإسلامي (3-4 أيام إبحار)",
        "packaging": "كرتون تلسكوبي مهوى 15 كغ على طبالي خشبية معقمة ISPM-15، تبريد مسبق (+3°C إلى +5°C)",
        "required_docs": [
            "شهادة الحجر الزراعي (Phytosanitary Certificate)",
            "شهادة خلو متبقيات المبيدات",
            "إذن استيراد مسبق وتصريح SFDA عبر نظام فسح",
            "شهادة المنشأ العربية الموحدة (GAFTA 0%)",
        ],
    },
    "potatoes": {
        "commodity_ar": "البطاطس",
        "summary": "مقارنة أسعار البطاطس ومتطلبات التبريد والمنشأ متاحة عبر بورصة الأسعار الزراعية العربية في منصة ArabAgriTrade.",
        "cold_chain": "شحن مبرد (+4°C إلى +6°C) مع مجسات IoT وتغليف مهوى.",
    },
}


TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "name": "smartstock_get_dashboard",
        "description": "Get SmartStock DZ executive KPIs, total inventory value, stagnant stock ratio, and critical/high reorder alerts.",
        "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
    },
    {
        "type": "function",
        "name": "smartstock_search_parts",
        "description": "Search spare parts and stock items in SmartStock DZ by keyword, code, category, or VED class.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Search query (part name, Arabic name, code, or system)."},
                "ved": {"type": "string", "enum": ["VITAL", "ESSENTIAL", "DESIRABLE"], "description": "Optional VED criticality filter."},
            },
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "smartstock_get_part",
        "description": "Get detailed specifications, current stock, reorder prediction, and BOM readiness for a specific part code.",
        "parameters": {
            "type": "object",
            "properties": {
                "code": {"type": "string", "description": "Part code such as PMP-SEAL-001 or ELC-BRK-015."},
            },
            "required": ["code"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "smartstock_adjust_stock",
        "description": "Adjust stock quantity for a SmartStock DZ part (receipt, maintenance issue, or manual adjustment).",
        "parameters": {
            "type": "object",
            "properties": {
                "code": {"type": "string", "description": "Part code."},
                "movement_type": {"type": "string", "enum": ["RECEIPT", "MAINTENANCE_USE", "ADJUSTMENT"]},
                "quantity": {"type": "number", "description": "Positive quantity change (or signed delta for ADJUSTMENT)."},
                "notes": {"type": "string", "description": "Optional note for the movement log."},
            },
            "required": ["code", "movement_type", "quantity"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "smartstock_create_workflow",
        "description": "Create a new purchase requisition approval workflow in SmartStock DZ for a part code.",
        "parameters": {
            "type": "object",
            "properties": {
                "part_code": {"type": "string", "description": "Target part code."},
                "quantity": {"type": "integer", "minimum": 1, "description": "Quantity to order."},
                "notes": {"type": "string", "description": "Optional requisition notes."},
            },
            "required": ["part_code", "quantity"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "agri_market_prices",
        "description": "Query ArabAgriTrade (agri2026) Arab agricultural commodity prices, top export markets, and Escrow trade options.",
        "parameters": {
            "type": "object",
            "properties": {
                "commodity": {
                    "type": "string",
                    "enum": ["dates", "olive_oil", "citrus", "potatoes", "all"],
                    "description": "Agricultural commodity category.",
                },
            },
            "required": ["commodity"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "agri_gafta_and_logistics",
        "description": "Get GAFTA 0% tariff rules, phytosanitary certificates, and cold-chain shipping corridors from ArabAgriTrade (agri2026).",
        "parameters": {
            "type": "object",
            "properties": {
                "topic": {
                    "type": "string",
                    "enum": ["gafta", "cold_chain", "escrow", "portal_status"],
                    "description": "Trade advisory topic or live portal check.",
                },
            },
            "required": ["topic"],
            "additionalProperties": False,
        },
    },
]


def _http_json(method: str, path: str, payload: dict[str, Any] | None = None) -> dict[str, Any] | list[Any]:
    url = f"{SMARTSTOCK_API_URL}{path}"
    data = None
    headers = {"Accept": "application/json"}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        return {"error": f"HTTP {exc.code}", "details": body, "url": url}
    except Exception as exc:  # noqa: BLE001
        return {
            "error": str(exc),
            "hint": f"Make sure SmartStock DZ server is running at {SMARTSTOCK_API_URL} (npm start).",
        }


def _check_agri_portal() -> dict[str, Any]:
    req = urllib.request.Request(AGRI2026_URL, method="HEAD")
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            return {
                "portal_url": AGRI2026_URL,
                "status": resp.status,
                "online": True,
                "platform": "ArabAgriTrade | سوقنا الزراعي العربي",
            }
    except Exception as exc:  # noqa: BLE001
        return {"portal_url": AGRI2026_URL, "online": False, "error": str(exc)}


async def execute_tool(name: str, arguments: dict[str, Any]) -> ToolResult:
    """Execute a SmartStock DZ or ArabAgriTrade tool call from speech-to-speech."""
    args = arguments or {}

    if name == "smartstock_get_dashboard":
        data = await asyncio.to_thread(_http_json, "GET", "/api/dashboard")
        if isinstance(data, dict) and "kpis" in data:
            high_risk = [
                {
                    "code": p.get("partCode"),
                    "name": p.get("partName"),
                    "alertLevel": p.get("alertLevel"),
                    "currentStock": p.get("currentStock"),
                    "recommendedReorderPoint": p.get("recommendedReorderPoint"),
                }
                for p in data.get("predictions", [])
                if p.get("alertLevel") in ("CRITICAL", "HIGH")
            ][:8]
            return ToolResult(
                {
                    "kpis": data["kpis"],
                    "critical_and_high_alerts": high_risk,
                    "active_workflows": len(data.get("workflows", [])),
                },
                create_response=True,
            )
        return ToolResult(data, create_response=True)

    if name == "smartstock_search_parts":
        params: dict[str, str] = {}
        if args.get("query"):
            params["q"] = str(args["query"])
        if args.get("ved"):
            params["ved"] = str(args["ved"])
        qs = f"?{urllib.parse.urlencode(params)}" if params else ""
        data = await asyncio.to_thread(_http_json, "GET", f"/api/parts{qs}")
        if isinstance(data, list):
            summary = [
                {
                    "code": p.get("code"),
                    "name": p.get("arabicName") or p.get("name"),
                    "currentStock": p.get("currentStock"),
                    "safetyStock": p.get("safetyStock"),
                    "matrixClass": p.get("matrixClass"),
                    "riskColor": p.get("riskColor"),
                    "unitPrice": p.get("unitPrice"),
                }
                for p in data[:12]
            ]
            return ToolResult({"count": len(data), "parts": summary}, create_response=True)
        return ToolResult(data, create_response=True)

    if name == "smartstock_get_part":
        code = urllib.parse.quote(str(args["code"]).strip().upper())
        data = await asyncio.to_thread(_http_json, "GET", f"/api/parts/{code}")
        return ToolResult(data, create_response=True)

    if name == "smartstock_adjust_stock":
        code = urllib.parse.quote(str(args["code"]).strip().upper())
        payload = {
            "movementType": str(args["movement_type"]).upper(),
            "delta": float(args["quantity"]),
            "notes": str(args.get("notes") or "تعديل عبر المساعد الصوتي speech-to-speech"),
        }
        data = await asyncio.to_thread(_http_json, "PATCH", f"/api/parts/{code}/stock", payload)
        return ToolResult(data, create_response=True)

    if name == "smartstock_create_workflow":
        payload = {
            "partCode": str(args["part_code"]).strip().upper(),
            "quantity": int(args["quantity"]),
            "notes": str(args.get("notes") or "طلب شراء عبر المساعد الصوتي speech-to-speech"),
        }
        data = await asyncio.to_thread(_http_json, "POST", "/api/workflows", payload)
        return ToolResult(data, create_response=True)

    if name == "agri_market_prices":
        commodity = str(args.get("commodity", "all")).lower()
        if commodity == "all":
            return ToolResult(
                {"portal": AGRI2026_URL, "commodities": ARAB_AGRI_MARKET_DATA},
                create_response=True,
            )
        entry = ARAB_AGRI_MARKET_DATA.get(commodity)
        if not entry:
            return ToolResult({"error": f"Unknown commodity: {commodity}"}, create_response=True)
        return ToolResult({"portal": AGRI2026_URL, "commodity": commodity, "data": entry}, create_response=True)

    if name == "agri_gafta_and_logistics":
        topic = str(args.get("topic", "gafta")).lower()
        if topic == "portal_status":
            status = await asyncio.to_thread(_check_agri_portal)
            return ToolResult(status, create_response=True)
        if topic == "gafta":
            return ToolResult(
                {
                    "agreement": "اتفاقية التجارة العربية الكبرى (GAFTA)",
                    "customs_duty": "0% إعفاء جمركي كامل عند توفر شهادة المنشأ العربية الموحدة",
                    "mandatory_docs": [
                        "شهادة المنشأ العربية المعتمدة من الغرفة التجارية",
                        "شهادة الصحة النباتية (Phytosanitary Certificate)",
                        "تحليل متبقيات المبيدات للسلع المصدرة",
                        "تصريح الاستيراد المسبق (مثل SFDA / فسح عند التصدير للسعودية)",
                    ],
                },
                create_response=True,
            )
        if topic == "cold_chain":
            return ToolResult(
                {
                    "corridors": [
                        "الجزائر / جنجن -> جبل علي (دبي): بحري مبرد 40 قدم (+4°C)، 12-14 يوماً",
                        "دمياط / الإسكندرية -> جدة الإسلامي: بحري مبرد (+3°C إلى +5°C)، 3-4 أيام",
                        "الجزائر <-> تونس: نقل بري مبرد مجهز بمجسات حرارة IoT",
                    ],
                    "packaging": "طبالي خشبية معقمة حرارياً ISPM-15 وصناديق مهواة",
                },
                create_response=True,
            )
        if topic == "escrow":
            return ToolResult(
                {
                    "mechanism": "الضمان المالي الذكي Escrow في منصة ArabAgriTrade",
                    "rule": "يتم حجز قيمة الصفقة ولا يُحرر المبلغ للمورد إلا بعد المعاينة والفحص المخبري لعينة الشحنة في ميناء الوصول.",
                },
                create_response=True,
            )

    return ToolResult({"error": f"Unknown tool: {name}"}, create_response=True)
