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
    const activeOnly = searchParams.get("active") === "true";

    const obligations = await prisma.obligation.findMany({
      where: {
        userId: session.user.id,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { nextDueDate: "asc" },
      include: {
        payments: {
          orderBy: { paidAt: "desc" },
          take: 1,
        },
      },
    });

    return NextResponse.json({ obligations });
  } catch (error) {
    console.error("Error fetching obligations:", error);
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
    const { name, amount, frequency, customDays, nextDueDate, category } = body;

    if (!name || !amount || !nextDueDate) {
      return NextResponse.json(
        { message: "Name, amount, and due date are required" },
        { status: 400 }
      );
    }

    if (Number(amount) <= 0) {
      return NextResponse.json(
        { message: "Amount must be greater than 0" },
        { status: 400 }
      );
    }

    const obligation = await prisma.obligation.create({
      data: {
        userId: session.user.id,
        name,
        amount: Number(amount),
        frequency: frequency || "MONTHLY",
        customDays: customDays || null,
        nextDueDate: new Date(nextDueDate),
        obligationCategory: category || "SUBSCRIPTION",
        isActive: true,
      },
    });

    return NextResponse.json({ obligation });
  } catch (error) {
    console.error("Error creating obligation:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}