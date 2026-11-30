import { NextResponse } from "next/server";

import { getUnreadCounts, markAllRead } from "@/db/queries/notifications";
import { requireAdminSession } from "@/lib/require-admin-session";

export async function GET() {
  const authError = await requireAdminSession();
  if (authError) return authError;

  return NextResponse.json(await getUnreadCounts());
}

/** Body: { type: "questions" | "comments" } — tandai semua sebagai sudah dibuka. */
export async function POST(request: Request) {
  const authError = await requireAdminSession();
  if (authError) return authError;

  const body = await request.json().catch(() => null);
  const type = body?.type;
  if (type !== "questions" && type !== "comments") {
    return NextResponse.json(
      { error: 'type harus "questions" atau "comments"' },
      { status: 400 }
    );
  }

  await markAllRead(type);
  return NextResponse.json(await getUnreadCounts());
}
