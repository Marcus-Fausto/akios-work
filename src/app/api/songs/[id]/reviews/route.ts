import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

const sum = (rows: { rating: number }[]) => rows.reduce((a, r) => a + r.rating, 0);

// GET /api/songs/[id]/reviews — all reviews for a song (+ listener average). Public.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const songId = Number(id);
  const me = await currentUser();
  const rows = await db.review.findMany({
    where: { songId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { username: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { username: true, role: true } } },
      },
    },
  });
  return json({
    count: rows.length,
    avg: rows.length ? Math.round((sum(rows) / rows.length) * 10) / 10 : 0,
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
      username: r.user.username,
      mine: !!me && me.id === r.userId,
      replies: r.replies.map((p) => ({
        id: p.id,
        text: p.text,
        createdAt: p.createdAt,
        username: p.user.username,
        byArtist: p.user.role === "ARTIST",
      })),
    })),
  });
}

// POST /api/songs/[id]/reviews — post or update your own review {rating, text}. Requires login.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return json({ error: "Log in to rate and review this song." }, 401);

  const { id } = await params;
  const songId = Number(id);
  const song = await db.song.findUnique({ where: { id: songId } });
  if (!song) return json({ error: "Song not found." }, 404);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const rating = Math.min(10, Math.max(1, Math.round(Number(b.rating) || 0)));
  const text = String(b.text == null ? "" : b.text).slice(0, 2000).trim();
  if (!rating) return json({ error: "Pick a rating from 1 to 10." }, 400);

  const review = await db.review.upsert({
    where: { userId_songId: { userId: user.id, songId } },
    update: { rating, text },
    create: { userId: user.id, songId, rating, text },
  });

  const rows = await db.review.findMany({ where: { songId }, select: { rating: true } });
  return json({
    review: { id: review.id, rating: review.rating, text: review.text },
    count: rows.length,
    avg: rows.length ? Math.round((sum(rows) / rows.length) * 10) / 10 : 0,
  });
}
