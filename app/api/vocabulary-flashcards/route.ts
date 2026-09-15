import { env } from "cloudflare:workers";
import { currentUser } from "../auth/_lib";
import {
  cleanVocabularyTerm,
  mergeVocabularyCard,
  normalizeVocabularyCard,
} from "../../../lib/vocabulary-card";

type SaveCard = {
  id?: unknown;
  term?: unknown;
  phonics?: unknown;
  meaning?: unknown;
  sentence?: unknown;
  source?: unknown;
  partOfSpeech?: unknown;
};

type ReviewPayload = {
  id?: unknown;
  rating?: unknown;
};

function text(value: unknown, max: number) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

function nextReview(box: number) {
  const days = [0, 1, 3, 7, 14, 30];
  const date = new Date();

  if (box <= 0) {
    date.setMinutes(date.getMinutes() + 10);
  } else {
    date.setDate(date.getDate() + days[Math.min(box, 5)]);
  }

  return date.toISOString();
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return Response.json(
        { ok: false, signedIn: false, cards: [] },
        { status: 401 }
      );
    }

    const result = await env.DB.prepare(`
      SELECT
        f.id,
        f.term,
        f.phonics,
        f.meaning,
        f.sentence,
        f.source,
        f.part_of_speech AS partOfSpeech,
        f.created_at,
        f.updated_at,

        COALESCE(r.box, 0) AS box,
        COALESCE(r.review_count, 0) AS review_count,
        COALESCE(r.correct_count, 0) AS correct_count,
        r.last_reviewed_at,
        r.next_review_at

      FROM vocabulary_flashcards f

      LEFT JOIN vocabulary_flashcard_reviews r
        ON r.card_id = f.id
       AND r.user_id = f.user_id

      WHERE f.user_id = ?

      ORDER BY
        CASE
          WHEN r.next_review_at IS NULL
            OR datetime(r.next_review_at) <= datetime('now')
          THEN 0
          ELSE 1
        END,
        COALESCE(r.next_review_at, f.updated_at) ASC,
        f.updated_at DESC

      LIMIT 1000
    `)
      .bind(user.id)
      .all();

    return Response.json(
      {
        ok: true,
        signedIn: true,
        nickname: user.username,
        cards: result.results ?? []
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );
  } catch (error) {
    console.error("Vocabulary load failed:", error);

    return Response.json(
      {
        ok: false,
        error: "Vocabulary flashcards are temporarily unavailable."
      },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return Response.json(
        { ok: false, signedIn: false },
        { status: 401 }
      );
    }

    const payload = (await request.json()) as SaveCard;

    const incoming = normalizeVocabularyCard({
      term: cleanVocabularyTerm(payload.term),
      phonics: text(payload.phonics, 120),
      meaning: text(payload.meaning, 1000),
      sentence: text(payload.sentence, 1500),
      source: text(payload.source, 300),
      partOfSpeech: text(payload.partOfSpeech, 80),
    });

    if (!incoming.term || !incoming.meaning) {
      return Response.json(
        {
          ok: false,
          error: "Word and meaning are required."
        },
        { status: 400 }
      );
    }

    const existing = await env.DB.prepare(`
      SELECT id, term, phonics, meaning, sentence, source, part_of_speech
      FROM vocabulary_flashcards
      WHERE user_id = ?
        AND term = ? COLLATE NOCASE
      LIMIT 1
    `)
      .bind(user.id, incoming.term)
      .first<{
        id: string;
        term: string;
        phonics: string;
        meaning: string;
        sentence: string;
        source: string;
        part_of_speech: string;
      }>();

    const id =
      existing?.id ||
      text(payload.id, 100) ||
      crypto.randomUUID();

    const card = mergeVocabularyCard(
      existing
        ? {
            term: existing.term,
            phonics: existing.phonics,
            meaning: existing.meaning,
            sentence: existing.sentence,
            source: existing.source,
            partOfSpeech: existing.part_of_speech,
          }
        : {},
      incoming,
    );

    if (existing) {
      await env.DB.prepare(`
        UPDATE vocabulary_flashcards
        SET
          phonics = ?,
          meaning = ?,
          sentence = ?,
          source = ?,
          part_of_speech = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND user_id = ?
      `)
        .bind(
          card.phonics,
          card.meaning,
          card.sentence,
          card.source,
          card.partOfSpeech,
          id,
          user.id
        )
        .run();
    } else {
      await env.DB.prepare(`
        INSERT INTO vocabulary_flashcards (
          id,
          user_id,
          term,
          phonics,
          meaning,
          sentence,
          source,
          part_of_speech
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
        .bind(
          id,
          user.id,
          card.term,
          card.phonics,
          card.meaning,
          card.sentence,
          card.source,
          card.partOfSpeech
        )
        .run();
    }

    return Response.json({
      ok: true,
      signedIn: true,
      nickname: user.username,
      id,
      card: { id, ...card }
    });
  } catch (error) {
    console.error("Vocabulary save failed:", error);

    return Response.json(
      {
        ok: false,
        error: "This vocabulary card could not be saved."
      },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return Response.json(
        { ok: false, signedIn: false },
        { status: 401 }
      );
    }

    const payload = (await request.json()) as ReviewPayload;

    const id = text(payload.id, 100);
    const rating = text(payload.rating, 20);

    if (!id || !["know", "again"].includes(rating)) {
      return Response.json(
        { ok: false, error: "Invalid review." },
        { status: 400 }
      );
    }

    const card = await env.DB.prepare(`
      SELECT id
      FROM vocabulary_flashcards
      WHERE id = ?
        AND user_id = ?
    `)
      .bind(id, user.id)
      .first();

    if (!card) {
      return Response.json(
        { ok: false, error: "Flashcard not found." },
        { status: 404 }
      );
    }

    const review = await env.DB.prepare(`
      SELECT box
      FROM vocabulary_flashcard_reviews
      WHERE user_id = ?
        AND card_id = ?
    `)
      .bind(user.id, id)
      .first<{ box: number }>();

    const oldBox = Number(review?.box || 0);

    const newBox =
      rating === "know"
        ? Math.min(5, oldBox + 1)
        : 0;

    const next = nextReview(newBox);

    await env.DB.prepare(`
      INSERT INTO vocabulary_flashcard_reviews (
        user_id,
        card_id,
        box,
        review_count,
        correct_count,
        last_reviewed_at,
        next_review_at
      )

      VALUES (
        ?, ?, ?, 1, ?, CURRENT_TIMESTAMP, ?
      )

      ON CONFLICT(user_id, card_id)
      DO UPDATE SET
        box = excluded.box,
        review_count =
          vocabulary_flashcard_reviews.review_count + 1,
        correct_count =
          vocabulary_flashcard_reviews.correct_count +
          CASE WHEN ? = 'know' THEN 1 ELSE 0 END,
        last_reviewed_at = CURRENT_TIMESTAMP,
        next_review_at = excluded.next_review_at
    `)
      .bind(
        user.id,
        id,
        newBox,
        rating === "know" ? 1 : 0,
        next,
        rating
      )
      .run();

    return Response.json({
      ok: true,
      rating,
      box: newBox,
      nextReviewAt: next
    });
  } catch (error) {
    console.error("Vocabulary review failed:", error);

    return Response.json(
      {
        ok: false,
        error: "Review progress could not be saved."
      },
      { status: 503 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return Response.json(
        { ok: false, signedIn: false },
        { status: 401 }
      );
    }

    const id = text(
      new URL(request.url).searchParams.get("id"),
      100
    );

    if (!id) {
      return Response.json(
        { ok: false, error: "Flashcard ID is required." },
        { status: 400 }
      );
    }

    await env.DB.prepare(`
      DELETE FROM vocabulary_flashcards
      WHERE id = ?
        AND user_id = ?
    `)
      .bind(id, user.id)
      .run();

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      {
        ok: false,
        error: "This vocabulary card could not be removed."
      },
      { status: 503 }
    );
  }
}
