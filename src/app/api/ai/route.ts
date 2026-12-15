import { NextResponse } from "next/server";

interface AiRequestBody {
  message?: string;
  mode?: "concierge" | "booking";
  lang?: "ru" | "en";
}

const SYSTEM_PROMPT = `You are S7FAR AI — the official interactive assistant on the website of artist & producer S7FAR (Dmitry Safargaliev / SAFARHALLIEV).
Important fact: S7FAR is preparing his debut release — no full tracks have been officially released yet. Only short official teaser snippets (7-12s) are previewed on the site:
  0: "ПАП, ЭТО Я" (12s teaser snippet · 92 BPM)
  1: "02:16" (7s late-night teaser snippet · 82 BPM)
  2: "ОБНИМУ" (9s raw lyric teaser snippet)
Official Telegram channels: https://t.me/safarhalliev and https://t.me/safarhalliev_music.
Never claim full tracks are already released. Never invent fake cities, merch, or tours. Keep replies sharp, stylish, 2-3 sentences max, matching the user's language (Russian or English).
Return ONLY valid JSON: {"reply": string, "trackIndex": 0 | 1 | 2 | null}`;

function localFallback(message: string) {
  const q = message.toLowerCase();

  if (q.includes("букинг") || q.includes("концерт") || q.includes("фит") || q.includes("сотруд") || q.includes("book")) {
    return {
      reply:
        "S7FAR открыт к сильным фитам, продакшну, выступлениям и медиа-проектам. Оставь заявку в разделе «Букинг» или напиши напрямую в Telegram @safarhalliev.",
      trackIndex: 0,
      provider: "s7far-engine",
    };
  }

  if (q.includes("02") || q.includes("ноч")) {
    return {
      reply:
        "Полноценный релиз «02:16» ещё впереди — сейчас на сайте доступен короткий 7-секундный тизер. Подпишись на @safarhalliev, чтобы услышать премьеру первым.",
      trackIndex: 1,
      provider: "s7far-engine",
    };
  }

  if (q.includes("обним") || q.includes("лирик")) {
    return {
      reply:
        "«ОБНИМУ» — 9-секундный лирический отрывок будущего материала. Жми кнопку ниже, чтобы послушать тизер прямо сейчас.",
      trackIndex: 2,
      provider: "s7far-engine",
    };
  }

  if (q.includes("телеграм") || q.includes("tg") || q.includes("ссылк") || q.includes("когда")) {
    return {
      reply:
        "Дебютный релиз S7FAR готовится к выходу. Все анонсы, закрытые отрывки и дата дропа появятся первыми в Telegram @safarhalliev.",
      trackIndex: null,
      provider: "s7far-engine",
    };
  }

  return {
    reply:
      "Официальных полных релизов ещё не выходило — сейчас на портале открыты только 3 коротких тизера готовящегося материала. Начни с отрывка «ПАП, ЭТО Я» и залетай в список первых на дебют!",
    trackIndex: 0,
    provider: "s7far-engine",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const message = (body.message || "").trim().slice(0, 600);
    if (!message) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\nUser: ${message}` }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.7,
              maxOutputTokens: 240,
            },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        try {
          const parsed = JSON.parse(rawText);
          if (parsed?.reply) {
            const idx =
              typeof parsed.trackIndex === "number" && parsed.trackIndex >= 0 && parsed.trackIndex <= 2
                ? parsed.trackIndex
                : null;
            return NextResponse.json({
              reply: String(parsed.reply),
              trackIndex: idx,
              provider: "gemini-2.5-flash",
            });
          }
        } catch {
          // fall through
        }
      }
    }

    return NextResponse.json(localFallback(message));
  } catch {
    return NextResponse.json(localFallback(""));
  }
}
