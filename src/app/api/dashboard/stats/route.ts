import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { addDays, differenceInDays, startOfDay, isWithinInterval } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const obligations = await prisma.obligation.findMany({
      where: { userId: session.user.id, isActive: true },
      orderBy: { nextDueDate: "asc" },
      include: {
        payments: {
          orderBy: { paidAt: "desc" },
          take: 3,
        },
      },
    });

    const monthlyBurn = calculateMonthlyBurn(obligations);
    const upcoming7Days = getUpcomingPayments(obligations, 7);
    const riskWindows = detectRiskWindows(obligations);
    const silentSubscriptions = detectSilentSubscriptions(obligations);
    const futureCashPressure = calculateFutureCashPressure(obligations, 30);

    return NextResponse.json({
      monthlyBurn,
      upcoming7Days,
      riskWindows,
      silentSubscriptions,
      futureCashPressure,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}

function calculateMonthlyBurn(obligations: any[]): number {
  return obligations.reduce((total, obl) => {
    const amount = Number(obl.amount);
    switch (obl.frequency) {
      case "WEEKLY":
        return total + amount * 4.33;
      case "BIWEEKLY":
        return total + amount * 2.17;
      case "MONTHLY":
        return total + amount;
      case "QUARTERLY":
        return total + amount / 3;
      case "YEARLY":
        return total + amount / 12;
      case "CUSTOM":
        const days = obl.customDays || 30;
        return total + (amount * 30) / days;
      default:
        return total + amount;
    }
  }, 0);
}

function getUpcomingPayments(obligations: any[], days: number): any[] {
  const now = new Date();
  const cutoff = addDays(now, days);

  return obligations
    .filter((obl) => {
      const dueDate = new Date(obl.nextDueDate);
      return dueDate >= startOfDay(now) && dueDate <= cutoff;
    })
    .map((obl) => ({
      ...obl,
      daysUntilDue: differenceInDays(
        startOfDay(new Date(obl.nextDueDate)),
        startOfDay(now)
      ),
    }));
}

function detectRiskWindows(obligations: any[]): any[] {
  const now = new Date();
  const riskPeriods: any[] = [];

  const sortedByDate = [...obligations].sort(
    (a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()
  );

  let currentWindow: any[] = [];
  let windowStart: Date | null = null;

  for (const obl of sortedByDate) {
    const dueDate = new Date(obl.nextDueDate);
    const daysUntil = differenceInDays(startOfDay(dueDate), startOfDay(now));

    if (daysUntil < 0) continue;
    if (daysUntil > 30) continue;

    if (!windowStart) {
      windowStart = dueDate;
      currentWindow = [obl];
    } else {
      const daysDiff = differenceInDays(startOfDay(dueDate), startOfDay(windowStart));
      if (daysDiff <= 5) {
        currentWindow.push(obl);
      } else {
        if (currentWindow.length >= 3) {
          const totalAmount = currentWindow.reduce(
            (sum: number, o: any) => sum + Number(o.amount),
            0
          );
          riskPeriods.push({
            startDate: windowStart,
            endDate: currentWindow[currentWindow.length - 1].nextDueDate,
            obligations: currentWindow,
            totalAmount,
            count: currentWindow.length,
          });
        }
        windowStart = dueDate;
        currentWindow = [obl];
      }
    }
  }

  if (currentWindow.length >= 3) {
    const totalAmount = currentWindow.reduce(
      (sum: number, o: any) => sum + Number(o.amount),
      0
    );
    riskPeriods.push({
      startDate: windowStart,
      endDate: currentWindow[currentWindow.length - 1].nextDueDate,
      obligations: currentWindow,
      totalAmount,
      count: currentWindow.length,
    });
  }

  return riskPeriods;
}

function detectSilentSubscriptions(obligations: any[]): any[] {
  const now = new Date();
  const thirtyDaysAgo = addDays(now, -30);

  return obligations
    .filter((obl) => {
      if (obl.obligationCategory !== "SUBSCRIPTION") return false;
      if (obl.frequency !== "MONTHLY") return false;

      const hasRecentPayment = obl.payments.some((payment: any) => {
        const paidAt = new Date(payment.paidAt);
        return paidAt >= thirtyDaysAgo;
      });

      return !hasRecentPayment;
    })
    .map((obl) => ({
      ...obl,
      lastPaid: obl.payments[0]?.paidAt || null,
    }));
}

function calculateFutureCashPressure(obligations: any[], days: number): any[] {
  const cashPressure: any[] = [];
  const now = new Date();

  for (let dayOffset = 0; dayOffset <= days; dayOffset++) {
    const targetDate = addDays(startOfDay(now), dayOffset);
    const dueOnDay = obligations.filter((obl) => {
      const dueDate = startOfDay(new Date(obl.nextDueDate));
      return dueDate.getTime() === targetDate.getTime();
    });

    if (dueOnDay.length > 0) {
      const dailyTotal = dueOnDay.reduce(
        (sum: number, o: any) => sum + Number(o.amount),
        0
      );
      cashPressure.push({
        date: targetDate,
        dayOffset,
        obligations: dueOnDay,
        totalAmount: dailyTotal,
      });
    }
  }

  return cashPressure;
}