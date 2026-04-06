"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Wallet, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Plus,
  CreditCard,
  Home,
  Zap,
  Shield,
  MoreHorizontal,
  Calendar
} from "lucide-react";

interface DashboardStats {
  monthlyBurn: number;
  upcoming7Days: Obligation[];
  riskWindows: RiskWindow[];
  silentSubscriptions: Obligation[];
  futureCashPressure: CashPressureDay[];
}

interface Obligation {
  id: string;
  name: string;
  amount: string;
  frequency: string;
  nextDueDate: string;
  obligationCategory: string;
  daysUntilDue?: number;
}

interface RiskWindow {
  startDate: string;
  obligations: Obligation[];
  totalAmount: number;
  count: number;
}

interface CashPressureDay {
  date: string;
  dayOffset: number;
  obligations: Obligation[];
  totalAmount: number;
}

const categoryIcons: Record<string, any> = {
  SUBSCRIPTION: CreditCard,
  BILL: Zap,
  RENT: Home,
  INSURANCE: Shield,
  OTHER: MoreHorizontal,
};

const categoryColors: Record<string, string> = {
  SUBSCRIPTION: "from-violet-500/20 to-violet-500/5 border-violet-500/20 text-violet-400",
  BILL: "from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400",
  RENT: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400",
  INSURANCE: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
  OTHER: "from-slate-500/20 to-slate-500/5 border-slate-500/20 text-slate-400",
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    }
    
    if (session?.user) {
      fetchStats();
    }
  }, [session]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-white/5 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-white/5 rounded-2xl" />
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
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Your financial overview at a glance</p>
        </div>
        <Link href="/dashboard/obligations/new">
          <Button className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0">
            <Plus className="h-4 w-4 mr-2" />
            Add Obligation
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card rounded-2xl p-6 glow">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border border-cyan-500/20 flex items-center justify-center">
              <Wallet className="h-7 w-7 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Monthly Burn</p>
              <p className="text-3xl font-bold">
                R{stats?.monthlyBurn ? stats.monthlyBurn.toLocaleString("en-ZA", { maximumFractionDigits: 0 }) : "0"}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center">
              <Calendar className="h-7 w-7 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Due This Week</p>
              <p className="text-3xl font-bold">{stats?.upcoming7Days?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-500/20 to-rose-500/5 border border-rose-500/20 flex items-center justify-center">
              <Clock className="h-7 w-7 text-rose-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Silent Subscriptions</p>
              <p className="text-3xl font-bold">{stats?.silentSubscriptions?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {stats?.riskWindows && stats.riskWindows.length > 0 && (
        <div className="mb-8">
          <div className="glass-card rounded-2xl p-6 border-amber-500/20 bg-amber-500/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-6 w-6 text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-amber-400 mb-2">Risk Window Detected</h3>
                <p className="text-slate-300 mb-3">
                  {stats.riskWindows[0].count} payments totaling 
                  <span className="font-bold text-white"> R{stats.riskWindows[0].totalAmount.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}</span> 
                  {" "}are due within a 5-day window.
                </p>
                <div className="flex flex-wrap gap-2">
                  {stats.riskWindows[0].obligations.map((obl) => (
                    <span 
                      key={obl.id}
                      className="px-3 py-1 rounded-full bg-white/10 text-xs"
                    >
                      {obl.name}: R{Number(obl.amount).toLocaleString("en-ZA")}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Upcoming (7 Days)</h2>
            <Link href="/dashboard/timeline" className="text-sm text-cyan-400 hover:text-cyan-300">
              View Timeline
            </Link>
          </div>
          
          {stats?.upcoming7Days && stats.upcoming7Days.length > 0 ? (
            <div className="space-y-3">
              {stats.upcoming7Days.slice(0, 5).map((obl) => {
                const Icon = categoryIcons[obl.obligationCategory] || MoreHorizontal;
                const colorClass = categoryColors[obl.obligationCategory] || categoryColors.OTHER;
                
                return (
                  <div 
                    key={obl.id}
                    className={`flex items-center justify-between p-4 rounded-xl border ${colorClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5" />
                      <div>
                        <p className="font-medium">{obl.name}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(obl.nextDueDate).toLocaleDateString("en-ZA", { 
                            weekday: "short", 
                            month: "short", 
                            day: "numeric" 
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold">
                      R{Number(obl.amount).toLocaleString("en-ZA")}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No payments due this week</p>
              <Link href="/dashboard/obligations/new">
                <Button variant="ghost" size="sm" className="mt-2">
                  <Plus className="h-4 w-4 mr-1" />
                  Add your first obligation
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Silent Subscriptions</h2>
            <TrendingUp className="h-5 w-5 text-slate-400" />
          </div>
          
          {stats?.silentSubscriptions && stats.silentSubscriptions.length > 0 ? (
            <div className="space-y-3">
              {stats.silentSubscriptions.map((obl) => (
                <div 
                  key={obl.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-rose-500/20 bg-rose-500/5"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-rose-400" />
                    <div>
                      <p className="font-medium">{obl.name}</p>
                      <p className="text-xs text-slate-400">
                        Last paid: {obl.payments?.[0] 
                          ? new Date(obl.payments[0].paidAt).toLocaleDateString("en-ZA")
                          : "Never"}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-rose-400">
                    R{Number(obl.amount).toLocaleString("en-ZA")}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">All subscriptions active</p>
            </div>
          )}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">30-Day Cash Pressure</h2>
          <Link href="/dashboard/timeline" className="text-sm text-cyan-400 hover:text-cyan-300">
            Full View
          </Link>
        </div>
        
        {stats?.futureCashPressure && stats.futureCashPressure.length > 0 ? (
          <div className="flex items-end gap-2 h-32 overflow-x-auto timeline-scroll pb-2">
            {stats.futureCashPressure.map((day, idx) => {
              const heightPercent = Math.min(100, (day.totalAmount / Math.max(...stats.futureCashPressure.map(d => d.totalAmount))) * 100);
              
              return (
                <div 
                  key={idx}
                  className="flex-1 min-w-[40px] flex flex-col items-center gap-1"
                >
                  <div 
                    className="w-full bg-gradient-to-t from-cyan-500 to-emerald-500 rounded-t-sm"
                    style={{ height: `${Math.max(4, heightPercent)}%` }}
                  />
                  <span className="text-xs text-slate-500">
                    {new Date(day.date).getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            No upcoming payments in the next 30 days
          </div>
        )}
      </div>
    </div>
  );
}