import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getAdminSession, logAudit } from "@/lib/auth";

export async function POST() {
  const session = await getAdminSession();
  if (session) {
    await logAudit({
      actorId: session.userId,
      actorEmail: session.email,
      action: "ADMIN_LOGOUT",
      entityType: "User",
      entityId: session.userId,
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
