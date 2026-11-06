/* Seed the AKIOSTIC backend with the site's sample content + demo accounts.
   Run: bun scripts/seed.ts  (safe to re-run; content is reset, users are kept). */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const db = new PrismaClient();

const LYRICS =
  "[VERSE 1]\nLyrics for this song go here.\nOne line per row.\n\n[CHORUS]\nThe chorus goes here.\n\n[VERSE 2]\nMore lyrics go here.";

const SITE = {
  about:
    "Akiostic is a personal music website created for the anonymous artist AKIO. It provides a space for listeners to discover AKIO's songs and albums, listen to music, explore lyrics, learn about the artist, and stay updated on new releases and announcements.",
  bio: "AKIO, debuted at 2026, an anonymous artist creating music freely and without limits. Each song is a reflection of ideas, emotions, and moments turned into sound, with no fixed genre or label.",
  contact:
    "For inquiries, collaborations, or other messages, you can reach AKIO at: akiomusic@gmail.com",
  connect: "YouTube: AKIO\nFacebook: AKIO\nSpotify: AKIO\nTikTok: akio_music\nX: AKIO_music\nInstagram: akio_music",
};

const NEWS = [
  { id: 1, type: "Announcement", title: "New album drops soon", body: "Write your announcement here." },
  { id: 2, type: "News", title: "Studio update", body: "Write a news post here." },
  { id: 3, type: "News", title: "Behind the song", body: "Write another news post here." },
];

async function main() {
  // Demo accounts (kept on re-runs, passwords reset to the documented defaults).
  const users = [
    { email: "artist@akiostic.com", username: "AKIO", password: "akio2026", role: "ARTIST" },
    { email: "listener@demo.com", username: "demo_listener", password: "listen123", role: "LISTENER" },
  ];
  for (const u of users) {
    await db.user.upsert({
      where: { email: u.email },
      update: { username: u.username, password: hashPassword(u.password), role: u.role },
      create: { ...u, password: hashPassword(u.password) },
    });
  }
  console.log("users ready");

  // Content (reset on every run so the sample data stays intact).
  await db.like.deleteMany();
  await db.review.deleteMany();
  await db.song.deleteMany();
  await db.album.deleteMany();
  await db.newsPost.deleteMany();

  const albums: { id: number; name: string; genre: string; date: string; score: number; desc: string }[] = [];
  for (let n = 1; n <= 6; n++) {
    albums.push({ id: n, name: "Album " + n, genre: "Genre", date: `2026-0${n}-15`, score: [9, 8, 7, 8, 6, 9][n - 1], desc: "Album description goes here." });
  }
  await db.album.createMany({ data: albums.map((a) => ({ ...a, cover: null })) });

  const songs: { id: number; albumId: number; title: string; date: string; dur: number; likes: number; lyrics: string }[] = [];
  for (const a of albums) {
    for (let k = 1; k <= 3; k++) {
      const id = songs.length + 1;
      songs.push({ id, albumId: a.id, title: "Song Name " + id, date: a.date, dur: 150 + ((id * 23) % 110), likes: Math.round((900000 / id) * (k + 1)), lyrics: LYRICS });
    }
  }
  await db.song.createMany({ data: songs.map((s) => ({ ...s, genre: "", desc: "" })) });
  await db.newsPost.createMany({ data: NEWS });
  for (const [key, value] of Object.entries(SITE)) {
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log(`content ready: ${albums.length} albums, ${songs.length} songs, ${NEWS.length} news posts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
