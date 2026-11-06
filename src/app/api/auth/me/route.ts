import { currentUser, json, likedSongIds } from "@/lib/auth";

// GET /api/auth/me — current user + liked song ids.
export async function GET() {
  const user = await currentUser();
  return json({ user, liked: await likedSongIds(user?.id ?? null) });
}
