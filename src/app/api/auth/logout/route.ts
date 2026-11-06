import { destroySession, json } from "@/lib/auth";

// POST /api/auth/logout — drop the session cookie.
export async function POST() {
  await destroySession();
  return json({ ok: true });
}
