import { db } from "@/lib/db";
import { currentUser, likedSongIds, json } from "@/lib/auth";
import { escHtml } from "@/lib/password";

// GET /api/content — everything the public site needs in one call:
// albums, songs (with real like counts + "liked by me"), news, site copy, current user.
export async function GET() {
  const me = await currentUser();
  const liked = new Set(await likedSongIds(me?.id ?? null));

  const [albums, songs, news, settings] = await Promise.all([
    db.album.findMany({ orderBy: { id: "asc" } }),
    db.song.findMany({ orderBy: { id: "asc" }, include: { _count: { select: { likesFrom: true } } } }),
    db.newsPost.findMany({ orderBy: { id: "asc" } }),
    db.setting.findMany(),
  ]);

  const site: Record<string, string> = {};
  for (const s of settings) site[s.key] = s.value;

  return json({
    albums: albums.map((a) => ({
      id: a.id,
      name: escHtml(a.name),
      genre: escHtml(a.genre),
      date: a.date,
      score: a.score,
      desc: escHtml(a.desc),
      cover: a.cover,
    })),
    songs: songs.map((s) => ({
      id: s.id,
      album: s.albumId ?? 0,
      title: escHtml(s.title),
      date: s.date,
      dur: s.dur,
      lyrics: s.lyrics,
      genre: escHtml(s.genre),
      desc: escHtml(s.desc),
      likes: s.likes + s._count.likesFrom,
      cover: s.cover,
      src: s.src,
      fileName: s.fileName,
      likedByMe: liked.has(s.id),
    })),
    news: news.map((n) => ({ id: n.id, type: n.type, title: escHtml(n.title), body: escHtml(n.body) })),
    site,
    me,
    liked: [...liked],
  });
}
