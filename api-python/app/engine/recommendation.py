import pandas as pd
import numpy as np
from sklearn.preprocessing import MultiLabelBinarizer, normalize
from sklearn.metrics.pairwise import cosine_similarity


def build_hybrid_features(df, alpha=0.6, beta=0.4):

    emotion_cols = [
        "emotion_anger",
        "emotion_disgust",
        "emotion_fear",
        "emotion_joy",
        "emotion_sadness",
        "emotion_surprise"
    ]

    emotion_matrix = normalize(df[emotion_cols].values)

    df["genre_list"] = df["genres"].apply(lambda x: x.split("|"))
    mlb = MultiLabelBinarizer()
    genre_matrix = normalize(mlb.fit_transform(df["genre_list"]))

    final_features = np.concatenate([
        alpha * emotion_matrix,
        beta * genre_matrix
    ], axis=1)

    genre_cols = mlb.classes_

    return final_features, emotion_cols, genre_cols


def explain_recommendation(user_vector, movie_vector, emotion_cols):

    emotion_length = len(emotion_cols)

    user_emotions = user_vector[:emotion_length]
    movie_emotions = movie_vector[:emotion_length]

    user_top = np.argsort(user_emotions)[-2:]
    movie_top = np.argsort(movie_emotions)[-2:]

    common = set(user_top).intersection(set(movie_top))

    tr_map = {
        "joy": "Neşe",
        "sadness": "Hüzün",
        "anger": "Aksiyon/Gerilim",
        "fear": "Korku/Gizem",
        "surprise": "Şaşkınlık/Sürpriz",
        "disgust": "Karanlık/Tiksinti"
    }

    if common:
        emotion_names = [
            tr_map.get(emotion_cols[i].replace("emotion_", ""), emotion_cols[i])
            for i in common
        ]
        if len(emotion_names) > 1:
            return f"Bu yapımı seçtim çünkü içindeki güçlü **{emotion_names[0]}** ve **{emotion_names[1]}** hisleri tam olarak aradığınız atmosfere uyuyor."
        else:
            return f"Bu film tam size göre, çünkü aradığınız yoğun **{emotion_names[0]}** duygusunu harika bir şekilde yansıtıyor."
    else:
        return "Ruh halinize ve genel film zevkinize en çok uyan, atmosferiyle sizi içine çekecek mükemmel bir seçenek."


def recommend_by_favorites(
    df,
    final_features,
    emotion_cols,
    genre_cols,
    user_favorites,
    top_n=5,
    min_year=None,
    max_year=None,
    min_rating=None,
    target_genres=None,
    excluded_genres=None,
    excluded_languages=None,
    target_languages=None,
    min_emotion_similarity=0.0
):

    indices = []

    for title in user_favorites:
        match = df[df["title"].str.contains(title, case=False, regex=False)]
        if not match.empty:
            indices.append(match.index[0])

    if not indices:
        return None

    user_profile = np.mean(final_features[indices], axis=0)

    favorite_genres = set()
    for idx in indices:
        for g in str(df.iloc[idx]["genres"]).lower().split("|"):
            favorite_genres.add(g.strip())

    try:
        joy_idx = emotion_cols.index("emotion_joy")
        fear_idx = emotion_cols.index("emotion_fear")
        anger_idx = emotion_cols.index("emotion_anger")
        sadness_idx = emotion_cols.index("emotion_sadness")

        if any(g in favorite_genres for g in ["animation", "family", "comedy"]):
            user_profile[joy_idx] += 0.25

        if any(g in favorite_genres for g in ["horror", "thriller"]):
            user_profile[fear_idx] += 0.25

        if any(g in favorite_genres for g in ["crime", "revenge", "action"]):
            user_profile[anger_idx] += 0.25

        if any(g in favorite_genres for g in ["drama", "loss", "biography"]):
            user_profile[sadness_idx] += 0.25

    except ValueError:
        pass

    similarities = cosine_similarity(
        user_profile.reshape(1, -1),
        final_features
    )[0]

    similarities[indices] = -1

    if min_year is not None or max_year is not None or min_rating is not None:
        for i in range(len(df)):
            row = df.iloc[i]

            if min_rating is not None:
                try:
                    rating = float(row['vote_average'])
                    if rating < float(min_rating):
                        similarities[i] = -1
                        continue
                except Exception:
                    pass

            if min_year is not None or max_year is not None:
                try:
                    year_str = str(row['release_date'])[:4]
                    if year_str.isdigit():
                        year = int(year_str)
                        if min_year is not None and year < int(min_year):
                            similarities[i] = -1
                            continue
                        if max_year is not None and year > int(max_year):
                            similarities[i] = -1
                            continue
                except Exception:
                    pass

    # -------------------------------------------------------------
    # EMOTION THRESHOLD GATE (genre-leakage fix — report §5)
    # Candidates below min_emotion_similarity are excluded before
    # genre re-ranking, preventing emotionally unrelated films from
    # appearing due to accidental genre overlap.
    # -------------------------------------------------------------
    if min_emotion_similarity and min_emotion_similarity > 0:
        emotion_length = len(emotion_cols)
        emotion_user = user_profile[:emotion_length].reshape(1, -1)
        if np.linalg.norm(emotion_user) > 0:
            pure_emotion_sims = cosine_similarity(
                emotion_user, final_features[:, :emotion_length]
            )[0]
            for i in range(len(df)):
                if similarities[i] != -1 and pure_emotion_sims[i] < min_emotion_similarity:
                    similarities[i] = -1

    if excluded_genres:
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            g = str(df.iloc[i]["genres"]).lower()
            if any(exc.lower() in g for exc in excluded_genres):
                similarities[i] = -1

    if excluded_languages and "original_language" in df.columns:
        excluded_lang_set = {lang.lower() for lang in excluded_languages}
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            lang = str(df.iloc[i].get("original_language", "") or "").lower()
            if lang in excluded_lang_set:
                similarities[i] = -1

    if target_languages and "original_language" in df.columns:
        target_lang_set = {lang.lower() for lang in target_languages}
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            lang = str(df.iloc[i].get("original_language", "") or "").lower()
            if lang not in target_lang_set:
                similarities[i] = -1

    if target_genres:
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            g = str(df.iloc[i]["genres"]).lower()
            match_count = sum(1 for req in target_genres if req.lower() in g)

            if match_count == 0:
                similarities[i] = -1
            else:
                similarities[i] += (match_count * 0.2)

    recommended_indices = similarities.argsort()[::-1]

    results = []
    seen_titles = set()

    for idx in recommended_indices:
        if similarities[idx] == -1:
            continue

        title = df.iloc[idx]["title"]
        if title in seen_titles:
            continue

        seen_titles.add(title)

        explanation = explain_recommendation(
            user_profile,
            final_features[idx],
            emotion_cols
        )

        results.append({
            "title": title,
            "genres": df.iloc[idx]["genres"],
            "explanation": explanation,
            "_df_idx": idx,
            "_score": float(similarities[idx]),
        })

        if len(results) >= top_n:
            break

    return pd.DataFrame(results)


def recommend_by_mood(
    df,
    final_features,
    emotion_cols,
    genre_cols,
    mood_input,
    top_n=5,
    min_year=None,
    max_year=None,
    min_rating=None,
    target_genres=None,
    excluded_genres=None,
    excluded_languages=None,
    target_languages=None,
    min_emotion_similarity=0.0
):

    emotion_length = len(emotion_cols)
    genre_length = len(genre_cols)

    emotion_vector = np.zeros(emotion_length)
    for i, col in enumerate(emotion_cols):
        emotion_vector[i] = mood_input.get(col.replace("emotion_", ""), 0.0)

    if np.sum(emotion_vector) > 0:
        emotion_vector = emotion_vector / np.linalg.norm(emotion_vector)

    genre_vector = np.zeros(genre_length)
    genre_cols_lower = [g.lower() for g in genre_cols]

    def add_genre_weight(genre_name, weight):
        if genre_name.lower() in genre_cols_lower:
            idx = genre_cols_lower.index(genre_name.lower())
            genre_vector[idx] = max(genre_vector[idx], weight)

    joy = mood_input.get("joy", 0.0)
    sadness = mood_input.get("sadness", 0.0)
    anger = mood_input.get("anger", 0.0)
    fear = mood_input.get("fear", 0.0)

    add_genre_weight("comedy", joy * 0.4)
    add_genre_weight("animation", joy * 0.3)
    add_genre_weight("family", joy * 0.3)

    add_genre_weight("drama", sadness * 0.4)
    add_genre_weight("romance", sadness * 0.2)

    add_genre_weight("action", anger * 0.4)
    add_genre_weight("crime", anger * 0.3)

    add_genre_weight("horror", fear * 0.5)
    add_genre_weight("thriller", fear * 0.4)

    if np.sum(genre_vector) > 0:
        genre_vector = genre_vector / np.linalg.norm(genre_vector)

    user_vector = np.concatenate([
        0.6 * emotion_vector,
        0.4 * genre_vector
    ])

    if np.sum(np.abs(user_vector)) == 0:
        similarities = np.zeros(len(df))
    else:
        similarities = cosine_similarity(
            user_vector.reshape(1, -1),
            final_features
        )[0]

    if min_year is not None or max_year is not None or min_rating is not None:
        for i in range(len(df)):
            row = df.iloc[i]

            if min_rating is not None:
                try:
                    rating = float(row['vote_average'])
                    if rating < float(min_rating):
                        similarities[i] = -1
                        continue
                except Exception:
                    pass

            if min_year is not None or max_year is not None:
                try:
                    year_str = str(row['release_date'])[:4]
                    if year_str.isdigit():
                        year = int(year_str)
                        if min_year is not None and year < int(min_year):
                            similarities[i] = -1
                            continue
                        if max_year is not None and year > int(max_year):
                            similarities[i] = -1
                            continue
                except Exception:
                    pass

    # -------------------------------------------------------------
    # EMOTION THRESHOLD GATE (genre-leakage fix — report §5)
    # -------------------------------------------------------------
    if min_emotion_similarity and min_emotion_similarity > 0:
        if np.linalg.norm(emotion_vector) > 0:
            pure_emotion_sims = cosine_similarity(
                (0.6 * emotion_vector).reshape(1, -1),
                final_features[:, :emotion_length]
            )[0]
            for i in range(len(df)):
                if similarities[i] != -1 and pure_emotion_sims[i] < min_emotion_similarity:
                    similarities[i] = -1

    if excluded_genres:
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            g = str(df.iloc[i]["genres"]).lower()
            if any(exc.lower() in g for exc in excluded_genres):
                similarities[i] = -1

    if excluded_languages and "original_language" in df.columns:
        excluded_lang_set = {lang.lower() for lang in excluded_languages}
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            lang = str(df.iloc[i].get("original_language", "") or "").lower()
            if lang in excluded_lang_set:
                similarities[i] = -1

    if target_languages and "original_language" in df.columns:
        target_lang_set = {lang.lower() for lang in target_languages}
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            lang = str(df.iloc[i].get("original_language", "") or "").lower()
            if lang not in target_lang_set:
                similarities[i] = -1

    if target_genres:
        for i in range(len(df)):
            if similarities[i] == -1:
                continue
            g = str(df.iloc[i]["genres"]).lower()
            match_count = sum(1 for req in target_genres if req.lower() in g)

            if match_count == 0:
                similarities[i] = -1
            else:
                similarities[i] += (match_count * 0.2)

    recommended_indices = similarities.argsort()[::-1]

    results = []
    seen_titles = set()

    for idx in recommended_indices:
        if similarities[idx] == -1:
            continue

        title = df.iloc[idx]["title"]
        if title in seen_titles:
            continue

        seen_titles.add(title)

        explanation = explain_recommendation(
            emotion_vector,
            final_features[idx],
            emotion_cols
        )

        results.append({
            "title": title,
            "genres": df.iloc[idx]["genres"],
            "explanation": explanation,
            "_df_idx": idx,
            "_score": float(similarities[idx]),
        })

        if len(results) >= top_n:
            break

    return pd.DataFrame(results)
