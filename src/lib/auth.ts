import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { db } from "@/lib/db";

export const COOKIE = "ak_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type SessionUser = { id: number; email: string; username: string; role: string };

/** Create a session row + set the httpOnly cookie. */
export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  await db.session.create({ data: { token, userId } });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** The logged-in user (listener or artist), or null. */
export async function currentUser(): Promise<SessionUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;
    const s = await db.session.findUnique({ where: { token }, include: { user: true } });
    if (!s) return null;
    return { id: s.user.id, email: s.user.email, username: s.user.username, role: s.user.role };
  } catch {
    return null;
  }
}

/** Remove the current session (and its cookie). */
export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { token } });
  }
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

/** Song ids the current user has liked. */
export async function likedSongIds(userId: number | null): Promise<number[]> {
  if (!userId) return [];
  const rows = await db.like.findMany({ where: { userId }, select: { songId: true } });
  return rows.map((r) => r.songId);
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
