import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CreditCard, TrendingUp, AlertTriangle, Clock, Shield, Wallet } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-950 via-slate-900 to-slate-950">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl premium-gradient flex items-center justify-center">
                <Wallet className="h-5 w-5 text-white" />
              </div>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 blur-md opacity-50" />
            </div>
            <span className="text-xl font-bold tracking-tight">LifeOS</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</Link>
            <Link href="/auth/signin" className="text-sm text-slate-400 hover:text-white transition-colors">Sign In</Link>
            <Link href="/auth/signup">
              <Button className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0">
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="pt-40 pb-32">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm text-slate-300">Your personal finance command center</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-slate-400">
                  Stop guessing.<br />
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-cyan-300 to-emerald-400">
                  Start controlling.
                </span>
              </h1>
              
              <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                Track every subscription, bill, and recurring payment in one place. 
                See your monthly burn. Spot risk windows before they hit. 
                Never lose track of a hidden fee again.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/signup">
                  <Button size="lg" className="w-full sm:w-auto h-12 px-8 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0 text-base font-medium">
                    Start Free
                  </Button>
                </Link>
                <Link href="/auth/signin">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 border-white/20 text-base">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-20 relative">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
              <div className="glass-card rounded-2xl p-1 animate-pulse-glow">
                <div className="bg-slate-900/80 rounded-xl p-8 aspect-video flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl font-bold text-white mb-2">R12,450</div>
                    <div className="text-slate-400">Monthly burn rate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">Everything under control</h2>
            <p className="text-slate-400 text-center mb-16 max-w-xl mx-auto">
              Powerful features designed to give you complete visibility of your recurring expenses
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border border-cyan-500/20 flex items-center justify-center mb-4">
                  <CreditCard className="h-6 w-6 text-cyan-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Payment Tracking</h3>
                <p className="text-slate-400 text-sm">
                  Log payments as they happen. Auto-calculate next due dates. 
                  Build your payment history over time.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Monthly Burn</h3>
                <p className="text-slate-400 text-sm">
                  Normalize all frequencies to monthly. See exactly what you're spending 
                  every month in Rands.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/20 flex items-center justify-center mb-4">
                  <AlertTriangle className="h-6 w-6 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Risk Windows</h3>
                <p className="text-slate-400 text-sm">
                  Detect when multiple payments cluster together. 
                  Get warned before cash flow surprises.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-rose-500/5 border border-rose-500/20 flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-rose-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Silent Subscriptions</h3>
                <p className="text-slate-400 text-sm">
                  Spot subscriptions you haven't used in months. 
                  Find the ones you can cancel.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-violet-500/5 border border-violet-500/20 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Debt & Loans</h3>
                <p className="text-slate-400 text-sm">
                  Track personal loans, car payments, and other debt. 
                  See your path to being debt-free.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 border border-blue-500/20 flex items-center justify-center mb-4">
                  <Wallet className="h-6 w-6 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Timeline View</h3>
                <p className="text-slate-400 text-sm">
                  Visual horizontal calendar of all upcoming payments. 
                  Plan ahead with confidence.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="glass-card rounded-2xl p-12 md:p-16 text-center">
              <h2 className="text-3xl font-bold mb-4">Take control today</h2>
              <p className="text-slate-400 mb-8 max-w-xl mx-auto">
                Join thousands who have stopped guessing and started knowing exactly 
                where their money goes every month.
              </p>
              <Link href="/auth/signup">
                <Button size="lg" className="h-12 px-8 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 border-0 text-base font-medium">
                  Create Free Account
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg premium-gradient flex items-center justify-center">
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">LifeOS</span>
            </div>
            <p className="text-sm text-slate-500">
              © 2024 LifeOS. Built in South Africa.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}