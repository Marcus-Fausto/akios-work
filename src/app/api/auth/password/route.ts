import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

// POST /api/auth/password — change password {current, next}. Requires login.
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Not logged in." }, 401);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const current = String(b.current || "");
  const next = String(b.next || "");

  const row = await db.user.findUnique({ where: { id: user.id } });
  if (!row || !verifyPassword(current, row.password)) return json({ error: "Your current password is incorrect." }, 400);
  if (next.length < 8) return json({ error: "New password must be at least 8 characters." }, 400);

  await db.user.update({ where: { id: user.id }, data: { password: hashPassword(next) } });
  return json({ ok: true });
}
