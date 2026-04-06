"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, CreditCard, Home, Zap, Shield, MoreHorizontal } from "lucide-react";
import { format, addDays, startOfDay, differenceInDays } from "date-fns";

interface Obligation {
  id: string;
  name: string;
  amount: string;
  frequency: string;
  nextDueDate: string;
  obligationCategory: string;
  isActive: boolean;
}

const categoryIcons: Record<string, any> = {
  SUBSCRIPTION: CreditCard,
  BILL: Zap,
  RENT: Home,
  INSURANCE: Shield,
  OTHER: MoreHorizontal,
};

const categoryColors: Record<string, string> = {
  SUBSCRIPTION: "from-violet-500 to-violet-600",
  BILL: "from-amber-500 to-amber-600",
  RENT: "from-cyan-500 to-cyan-600",
  INSURANCE: "from-emerald-500 to-emerald-600",
  OTHER: "from-slate-500 to-slate-600",
};

export default function TimelinePage() {
  const { data: session } = useSession();
  const [obligations, setObligations] = useState<Obligation[]>([]);
  const [loading, setLoading] = useState(true);
  const [daysOffset, setDaysOffset] = useState(0);

  useEffect(() => {
    async function fetchObligations() {
      try {
        const res = await fetch("/api/obligations?active=true");
        if (res.ok) {
          const data = await res.json();
          setObligations(data.obligations);
        }
      } catch (error) {
        console.error("Failed to fetch obligations:", error);
      } finally {
        setLoading(false);
      }
    }
    
    if (session?.user) {
      fetchObligations();
    }
  }, [session]);

  const today = startOfDay(new Date());
  const visibleDays = Array.from({ length: 30 }, (_, i) => addDays(today, i + daysOffset * 30));

  const getObligationsForDay = (day: Date) => {
    return obligations.filter((obl) => {
      const dueDate = startOfDay(new Date(obl.nextDueDate));
      return dueDate.getTime() === day.getTime();
    });
  };

  const getTotalForDay = (day: Date) => {
    return getObligationsForDay(day).reduce((sum, obl) => sum + Number(obl.amount), 0);
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-white/5 rounded" />
          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-32 h-48 bg-white/5 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Timeline</h1>
          <p className="text-slate-400">30-day payment overview</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="border-white/20"
            onClick={() => setDaysOffset((d) => Math.max(0, d - 1))}
            disabled={daysOffset === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-400">
            {daysOffset === 0 ? "This month" : `+${daysOffset} month`}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="border-white/20"
            onClick={() => setDaysOffset((d) => d + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 overflow-x-auto timeline-scroll">
        {obligations.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No obligations yet</h2>
            <p className="text-slate-400 mb-6">
              Add your first recurring payment to see your timeline
            </p>
            <Link href="/dashboard/obligations/new">
              <Button className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0">
                <Plus className="h-4 w-4 mr-2" />
                Add Obligation
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex gap-2 min-w-max pb-4">
            {visibleDays.map((day) => {
              const dayObls = getObligationsForDay(day);
              const dayTotal = getTotalForDay(day);
              const isToday = differenceInDays(day, today) === 0;
              const isPast = differenceInDays(day, today) < 0;
              
              return (
                <div
                  key={day.toISOString()}
                  className={`w-28 shrink-0 ${
                    isToday 
                      ? "bg-cyan-500/20 border-cyan-500/40" 
                      : isPast 
                      ? "opacity-50"
                      : "bg-white/5"
                  } rounded-xl border border-white/10 p-3`}
                >
                  <div className="text-xs text-slate-400 mb-2">
                    {format(day, "EEE")}
                  </div>
                  <div className="text-lg font-bold mb-1">
                    {format(day, "d MMM")}
                  </div>
                  
                  {dayObls.length > 0 ? (
                    <div className="space-y-1">
                      {dayObls.slice(0, 2).map((obl) => {
                        const Icon = categoryIcons[obl.obligationCategory] || MoreHorizontal;
                        const colorClass = categoryColors[obl.obligationCategory] || categoryColors.OTHER;
                        
                        return (
                          <div 
                            key={obl.id}
                            className={`p-2 rounded-lg bg-gradient-to-r ${colorClass} text-white text-xs`}
                          >
                            <div className="flex items-center gap-1 mb-1">
                              <Icon className="h-3 w-3" />
                              <span className="truncate">{obl.name}</span>
                            </div>
                            <span className="font-semibold">
                              R{Number(obl.amount).toLocaleString("en-ZA")}
                            </span>
                          </div>
                        );
                      })}
                      {dayObls.length > 2 && (
                        <div className="text-xs text-slate-500 text-center">
                          +{dayObls.length - 2} more
                        </div>
                      )}
                      <div className="pt-1 mt-1 border-t border-white/20 text-xs font-semibold">
                        Total: R{dayTotal.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-600">—</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import { Calendar } from "lucide-react";