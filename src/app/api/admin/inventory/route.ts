import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, hasRole, logAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await prisma.inventoryItem.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!hasRole(session, ["OWNER", "MANAGER"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    sku?: string;
    name?: string;
    category?: string;
    unit?: string;
    quantity?: number;
    reorderLevel?: number;
    unitCostPkr?: number;
  };

  if (!body.sku?.trim() || !body.name?.trim() || !body.category?.trim()) {
    return NextResponse.json(
      { error: "SKU, name, and category are required." },
      { status: 400 }
    );
  }

  const item = await prisma.inventoryItem.create({
    data: {
      sku: body.sku.trim().toUpperCase(),
      name: body.name.trim(),
      category: body.category.trim(),
      unit: body.unit?.trim() || "pcs",
      quantity: Math.max(0, Math.round(Number(body.quantity ?? 0))),
      reorderLevel: Math.max(0, Math.round(Number(body.reorderLevel ?? 3))),
      unitCostPkr: Math.max(0, Math.round(Number(body.unitCostPkr ?? 0))),
    },
  });

  await logAudit({
    actorId: session!.userId,
    actorEmail: session!.email,
    action: "CREATE_INVENTORY_ITEM",
    entityType: "InventoryItem",
    entityId: item.sku,
  });

  return NextResponse.json({ ok: true, item }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    id?: string;
    delta?: number;
    quantity?: number;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Item ID required" }, { status: 400 });
  }

  const existing = await prisma.inventoryItem.findUnique({
    where: { id: body.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  const nextQty =
    body.quantity !== undefined
      ? Math.max(0, Math.round(body.quantity))
      : Math.max(0, existing.quantity + Math.round(body.delta ?? 0));

  const updated = await prisma.inventoryItem.update({
    where: { id: existing.id },
    data: { quantity: nextQty },
  });

  await logAudit({
    actorId: session.userId,
    actorEmail: session.email,
    action: "ADJUST_INVENTORY",
    entityType: "InventoryItem",
    entityId: existing.sku,
    details: { previousQty: existing.quantity, nextQty },
  });

  return NextResponse.json({ ok: true, item: updated });
}
