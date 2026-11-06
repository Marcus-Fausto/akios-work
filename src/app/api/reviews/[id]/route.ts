import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

// DELETE /api/reviews/[id] — delete your own review.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return json({ error: "Not logged in." }, 401);

  const { id } = await params;
  const review = await db.review.findUnique({ where: { id: Number(id) } });
  if (!review) return json({ error: "Review not found." }, 404);
  if (review.userId !== user.id) return json({ error: "You can only delete your own review." }, 403);

  await db.review.delete({ where: { id: review.id } });
  return json({ ok: true });
}
