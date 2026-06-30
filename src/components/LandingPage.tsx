import React, { useState } from 'react';
import { Shield, Sparkles, AlertTriangle, Play, CheckCircle } from 'lucide-react';
import { auth, googleProvider, signInWithPopup } from '../firebase';

interface LandingPageProps {
  onGuestLogin: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export default function LandingPage({ onGuestLogin, loading, setLoading }: LandingPageProps) {
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Auth error:", err);
      // If popup blocked or blocked in iframe, suggest Guest Mode
      setError(
        err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request'
          ? "The login popup was blocked or closed. Please try again, or use 'Enter Demo Guest Mode'."
          : err.message || "An error occurred during sign-in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090b11] text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-950/25 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header id="landing-header" className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-slate-800/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/10">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-lg bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">LifeGuard AI</span>
            <span className="text-[10px] block text-slate-500 font-mono tracking-wider uppercase">Last-Minute Lifesaver</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400 hidden sm:inline-block">Vibe2Ship Hackathon MVP</span>
          <span className="px-2 py-1 text-[10px] font-mono border border-blue-500/30 bg-blue-950/40 text-blue-400 rounded">Problem 1 Solver</span>
        </div>
      </header>

      {/* Hero Body */}
      <main className="max-w-4xl mx-auto px-6 py-12 flex-1 flex flex-col items-center justify-center text-center z-10 relative">
        {/* Sparkle Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-950/30 text-blue-300 text-xs mb-8 animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Not just a to-do app. This is your autonomous agent.</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6 leading-tight max-w-3xl">
          Meet the AI Companion that <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Rescues Your Calendar
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-base sm:text-lg text-slate-400 mb-10 max-w-2xl leading-relaxed">
          LifeGuard AI doesn’t just show you list items. It predicts scheduling risk, calculates your <strong>Life Stability Index</strong>, runs delays simulations, and engineers actionable hourly rescue strategies when you fall behind.
        </p>

        {/* Interactive login container */}
        <div className="w-full max-w-md p-8 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-[10px] uppercase font-mono tracking-wider font-semibold rounded-full shadow-lg">
            HACKATHON DEMO PORTAL
          </div>

          <h3 className="text-lg font-medium text-slate-200 mb-6">Initialize LifeGuard AI</h3>

          {error && (
            <div className="mb-4 p-3 rounded-lg border border-red-500/30 bg-red-950/20 text-red-400 text-xs text-left flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {/* Google Sign-In */}
            <button
              id="google-signin-btn"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium transition flex items-center justify-center gap-3 shadow-lg shadow-slate-100/5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Sign in with Google</span>
            </button>

            <div className="flex items-center my-2 text-slate-600 text-xs">
              <div className="flex-1 border-t border-slate-800"></div>
              <span className="px-3 uppercase font-mono tracking-wider">OR</span>
              <div className="flex-1 border-t border-slate-800"></div>
            </div>

            {/* Guest Login */}
            <button
              id="guest-signin-btn"
              onClick={onGuestLogin}
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-800 text-slate-300 hover:text-white font-medium transition flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <Play className="w-4 h-4 text-blue-400" />
              <span>Enter Demo Guest Mode</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500 mt-6 leading-relaxed">
            Guest mode runs with a local sandboxed profile and complete AI capability, perfect for quick offline evaluation and hackathon judging!
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20 text-left">
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 mb-3 font-bold font-mono">01</div>
            <h4 className="text-sm font-semibold text-slate-200 mb-1">Life Stability Index</h4>
            <p className="text-xs text-slate-400">A dynamic score calculated by AI assessing backlog weight, task urgency, and impending deadlines.</p>
          </div>
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 mb-3 font-bold font-mono">02</div>
            <h4 className="text-sm font-semibold text-slate-200 mb-1">Rescue Mode</h4>
            <p className="text-xs text-slate-400">Feeling overwhelmed? AI designs a customized hour-by-hour triage plan, pointing out what to cut and do first.</p>
          </div>
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-3 font-bold font-mono">03</div>
            <h4 className="text-sm font-semibold text-slate-200 mb-1">Impact Simulation</h4>
            <p className="text-xs text-slate-400">Test procrastinating a goal. AI computes the exact drop in your stability index and forecasts the direct fallout.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer id="landing-footer" className="max-w-7xl mx-auto w-full px-6 py-6 border-t border-slate-800/40 text-center text-slate-600 text-xs z-10 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p>© 2026 LifeGuard AI. Built for Vibe2Ship Hackathon.</p>
        <div className="flex gap-4">
          <span className="hover:text-slate-400">Google Cloud</span>
          <span>•</span>
          <span className="hover:text-slate-400">Gemini Pro</span>
          <span>•</span>
          <span className="hover:text-slate-400">Firebase Auth & Firestore</span>
        </div>
      </footer>
    </div>
  );
}
