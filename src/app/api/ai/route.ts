import { NextResponse } from "next/server";

interface AiRequestBody {
  message?: string;
  mode?: "concierge" | "booking";
  lang?: "ru" | "en";
}

const SYSTEM_PROMPT = `You are S7FAR AI — the official interactive assistant on the website of artist & producer S7FAR (Dmitry Safargaliev / SAFARHALLIEV).
Real playable tracks on the site (use exact trackIndex 0..6):
  0: "02:16 (Ложусь отдыхать)" (82 BPM, 4:13 FULL STUDIO MASTER, late-night atmospheric vibe)
  1: "ДО ДНА (Не по мне)" (91 BPM, 3:17 FULL STREAMING MASTER, deep cinema energy)
  2: "ИЗ ХРУСТАЛЯ (feat. Кент)" (76 BPM, 3:01 FULL STUDIO MASTER, duet, raw emotion)
  3: "ДОМА ТИХО" (86 BPM, 2:52 FULL BEAT-LOCKED MASTER, intimate late-night beat)
  4: "КОД 7 (Вес тишины)" (90 BPM, 2:47 FULL SONG MASTER, atmospheric tension)
  5: "ПАП, ЭТО Я" (92 BPM, flagship confessional single preview)
  6: "ОБНИМУ" (intimate raw lyric preview)
Official Telegram channels: https://t.me/safarhalliev and https://t.me/safarhalliev_music.
Never invent fake cities, fake merch, or fake tours. Keep replies sharp, stylish, 2-3 sentences max, matching the user's language (Russian or English).
Return ONLY valid JSON: {"reply": string, "trackIndex": 0 | 1 | 2 | 3 | 4 | 5 | 6 | null}`;

function localFallback(message: string) {
  const q = message.toLowerCase();

  if (q.includes("букинг") || q.includes("концерт") || q.includes("фит") || q.includes("синк") || q.includes("сотруд") || q.includes("book")) {
    return {
      reply:
        "S7FAR открыт к концертам, сильным фитам, продакшну и синк-лицензированию. Заполни форму в разделе EPK ниже или напиши напрямую в Telegram @safarhalliev.",
      trackIndex: 0,
      provider: "s7far-engine",
    };
  }

  if (q.includes("до дна") || q.includes("шторм") || q.includes("кач") || q.includes("энерг")) {
    return {
      reply:
        "Включай полный мастер «ДО ДНА (Не по мне)» (91 BPM) — мощный саб-бас и киношный нерв. Можешь сразу переключить режим звука на CAR BASS в плеере.",
      trackIndex: 1,
      provider: "s7far-engine",
    };
  }

  if (q.includes("хрустал") || q.includes("дуэт") || q.includes("кент")) {
    return {
      reply:
        "«ИЗ ХРУСТАЛЯ (feat. Кент)» (76 BPM, A minor) — полный студийный дуэтный мастер с живой глубиной. Жми кнопку ниже, чтобы запустить трек.",
      trackIndex: 2,
      provider: "s7far-engine",
    };
  }

  if (q.includes("тихо") || q.includes("дома")) {
    return {
      reply:
        "«ДОМА ТИХО» — полный бит-лок мастер для спокойной ночной сессии. Отлично заходит в режиме NIGHT / SLOWED.",
      trackIndex: 3,
      provider: "s7far-engine",
    };
  }

  if (q.includes("код") || q.includes("тишин")) {
    return {
      reply:
        "«КОД 7 (Вес тишины)» — плотный атмосферный мастер 90 BPM. Запускай прямо здесь и тестируй эквалайзер в разделе Музыка.",
      trackIndex: 4,
      provider: "s7far-engine",
    };
  }

  if (q.includes("пап") || q.includes("флагман")) {
    return {
      reply:
        "«ПАП, ЭТО Я» (92 BPM) — главный личный сингл S7FAR. Превью играет прямо на сайте, а полный дроп и клипы — в @safarhalliev.",
      trackIndex: 5,
      provider: "s7far-engine",
    };
  }

  if (q.includes("телеграм") || q.includes("tg") || q.includes("ссылк")) {
    return {
      reply:
        "Официальные каналы S7FAR: @safarhalliev (основной канал, лайвы и дропы) и @safarhalliev_music (весь музыкальный каталог).",
      trackIndex: null,
      provider: "s7far-engine",
    };
  }

  return {
    reply:
      "Начни с полного студийного мастера «02:16 (Ложусь отдыхать)» (4:13, 82 BPM) — ночная атмосфера и фирменный вокал S7FAR. Также на сайте доступны ещё 4 полных трека и живой эквалайзер!",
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
              maxOutputTokens: 260,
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
              typeof parsed.trackIndex === "number" && parsed.trackIndex >= 0 && parsed.trackIndex <= 6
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
