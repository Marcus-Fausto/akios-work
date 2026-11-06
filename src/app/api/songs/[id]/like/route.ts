import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

// POST /api/songs/[id]/like — toggle the current user's like on a song.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return json({ error: "Log in to like songs." }, 401);

  const { id } = await params;
  const songId = Number(id);
  const song = await db.song.findUnique({ where: { id: songId } });
  if (!song) return json({ error: "Song not found." }, 404);

  const key = { userId_songId: { userId: user.id, songId } };
  const existing = await db.like.findUnique({ where: key });
  const liked = !existing;
  if (existing) {
    await db.like.delete({ where: key });
  } else {
    await db.like.create({ data: { userId: user.id, songId } });
  }
  const count = await db.like.count({ where: { songId } });
  return json({ liked, likes: song.likes + count });
}
