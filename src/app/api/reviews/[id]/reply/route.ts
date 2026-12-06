import { db } from "@/lib/db";
import { currentUser, json } from "@/lib/auth";

async function load(params: Promise<{ id: string }>) {
  const me = await currentUser();
  if (!me) return { err: json({ error: "Log in first." }, 401) };
  const { id } = await params;
  const review = await db.review.findUnique({ where: { id: Number(id) } });
  if (!review) return { err: json({ error: "Review not found." }, 404) };
  return { me, review };
}

// POST /api/reviews/[id]/reply {text}: add a message to a review's thread.
// Allowed: the artist, or the listener who wrote that review.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { me, review, err } = await load(params);
  if (err) return err;
  if (me!.role !== "ARTIST" && review!.userId !== me!.id) {
    return json({ error: "Only the artist and the reviewer can reply here." }, 403);
  }

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const text = String(b.text == null ? "" : b.text).slice(0, 1000).trim();
  if (!text) return json({ error: "Write a reply first." }, 400);

  const reply = await db.reviewReply.create({
    data: { reviewId: review!.id, userId: me!.id, text },
  });
  return json({ reply: { id: reply.id, text: reply.text, createdAt: reply.createdAt } });
}

// DELETE /api/reviews/[id]/reply?replyId=N: remove one message (its author, or the artist).
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { me, review, err } = await load(params);
  if (err) return err;

  const replyId = Number(new URL(req.url).searchParams.get("replyId"));
  const reply = await db.reviewReply.findUnique({ where: { id: replyId } });
  if (!reply || reply.reviewId !== review!.id) return json({ error: "Reply not found." }, 404);
  if (me!.role !== "ARTIST" && reply.userId !== me!.id) {
    return json({ error: "You can only delete your own replies." }, 403);
  }

  await db.reviewReply.delete({ where: { id: reply.id } });
  return json({ ok: true });
}