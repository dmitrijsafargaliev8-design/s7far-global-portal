import { NextResponse } from "next/server";

interface AiRequestBody {
  message?: string;
  lang?: string;
}

const SYSTEM_PROMPT = `You are S7FAR AI — the official assistant on the website of independent artist S7FAR (Dmitry Safargaliev / SAFARHALLIEV).
Strict rule: S7FAR has NOT released any tracks yet, and there are NO tracks or audio/video snippets on the site.
Never invent tracks, track names, snippets, cities, prices, or tours.
Official Telegram: https://t.me/safarhalliev and https://t.me/safarhalliev_music.
Keep replies sharp, concise (2-3 sentences max), matching the user's language (Russian, Ukrainian, or English).
Return ONLY valid JSON: {"reply": string}`;

function localFallback(message: string) {
  const q = message.toLowerCase();
  if (q.includes("букинг") || q.includes("концерт") || q.includes("фит") || q.includes("сотруд") || q.includes("book")) {
    return {
      reply:
        "S7FAR открыт к сильным коллаборациям, продакшну и медиа-проектам. Оставь заявку в форме рядом или напиши напрямую в Telegram @safarhalliev.",
      provider: "s7far-engine",
    };
  }
  if (q.includes("трек") || q.includes("песн") || q.includes("музык") || q.includes("релиз") || q.includes("track") || q.includes("music")) {
    return {
      reply:
        "Официальных треков и отрывков в открытом доступе пока нет — дебют готовится. Подпишись на Telegram @safarhalliev и войди в список первой волны, чтобы узнать о старте первым.",
      provider: "s7far-engine",
    };
  }
  if (q.includes("brand") || q.includes("бренд") || q.includes("мерч") || q.includes("одежд")) {
    return {
      reply:
        "SAFAR BRAND 2.0 представлен в разделе /brand как концептуальная витрина. Ранний доступ к будущим лимитированным релизам открывается через Telegram @safarhalliev.",
      provider: "s7far-engine",
    };
  }
  return {
    reply:
      "Я S7FAR AI. Треков и отрывков на сайте сейчас нет — артист готовит чистый дебют. Здесь можно посмотреть визуальный архив, SAFAR BRAND, получить 3D VIP Pass или оставить заявку на сотрудничество.",
    provider: "s7far-engine",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const message = (body.message || "").trim();
    if (!message) {
      return NextResponse.json({ reply: "Напиши вопрос о S7FAR, SAFAR BRAND или сотрудничестве." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(localFallback(message));
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}

User: ${message}` }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 220 },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(localFallback(message));
    }

    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (typeof parsed.reply === "string" && parsed.reply.trim()) {
        return NextResponse.json({ reply: parsed.reply.trim(), provider: "gemini" });
      }
    }
    return NextResponse.json(localFallback(message));
  } catch {
    return NextResponse.json(localFallback(""));
  }
}
