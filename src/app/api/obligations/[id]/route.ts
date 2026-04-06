import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const obligation = await prisma.obligation.findFirst({
      where: { id, userId: session.user.id },
      include: {
        payments: {
          orderBy: { paidAt: "desc" },
        },
      },
    });

    if (!obligation) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ obligation });
  } catch (error) {
    console.error("Error fetching obligation:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, amount, frequency, customDays, nextDueDate, category, isActive } =
      body;

    const existing = await prisma.obligation.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (amount !== undefined) {
      if (Number(amount) <= 0) {
        return NextResponse.json(
          { message: "Amount must be greater than 0" },
          { status: 400 }
        );
      }
      updateData.amount = Number(amount);
    }
    if (frequency !== undefined) updateData.frequency = frequency;
    if (customDays !== undefined) updateData.customDays = customDays;
    if (nextDueDate !== undefined) updateData.nextDueDate = new Date(nextDueDate);
    if (category !== undefined) updateData.obligationCategory = category;
    if (isActive !== undefined) updateData.isActive = isActive;

    const obligation = await prisma.obligation.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ obligation });
  } catch (error) {
    console.error("Error updating obligation:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.obligation.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    await prisma.obligation.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting obligation:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}