import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    paymentStatus?: string;
    notes?: string;
  };

  const allowedStatuses = ["DRAFT", "SENT", "PARTIAL", "PAID", "VOID"];
  if (body.paymentStatus && !allowedStatuses.includes(body.paymentStatus)) {
    return NextResponse.json(
      { error: "Invalid payment status" },
      { status: 400 }
    );
  }

  const updated = await prisma.invoice.update({
    where: { id },
    data: {
      ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
    },
  });

  await logAudit({
    actorId: session!.userId,
    actorEmail: session!.email,
    action: "UPDATE_INVOICE",
    entityType: "Invoice",
    entityId: updated.invoiceNumber,
    details: { paymentStatus: updated.paymentStatus },
  });

  return NextResponse.json({ ok: true, invoice: updated });
}
