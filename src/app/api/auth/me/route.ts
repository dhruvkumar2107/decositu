import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { SESSION_COOKIE, SESSION_HINT_COOKIE } from "@/lib/session-cookie";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    // Drop expired or revoked sessions so the browser stops asking.
    const store = await cookies();
    store.delete(SESSION_COOKIE);
    store.delete(SESSION_HINT_COOKIE);
  }
  return NextResponse.json({ user }, { headers: { "Cache-Control": "private, no-store" } });
}
