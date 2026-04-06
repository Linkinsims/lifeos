import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const obligationId = searchParams.get("obligationId");

    const payments = await prisma.payment.findMany({
      where: {
        userId: session.user.id,
        ...(obligationId ? { obligationId } : {}),
      },
      orderBy: { paidAt: "desc" },
      include: {
        obligation: true,
      },
    });

    return NextResponse.json({ payments });
  } catch (error) {
    console.error("Error fetching payments:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { obligationId, amount, note } = body;

    if (!obligationId || !amount) {
      return NextResponse.json(
        { message: "Obligation ID and amount are required" },
        { status: 400 }
      );
    }

    const obligation = await prisma.obligation.findFirst({
      where: { id: obligationId, userId: session.user.id },
    });

    if (!obligation) {
      return NextResponse.json({ message: "Obligation not found" }, { status: 404 });
    }

    const payment = await prisma.payment.create({
      data: {
        obligationId,
        userId: session.user.id,
        amount: Number(amount),
        note: note || null,
      },
    });

    const nextDue = calculateNextDueDate(
      new Date(),
      obligation.frequency,
      obligation.customDays
    );

    await prisma.obligation.update({
      where: { id: obligationId },
      data: { nextDueDate: nextDue },
    });

    return NextResponse.json({ payment });
  } catch (error) {
    console.error("Error creating payment:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

function calculateNextDueDate(
  fromDate: Date,
  frequency: string,
  customDays?: number | null
): Date {
  const date = new Date(fromDate);

  switch (frequency) {
    case "WEEKLY":
      date.setDate(date.getDate() + 7);
      break;
    case "BIWEEKLY":
      date.setDate(date.getDate() + 14);
      break;
    case "MONTHLY":
      date.setMonth(date.getMonth() + 1);
      break;
    case "QUARTERLY":
      date.setMonth(date.getMonth() + 3);
      break;
    case "YEARLY":
      date.setFullYear(date.getFullYear() + 1);
      break;
    case "CUSTOM":
      date.setDate(date.getDate() + (customDays || 30));
      break;
    default:
      date.setMonth(date.getMonth() + 1);
  }

  return date;
}