import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { comments, questions } from "@/db/schema";

export type AdminNotificationCounts = {
  questions: number;
  comments: number;
};

/** Jumlah pertanyaan & komentar yang masuk tapi belum pernah dibuka admin. */
export async function getUnreadCounts(): Promise<AdminNotificationCounts> {
  const [[q], [c]] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(questions)
      .where(eq(questions.isRead, false)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(comments)
      .where(eq(comments.isRead, false)),
  ]);

  return { questions: q.count, comments: c.count };
}

export async function markAllRead(type: keyof AdminNotificationCounts) {
  if (type === "questions") {
    await db.update(questions).set({ isRead: true }).where(eq(questions.isRead, false));
  } else {
    await db.update(comments).set({ isRead: true }).where(eq(comments.isRead, false));
  }
}
