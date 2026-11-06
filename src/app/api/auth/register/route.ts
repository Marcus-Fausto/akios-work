import { db } from "@/lib/db";
import { createSession, json } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

const EMAIL = /^\S+@\S+\.\S+$/;

// POST /api/auth/register — create a listener account {email, username, password}
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const email = String(b.email || "").trim().toLowerCase();
  const username = String(b.username || "").trim();
  const password = String(b.password || "");

  if (!EMAIL.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (username.length < 2 || username.length > 30) return json({ error: "Pick a display name between 2 and 30 characters." }, 400);
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, 400);

  const exists = await db.user.findUnique({ where: { email } });
  if (exists) return json({ error: "An account with this email already exists. Try logging in." }, 409);

  const user = await db.user.create({
    data: { email, username, password: hashPassword(password), role: "LISTENER" },
  });
  await createSession(user.id);
  return json({ user: { id: user.id, email: user.email, username: user.username, role: user.role } });
}
