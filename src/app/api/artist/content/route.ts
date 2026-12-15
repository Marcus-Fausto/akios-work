import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

const ARTIST_ONLY = { error: "Artist access only." };

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}
function int(v: unknown, fallback = 0): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : fallback;
}

// GET /api/artist/content — the editable content store (albums, songs, news, site).
export async function GET() {
  const me = await currentUser();
  if (!me || me.role !== "ARTIST") return json(ARTIST_ONLY, 403);

  const [albums, songs, news, settings] = await Promise.all([
    db.album.findMany({ orderBy: { id: "asc" } }),
    db.song.findMany({ orderBy: { id: "asc" }, include: { _count: { select: { likesFrom: true } } } }),
    db.newsPost.findMany({ orderBy: { id: "asc" } }),
    db.setting.findMany(),
  ]);
  const site: Record<string, string> = {};
  for (const s of settings) site[s.key] = s.value;

  return json({
    albums,
    songs: songs.map(({ _count, ...s }) => ({ ...s, likes: s.likes + _count.likesFrom, album: s.albumId ?? 0, albumId: undefined })),
    news,
    site,
  });
}

// PUT /api/artist/content — replace the whole content store in one transaction.
// Edited songs keep their likes; deleted songs lose their likes/reviews (cascade).
export async function PUT(req: Request) {
  const me = await currentUser();
  if (!me || me.role !== "ARTIST") return json(ARTIST_ONLY, 403);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!Array.isArray(b.albums) || !Array.isArray(b.songs) || !Array.isArray(b.news) || !b.site || typeof b.site !== "object") {
    return json({ error: "Body must be {albums, songs, news, site}." }, 400);
  }
  const albumsIn = b.albums as Record<string, unknown>[];
  const songsIn = b.songs as Record<string, unknown>[];
  const newsIn = b.news as Record<string, unknown>[];
  const siteIn = b.site as Record<string, unknown>;

  const albumIds = albumsIn.map((a) => int((a as Record<string, unknown>).id));
  const songIds = new Set(songsIn.map((s) => int((s as Record<string, unknown>).id)));

  await db.$transaction(async (tx) => {
    // Albums: upsert each, remove the rest (their songs become singles).
    for (const raw of albumsIn) {
      const a = raw as Record<string, unknown>;
      const id = int(a.id);
      const data = {
        name: str(a.name, "Untitled album").slice(0, 200),
        genre: str(a.genre, "Genre").slice(0, 100),
        date: str(a.date).slice(0, 10),
        score: Math.min(10, Math.max(0, int(a.score))),
        desc: str(a.desc).slice(0, 2000),
        cover: str(a.cover) || null,
      };
      await tx.album.upsert({ where: { id }, update: data, create: { id, ...data } });
    }
    for (const gone of albumIds.length ? await tx.album.findMany({ where: { id: { notIn: albumIds } } }) : await tx.album.findMany()) {
      await tx.album.delete({ where: { id: gone.id } });
    }

    // Songs: upsert each. Existing songs keep their like count; new songs use the posted value.
    const existing = new Map((await tx.song.findMany()).map((s) => [s.id, s]));
    for (const raw of songsIn) {
      const s = raw as Record<string, unknown>;
      const id = int(s.id);
      const albumId = int(s.album) > 0 && albumIds.includes(int(s.album)) ? int(s.album) : null;
      const data = {
        albumId,
        title: str(s.title, "Untitled").slice(0, 200),
        date: str(s.date).slice(0, 10),
        dur: Math.max(1, int(s.dur, 180)),
        lyrics: str(s.lyrics).slice(0, 20000),
        genre: str(s.genre).slice(0, 100),
        desc: str(s.desc).slice(0, 2000),
        cover: str(s.cover) || null,
        src: str(s.src) || null,
        fileName: str(s.fileName) || null,
      };
      if (existing.has(id)) {
        await tx.song.update({ where: { id }, data });
      } else {
        await tx.song.create({ data: { id, likes: Math.max(0, int(s.likes)), ...data } });
      }
    }
    for (const gone of songIds.size ? await tx.song.findMany({ where: { id: { notIn: [...songIds] } } }) : await tx.song.findMany()) {
      await tx.song.delete({ where: { id: gone.id } });
    }

    // News: full replace.
    await tx.newsPost.deleteMany();
    let next = newsIn.reduce((m: number, n) => Math.max(m, int(n.id)), 0) + 1;
    for (const raw of newsIn) {
      const n = raw as Record<string, unknown>;
      const id = int(n.id) || next++;
      await tx.newsPost.create({
        data: { id, type: str(n.type, "News") === "Announcement" ? "Announcement" : "News", title: str(n.title, "Untitled").slice(0, 200), body: str(n.body).slice(0, 5000) },
      });
    }

    // Site copy: upsert the known text blocks.
    for (const k of ["about", "bio", "contact", "connect"]) {
      if (typeof siteIn[k] === "string") {
        await tx.setting.upsert({ where: { key: k }, update: { value: siteIn[k] as string }, create: { key: k, value: siteIn[k] as string } });
      }
    }
  });

  return json({ ok: true });
}
