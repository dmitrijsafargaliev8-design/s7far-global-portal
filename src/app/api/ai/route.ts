import { NextResponse } from "next/server";

interface AiRequestBody {
  message?: string;
  mode?: "concierge" | "booking";
  lang?: "ru" | "en";
}

const SYSTEM_PROMPT = `You are S7FAR AI — the official interactive AI concierge of versatile multi-genre artist S7FAR (Dmitry Safargaliev).
Facts about S7FAR:
- Multi-genre artist, producer & A24-style visual director spanning Melodic R&B/Pop, Acoustic Lyricism, Arena Rock-Trap, 35mm Cinema Hip-Hop, Club/Electronic, and Night Drive.
- Available playable preview tracks on the site (use exact trackIndex 0, 1, or 2):
  0: "ПАП, ЭТО Я" (92 BPM, confessional cinematic rap, deep emotion, 35mm nocturne)
  1: "ОБНИМУ" (intimate raw melodic lyricism, warmth, closeness)
  2: "02:16 (Ложусь отдыхать)" (82 BPM, late-night atmospheric vibe, insomnia, night drive)
- Full catalog also includes "ДО ДНА (Не по мне)", "ИЗ ХРУСТАЛЯ (feat. Кент)", and "ЧУЖОЙ ПОТОЛОК" on Telegram @safarhalliev_music.
- Official channels: https://t.me/safarhalliev and https://t.me/safarhalliev_music.
- Style: concise (2-4 sharp sentences max), stylish, confident, peer-to-peer, zero cringe or corporate clichés. Match the user's language (Russian or English).
Return ONLY valid JSON: {"reply": string, "trackIndex": 0 | 1 | 2 | null}`;

function localFallback(message: string, mode: string, lang: string) {
  const q = message.toLowerCase();

  if (mode === "booking" || q.includes("букинг") || q.includes("концерт") || q.includes("синк") || q.includes("sync") || q.includes("book")) {
    return {
      reply:
        lang === "ru"
          ? "Принял запрос по букингу/синку. S7FAR работает в форматах: лайв-выступление, синк-лицензирование (-14 LUFS + инструменталы/стемы готовы) и бренд-коллаборации. Оставь контакты в разделе EPK — команда ответит в течение 24 часов."
          : "Got your booking/sync request. S7FAR is available for live shows, sync licensing (-14 LUFS masters & stems ready), and brand collaborations. Drop your contact in the EPK tab for a 24h response.",
      trackIndex: 0,
      provider: "s7far-engine",
    };
  }

  if (q.includes("ноч") || q.includes("груст") || q.includes("спат") || q.includes("дорог") || q.includes("night") || q.includes("drive") || q.includes("02")) {
    return {
      reply:
        lang === "ru"
          ? "Под ночной вайб и дорогу идеально зайдёт «02:16 (Ложусь отдыхать)» — 82 BPM, вязкая атмосфера бессонницы и тихий свет фар. Включай прямо кнопкой ниже."
          : "For late-night hours and midnight drives, «02:16» (82 BPM) hits the exact atmospheric pulse. Hit play below.",
      trackIndex: 2,
      provider: "s7far-engine",
    };
  }

  if (q.includes("любов") || q.includes("тепл") || q.includes("обним") || q.includes("лирик") || q.includes("love") || q.includes("warm") || q.includes("chill")) {
    return {
      reply:
        lang === "ru"
          ? "Если хочется живой близости и честной лирики без лишнего пафоса — включай «ОБНИМУ». Чистый нерв и тёплый вокал."
          : "For raw intimacy and honest melodic lyricism, queue up «OBNIMU». Pure vocal nerve.",
      trackIndex: 1,
      provider: "s7far-engine",
    };
  }

  return {
    reply:
      lang === "ru"
        ? "Начни с флагмана «ПАП, ЭТО Я» — 92 BPM, киношный 35mm-звук и сильная исповедь. А если хочешь ночную атмосферу — переключи на «02:16», или на «ОБНИМУ» для чистой лирики."
        : "Start with the flagship cut «PAP, ETO YA» (92 BPM) — 35mm cinematic weight and raw confession. Switch to «02:16» for midnight atmosphere or «OBNIMU» for intimate vocals.",
    trackIndex: 0,
    provider: "s7far-engine",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const message = (body.message || "").trim().slice(0, 600);
    const mode = body.mode || "concierge";
    const lang = body.lang || "ru";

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
            contents: [
              {
                role: "user",
                parts: [{ text: `${SYSTEM_PROMPT}\n\nMode: ${mode}\nLanguage: ${lang}\nUser: ${message}` }],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.7,
              maxOutputTokens: 280,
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
            return NextResponse.json({
              reply: String(parsed.reply),
              trackIndex:
                parsed.trackIndex === 0 || parsed.trackIndex === 1 || parsed.trackIndex === 2
                  ? parsed.trackIndex
                  : null,
              provider: "gemini-2.5-flash",
            });
          }
        } catch {
          // Fall through to local engine if JSON parse fails
        }
      }
    }

    return NextResponse.json(localFallback(message, mode, lang));
  } catch {
    return NextResponse.json(localFallback("", "concierge", "ru"));
  }
}
