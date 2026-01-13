import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  CreditCard,
  PiggyBank,
  TrendingUp,
  Sparkles,
  Bell,
  Shield,
  ChevronRight,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-xl flex items-center justify-center">
              <span className="text-xl font-bold text-white">F</span>
            </div>
            <span className="text-xl font-bold text-white">FinnAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-slate-300 hover:text-white">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm mb-8">
          <Sparkles className="h-4 w-4" />
          Powered by Ambient AI
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 max-w-4xl mx-auto leading-tight">
          Your Money,{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Optimized Automatically
          </span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
          FinnAI works in the background to maximize your credit card rewards, track spending,
          and find the best savings rates — no chat required.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/auth/signup">
            <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-lg px-8">
              Start Free <ChevronRight className="h-5 w-5 ml-1" />
            </Button>
          </Link>
          <p className="text-sm text-slate-500">No credit card required</p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">
            Smart Finance on Autopilot
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Unlike chatbots that wait for you, FinnAI proactively analyzes and optimizes your finances
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 transition-all">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4">
              <CreditCard className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Credit Card Optimization
            </h3>
            <p className="text-slate-400">
              Know exactly which card to use for every purchase to maximize points and cashback.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/30 transition-all">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Smart Budgeting
            </h3>
            <p className="text-slate-400">
              Automatic spending categorization and budget tracking with proactive alerts.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-purple-500/30 transition-all">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4">
              <PiggyBank className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              High-Yield Savings
            </h3>
            <p className="text-slate-400">
              Find the best HYSA rates and get suggestions on when to move your money.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-yellow-500/30 transition-all">
            <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-yellow-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Ambient AI Insights
            </h3>
            <p className="text-slate-400">
              Get personalized recommendations without asking. FinnAI learns and adapts to you.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-orange-500/30 transition-all">
            <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-4">
              <Bell className="h-6 w-6 text-orange-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Proactive Alerts
            </h3>
            <p className="text-slate-400">
              Get notified about budget limits, unusual spending, and savings opportunities.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/30 transition-all">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Bank-Level Security
            </h3>
            <p className="text-slate-400">
              Your data is encrypted and we use read-only access through Plaid. Never share passwords.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">
            Get Started in Minutes
          </h2>
          <p className="text-slate-400">
            Three simple steps to smarter finances
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
              1
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Connect Your Accounts</h3>
            <p className="text-slate-400 text-sm">
              Securely link your bank accounts and credit cards through Plaid
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
              2
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Set Your Goals</h3>
            <p className="text-slate-400 text-sm">
              Tell us what matters — saving, maximizing rewards, or tracking spending
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
              3
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Let FinnAI Work</h3>
            <p className="text-slate-400 text-sm">
              Get proactive insights and recommendations automatically
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-emerald-900/50 to-cyan-900/50 rounded-3xl p-8 sm:p-12 text-center border border-emerald-500/20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-emerald-400 text-sm mb-6">
            <Zap className="h-4 w-4" />
            Built for students and early graduates
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Start Optimizing Your Finances Today
          </h2>
          <p className="text-slate-300 mb-8 max-w-xl mx-auto">
            Join thousands of young professionals who are maximizing rewards and growing their savings with FinnAI.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 text-lg px-8">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-white">F</span>
            </div>
            <span className="font-semibold text-white">FinnAI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} FinnAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
