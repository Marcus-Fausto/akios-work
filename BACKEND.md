# AKIOSTIC — Backend

The site now runs on a real backend: **Next.js 16 (App Router) + TypeScript + Prisma (SQLite)**.
All content, accounts, likes and reviews live in the database instead of `localStorage`.

## Run it

```bash
bun install          # install dependencies
bun run db:push      # create/update the SQLite database (db/custom.db)
bun scripts/seed.ts  # seed sample content + demo accounts (safe to re-run)
bun run dev          # start on port 3000
```

## Run it in VS Code

1. Install **Node.js 20+** ([nodejs.org](https://nodejs.org)) and **Bun** ([bun.sh](https://bun.sh)) — on Windows: `powershell -c "irm bun.sh/install.ps1 | iex"`, on macOS/Linux: `curl -fsSL https://bun.sh/install | bash`.
2. Unzip the project, then in VS Code: **File → Open Folder…** → pick the project folder.
3. Open the built-in terminal (`` Ctrl+` ``), then:
   ```bash
   bun install      # (npm install works too)
   bun run dev      # → http://localhost:3000
   ```
   Or just press **F5** → "AKIOSTIC: dev server + open browser" starts the server and opens the site in your browser (a second launch config with `--inspect` lets you set breakpoints in the API routes).
4. First run only, if `db/custom.db` is missing: `bun run db:push` then `bun scripts/seed.ts` (creates the demo content + accounts; needs Bun — with npm use `npx tsx scripts/seed.ts` after `npm i -D tsx`).
5. VS Code will suggest the recommended extensions on open (Prisma, ESLint, Tailwind CSS IntelliSense, Prettier) — install them for schema highlighting and linting.
6. Log in with the demo accounts (artist: `artist@akiostic.com` / `akio2026` · listener: `listener@demo.com` / `listen123`).

## Demo accounts

| Role     | Email                | Password   |
| -------- | -------------------- | ---------- |
| Artist   | `artist@akiostic.com`| `akio2026` |
| Listener | `listener@demo.com`  | `listen123`|

Listeners can also self-register at `/login.html` (or `/login.html?mode=signup`).
Change any password in **Account & Settings** (artist) — it hits the API for real now.

## What's different from the static version

- **Content** — `js/data.js` fetches `GET /api/content` (albums, songs, news, site copy). The Artist Domain reads/writes the same data through `/api/artist/content`, so edits show up for listeners immediately.
- **Listeners** — register/login with email + password. Sessions are httpOnly cookies (`ak_session`); passwords hashed with scrypt.
- **Likes** — the ♡ in the player bar and the Likes column are stored per-account on the server. Logged-out visitors get sent to the login page (`?next=` brings them back). Favorites (`songs.html?view=favorites`) = your server-side likes.
- **Reviews** — song page → Reviews tab. One review per listener per song (rating 1–10 + text), editable/deletable. Shows reviewer display name, listener average, and a "you" badge.
- **Player memory** — queue/position/shuffle/repeat still persist in `localStorage`; likes/reviews no longer do (they're account data now).

## API

| Method | Route                     | Auth      | Purpose                                        |
| ------ | ------------------------- | --------- | ---------------------------------------------- |
| GET    | `/api/content`            | public    | All site content + current user + liked ids    |
| POST   | `/api/auth/register`      | public    | Create listener account `{email,username,password}` |
| POST   | `/api/auth/login`         | public    | Log in (listener or artist) → session cookie   |
| POST   | `/api/auth/logout`        | session   | Log out                                        |
| GET    | `/api/auth/me`            | public    | Current user + liked song ids                  |
| POST   | `/api/auth/password`      | session   | Change password `{current,next}`               |
| POST   | `/api/songs/[id]/like`    | listener  | Toggle like → `{liked, likes}`                 |
| GET    | `/api/songs/[id]/reviews` | public    | Reviews + listener average                     |
| POST   | `/api/songs/[id]/reviews` | listener  | Post/update your review `{rating, text}`       |
| DELETE | `/api/reviews/[id]`       | own only  | Delete your review                             |
| GET    | `/api/artist/content`     | artist    | Editable content store                         |
| PUT    | `/api/artist/content`     | artist    | Replace albums/songs/news/site in one transaction |

## Data model (prisma/schema.prisma)

`User` (LISTENER/ARTIST) · `Session` · `Album` · `Song` · `Like` (per user+song) ·
`Review` (per user+song, unique) · `NewsPost` · `Setting` (site copy).

- `Song.likes` is the base/display count the artist can set; real listener likes are added on top by the API.
- Deleting a song cascades its likes and reviews; deleting an album keeps its songs as singles (album 0).
- Covers are stored as small data URLs (resized client-side in the artist forms), same as before.

## Notes

- Audio playback still simulates tracks when a song has no `src`. Upload a file URL into `Song.src` (or via the artist Song form once file storage is added) for real playback.
- Artist-authored strings are HTML-escaped when served publicly; reviews/usernames are escaped at render time.
- To reset demo data: `bun scripts/seed.ts` again (content resets, accounts' passwords reset to the table above).
