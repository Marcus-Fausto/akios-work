import { db } from "@/lib/db";
import { createSession, json } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

// POST /api/auth/login — {email, password} → session cookie. Used by listeners AND the artist portal.
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const email = String(b.email || "").trim().toLowerCase();
  const password = String(b.password || "");

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.password)) {
    return json({ error: "Wrong email or password." }, 401);
  }
  await createSession(user.id);
  return json({ user: { id: user.id, email: user.email, username: user.username, role: user.role } });
}
