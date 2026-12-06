import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

// GET /api/artist/reviews: every review with its reply thread, newest first. Artist only.
export async function GET() {
  const me = await currentUser();
  if (!me || me.role !== "ARTIST") return json({ error: "Artist access only." }, 403);

  const rows = await db.review.findMany({
    where: { user: { role: { not: "ARTIST" } } },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { username: true } },
      song: { select: { id: true, title: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { username: true, role: true } } },
      },
    },
  });
  return json({
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
      username: r.user.username,
      songId: r.song.id,
      songTitle: r.song.title,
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