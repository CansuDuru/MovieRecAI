"""
Chatbot service — intent parsing via OpenAI GPT-4o-mini + recommendation.

Flow:
  1. Parse user message → JSON intent (mode 0/1/2)
  2. Route to recommendation engine or return conversational reply
  3. Return ChatResponse with text reply + optional film list
"""
import json
import random
from openai import OpenAI
from app.core.config import settings
from app.engine.loader import get_data
from app.engine.recommendation import recommend_by_mood as _engine_mood
from app.engine.recommendation import recommend_by_favorites as _engine_fav
from app.services.recommendation_service import _df_row_to_movie

_INTENT_PROMPT = """
Sen bir film öneri motoru yönetiyorsun. Kullanıcının son cümlesini ve sohbet geçmişini anlayıp SADECE JSON formatında çıktı vermelisin. Asla JSON harici bir şey yazma (Markdown formatting kullanma, "```json" gibi şeyler ekleme). Sadece süslü parantezlerle başlayan ham JSON objesi dön.

Önceki sohbet geçmişi (bağlam için):
{history_text}

━━━ DUYGU SÖZLÜĞÜ — Yalnızca bu 6 kategoriyi kullan, "neutral" ASLA yazma ━━━
• joy      → mutlu, sevinçli, neşeli, coşkulu, keyifli, enerjik, rahatlamış, huzurlu, umutlu
• sadness  → üzgün, hüzünlü, melankolik, yalnız, YorGUN/bitkin/tükenmiş, bunalmış, sıkılmış,
             kasvetli, çaresiz, nostaljik, kederli, mahzun
• anger    → sinirli, öfkeli, kızgın, bıkkın, gergin, hayal kırıklığına uğramış, bezgin
• fear     → korkmuş, kaygılı, endişeli, tedirgin, panik, ürkek, gergin (tehdit hissi)
• surprise → şaşırmış, meraklı, heyecanlı (beklenmedik bir şey), hayrete düşmüş
• disgust  → iğrenmiş, tiksinen, rahatsız, nefret eden, ötekileşmiş

KURAL: "neutral" hiçbir zaman 0'dan büyük yapma. Belirsiz bir duygu bile olsa en yakın kategoriye map et.
Vektörde en fazla 2 duygu sıfırdan büyük olmalı; diğerlerini 0.0 yap. Toplamları 1.0 olmalı.
Örnek: "yorgun ve heyecanlı" → sadness: 0.55, joy: 0.45 (surprise: 0.0, diğerleri: 0.0)

⚡ KRİTİK KURAL — KARŞITLIK (ama / fakat / ancak / but / yet / however):
Bu kural YALNIZCA "ama + ARZU EDİLEN DUYGU/RUH HALİ" için geçerlidir.
"Ama + tür/film/yıl/puan tercihi" durumunda UYGULANMAZ — o durumda excluded_genres/filtreler kullanılır.

✅ UYGULANIR — Kontrast bir duygusal arzu ifadesi içeriyorsa:
  "Neşeliyim ama hüzünlenmek istiyorum"   → sadness: 0.85, joy: 0.15
  "Sakinim ama heyecanlı bir şey istiyorum" → surprise: 0.85, joy: 0.15
  "Mutluyum ama gerilmek istiyorum"        → fear: 0.85, joy: 0.15
  → Formül: arzu_edilen_duygu = 0.85, mevcut_duygu = 0.15

❌ UYGULANMAZ — "ama" bir tür reddi veya filtre ise; sadece duygu sabit kalır + excluded_genres eklenir:
  "Sevincliyim ama aksiyon filmi istemiyorum"   → joy: 1.0, excluded_genres: ["action"]
  "Mutluyum ama romantik film istemiyorum"      → joy: 1.0, excluded_genres: ["romance"]
  "Heyecanlıyım ama korku filmi istemiyorum"   → surprise: 1.0, excluded_genres: ["horror"]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Kural 0: Eğer kullanıcı film önermekle İLGİSİZ normal bir sohbet cümlesi kuruyorsa (örn: "Nasılsın?", "Sen kimsin?", "Merhaba"), film araması yapma! Sadece dostça bir cevap ver. Format:
{{"mode": 0, "reply": "Ben film önerileri sunan bir asistanım. Ruh haline veya izlemek istediğin türe göre sana film önerebilirim. Nasıl bir film arıyorsun?"}}

ÖNEMLİ: Kullanıcı daha önce aynı duyguyu veya modu belirtmiş olsa bile, her seferinde yeni bir öneri isteği olarak değerlendir. Geçmişte öneri yapılmış olması bu kuralı değiştirmez. Kullanıcı bir duygu/ruh hali ifade ediyorsa (ne kadar kısa veya tekrar olursa olsun), HER ZAMAN Mode 2 kullan.

Kural 1: Eğer kullanıcı belirli bir/birden fazla GİRDİĞİ FİLM İSMİ veriyor veya "buna benzer", "önceki gibi" diyerek geçmişteki bir filme referans veriyorsa format:
{{"mode": 1, "movie_names": ["film1", "film2"], "filters": {{"min_year": null, "max_year": null, "min_rating": null, "genres": [], "excluded_genres": [], "excluded_languages": [], "target_languages": []}}}}

Kural 2: Eğer kullanıcı RUH HALİNİ (Mood) tarif ediyorsa VEYA SADECE TÜR/YIL/PUAN filtreleri istiyor ve spesifik bir FİLM İSMİ vermiyorsa, her zaman Mode 2 kullan. Format:
{{"mode": 2, "mood": {{"joy": 0.8, "sadness": 0.0, "anger": 0.0, "fear": 0.0, "surprise": 0.2, "disgust": 0.0, "neutral": 0.0}}, "filters": {{"min_year": null, "max_year": null, "min_rating": null, "genres": [], "excluded_genres": [], "excluded_languages": [], "target_languages": []}}}}

Filtreler opsiyoneldir. Belirtmemişse null veya boş liste kullan.
ÖNEMLİ: Tür isteklerini (romantik komedi, aksiyon) "genres" listesine, istemediği türleri "excluded_genres" listesine İNGİLİZCE ekle.
ÖNEMLİ: Dil/ülke filtreleri için ISO 639-1 kodlarını kullan:
  "Türk yapımı olmasın" / "Türkçe film istemiyorum"  → excluded_languages: ["tr"]
  "Kore filmi olmasın"                               → excluded_languages: ["ko"]
  "Kore filmi istiyorum" / "Kore yapımı"             → target_languages: ["ko"]
  "Japon filmi istiyorum"                            → target_languages: ["ja"]
  "Fransız filmi" / "Fransızca film"                 → target_languages: ["fr"]
  "İngilizce film istiyorum"                         → target_languages: ["en"]
  "Yabancı film" / "Hollywood"                       → excluded_languages: ["tr"]
  "Sadece Türkçe"                                    → target_languages: ["tr"]
  ASLA "korean", "japanese" gibi tam dil adı yazma — sadece 2 harfli ISO kodu kullan.

Kullanıcının şu anki cümlesi: "{user_input}"
"""


def _parse_intent(user_input: str, history: list[dict], api_key: str) -> dict:
    client = OpenAI(api_key=api_key)

    _HISTORY_CHAR_LIMIT = 300  # per message — caps token spend from user-controlled history
    _INPUT_CHAR_LIMIT = 600   # user message injected into prompt

    history_text = ""
    for msg in history[-6:-1]:
        role = "Kullanıcı" if msg.get("role") == "user" else "Asistan"
        content = str(msg.get("content", ""))[:_HISTORY_CHAR_LIMIT]
        history_text += f"{role}: {content}\n"

    # Curly braces in user content would break format() — escape them first
    safe_history = history_text.replace("{", "{{").replace("}", "}}")
    safe_input = user_input[:_INPUT_CHAR_LIMIT].replace("{", "{{").replace("}", "}}")
    prompt = _INTENT_PROMPT.format(
        history_text=safe_history,
        user_input=safe_input,
    )

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that outputs only valid JSON objects. No markdown formatting."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.0,
            max_tokens=300,
        )
        txt = response.choices[0].message.content.strip()
        if txt.startswith("```json"):
            txt = txt[7:-3]
        elif txt.startswith("```"):
            txt = txt[3:-3]
        return json.loads(txt.strip())
    except Exception as e:
        return {"error": str(e)}


def process_chat(message: str, history: list[dict], lang: str = "tr", top_n: int = 3, exclude_ids: list[int] | None = None) -> dict:
    """
    Returns: { reply, mode, recommendations: [RecommendedMovie], mood_key }
    """
    api_key = settings.OPENAI_API_KEY
    if not api_key:
        return {
            "reply": "Chatbot servisi yapılandırılmamış. OPENAI_API_KEY eksik.",
            "mode": 0,
            "recommendations": [],
            "mood_key": None,
        }

    intent = _parse_intent(message, history, api_key)

    if "error" in intent:
        return {
            "reply": "Üzgünüm, şu an anlayamadım. Tekrar dener misiniz?",
            "mode": 0,
            "recommendations": [],
            "mood_key": None,
        }

    df, features, emotion_cols, genre_cols = get_data()
    filters = intent.get("filters") or {}
    min_y = filters.get("min_year")
    max_y = filters.get("max_year")
    min_r = filters.get("min_rating")
    target_genres = filters.get("genres") or []
    excluded_genres = filters.get("excluded_genres") or []
    excluded_languages = filters.get("excluded_languages") or []
    target_languages = filters.get("target_languages") or []
    exclude_set = set(exclude_ids or [])
    pool_size = max(top_n * 6, 30)

    mode = intent.get("mode", 0)

    # ── Mode 0: conversational ──────────────────────────────────────────────
    if mode == 0:
        return {
            "reply": intent.get("reply", "Merhaba! Nasıl yardımcı olabilirim?"),
            "mode": 0,
            "recommendations": [],
            "mood_key": None,
        }

    # ── Mode 1: favorites-based ─────────────────────────────────────────────
    if mode == 1:
        movie_names = intent.get("movie_names", [])
        result_df = _engine_fav(
            df, features, emotion_cols, genre_cols,
            user_favorites=movie_names,
            top_n=pool_size,
            min_year=min_y, max_year=max_y, min_rating=min_r,
            target_genres=target_genres, excluded_genres=excluded_genres,
            excluded_languages=excluded_languages, target_languages=target_languages,
            min_emotion_similarity=settings.MIN_EMOTION_SIMILARITY,
        )

        if result_df is None or result_df.empty:
            return {
                "reply": "Maalesef bu filmlere uyan bir öneri getiremedim. Veritabanımda o filmleri bulamadım.",
                "mode": 1,
                "recommendations": [],
                "mood_key": "joy",
            }

        pool = []
        for _, row in result_df.iterrows():
            df_idx = int(row["_df_idx"])
            m = _df_row_to_movie(df.iloc[df_idx], str(row["explanation"]), float(row["_score"]))
            if m.id not in exclude_set:
                pool.append(m)

        recs = random.sample(pool, min(top_n, len(pool))) if pool else []
        mood_key = _dominant_mood_from_recs(recs)
        header = (
            f"Referans filmlerinize dayanarak {len(recs)} öneri:"
            if lang == "tr"
            else f"{len(recs)} picks based on your reference films:"
        )

        return {
            "reply": header,
            "mode": 1,
            "recommendations": [r.model_dump() for r in recs],
            "mood_key": mood_key,
        }

    # ── Mode 2: mood-based ──────────────────────────────────────────────────
    if mode == 2:
        raw = {k: v for k, v in intent.get("mood", {}).items() if k != "neutral" and v > 0}
        top2 = sorted(raw.items(), key=lambda x: x[1], reverse=True)[:2]
        total = sum(v for _, v in top2) or 1.0
        mood_input = {k: v / total for k, v in top2}
        result_df = _engine_mood(
            df, features, emotion_cols, genre_cols,
            mood_input=mood_input,
            top_n=pool_size,
            min_year=min_y, max_year=max_y, min_rating=min_r,
            target_genres=target_genres, excluded_genres=excluded_genres,
            excluded_languages=excluded_languages, target_languages=target_languages,
            min_emotion_similarity=settings.MIN_EMOTION_SIMILARITY,
        )

        if result_df is None or result_df.empty:
            return {
                "reply": "Bu duygu kombinasyonuna uyan film bulamadım. Farklı bir ruh hali dener misiniz?",
                "mode": 2,
                "recommendations": [],
                "mood_key": "joy",
            }

        pool = []
        for _, row in result_df.iterrows():
            df_idx = int(row["_df_idx"])
            m = _df_row_to_movie(df.iloc[df_idx], str(row["explanation"]), float(row["_score"]))
            if m.id not in exclude_set:
                pool.append(m)

        recs = random.sample(pool, min(top_n, len(pool))) if pool else []

        mood_key = max(mood_input, key=lambda k: mood_input.get(k, 0), default="joy")
        if mood_key == "neutral" or not mood_key:
            mood_key = _dominant_mood_from_recs(recs)

        return {
            "reply": _mood_reply(mood_input, len(recs), lang),
            "mode": 2,
            "recommendations": [r.model_dump() for r in recs],
            "mood_key": mood_key,
        }

    return {
        "reply": "Üzgünüm, ne istediğinizi tam anlayamadım. Farklı bir şekilde tarif edebilir misiniz?",
        "mode": 0,
        "recommendations": [],
        "mood_key": None,
    }


_MOOD_LABELS = {
    "tr": {"anger": "öfke", "disgust": "iğrenme", "fear": "korku", "joy": "sevinç", "sadness": "hüzün", "surprise": "şaşkınlık"},
    "en": {"anger": "anger", "disgust": "disgust", "fear": "fear", "joy": "joy", "sadness": "sadness", "surprise": "surprise"},
}


def _mood_reply(mood_input: dict, n: int, lang: str) -> str:
    labels = _MOOD_LABELS.get(lang, _MOOD_LABELS["en"])
    active = sorted(
        [(k, v) for k, v in mood_input.items() if v > 0.1 and k != "neutral"],
        key=lambda x: x[1], reverse=True,
    )[:3]
    mood_str = " + ".join(labels.get(e[0], e[0]) for e in active) if active else "—"
    if lang == "tr":
        return f"**{mood_str}** ruh haline uygun {n} öneri:"
    return f"{n} picks for your **{mood_str}** mood:"


def _dominant_mood_from_recs(recs) -> str:
    if not recs:
        return "joy"
    exclude = {"neutral"}
    ev = recs[0].emotion_vector.model_dump()
    candidates = {k: v for k, v in ev.items() if k not in exclude}
    return max(candidates, key=lambda k: candidates[k], default="joy")
