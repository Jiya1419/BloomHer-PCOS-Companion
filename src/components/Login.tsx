import React, { useState } from "react";
import { signInWithEmail, signUpWithEmail, signInWithGooglePopup, AuthUser } from "../firebase";
import { Heart, Sparkles, Mail, Lock, LogIn, UserPlus, AlertCircle, Eye, EyeOff, User } from "lucide-react";

interface LoginProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isSignUp && !name.trim()) {
      setError("Please enter your name.");
      setLoading(false);
      return;
    }

    if (!email || !password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        const user = await signUpWithEmail(email, password, name.trim());
        onLoginSuccess(user);
      } else {
        const user = await signInWithEmail(email, password);
        onLoginSuccess(user);
      }
    } catch (err: any) {
      setError(err.message || "An authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithGooglePopup();
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl border-0 md:border-8 border-bloom-charcoal/90 overflow-hidden flex flex-col min-h-screen md:min-h-[800px] justify-between p-6 md:p-8 relative">
      {/* Background Ambience */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-bloom-pink-light/60 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-bloom-purple-light/80 blur-3xl" />

      {/* Top Header */}
      <div className="text-center pt-8 z-10">
        <div className="w-16 h-16 bg-bloom-pink-light rounded-3xl flex items-center justify-center border border-bloom-pink mx-auto mb-4 shadow-sm">
          <Heart className="w-8 h-8 text-bloom-pink-dark fill-bloom-pink/30 animate-pulse" />
        </div>
        <h1 className="font-serif text-3xl font-extrabold text-bloom-charcoal leading-tight">BloomHer</h1>
        <p className="text-xs text-bloom-charcoal/50 font-bold uppercase tracking-wider mt-1 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-bloom-pink-dark" />
          <span>Holistic PCOS Companion</span>
        </p>
      </div>

      {/* Content Form Card */}
      <div className="my-auto py-6 z-10">
        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-semibold flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5 animate-fadeIn">
              <label className="block text-xs font-bold text-bloom-charcoal/60 uppercase tracking-wider">Your Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-bloom-charcoal/30" />
                <input
                  id="login-name"
                  type="text"
                  placeholder="e.g. Jiya Agarwal"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-4 py-3 bg-bloom-lavender-light/30 border border-bloom-purple/20 focus:border-bloom-pink-dark rounded-2xl focus:outline-none text-sm transition-all font-semibold text-bloom-charcoal placeholder:text-bloom-charcoal/30"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-bloom-charcoal/60 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-bloom-charcoal/30" />
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-bloom-lavender-light/30 border border-bloom-purple/20 focus:border-bloom-pink-dark rounded-2xl focus:outline-none text-sm transition-all font-semibold text-bloom-charcoal placeholder:text-bloom-charcoal/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-bloom-charcoal/60 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-bloom-charcoal/30" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full pl-11 pr-11 py-3 bg-bloom-lavender-light/30 border border-bloom-purple/20 focus:border-bloom-pink-dark rounded-2xl focus:outline-none text-sm transition-all font-semibold text-bloom-charcoal placeholder:text-bloom-charcoal/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-bloom-charcoal/35 hover:text-bloom-charcoal/60 transition-all"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <div className="space-y-1.5 animate-fadeIn">
              <label className="block text-xs font-bold text-bloom-charcoal/60 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-bloom-charcoal/30" />
                <input
                  id="login-confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="w-full pl-11 pr-4 py-3 bg-bloom-lavender-light/30 border border-bloom-purple/20 focus:border-bloom-pink-dark rounded-2xl focus:outline-none text-sm transition-all font-semibold text-bloom-charcoal placeholder:text-bloom-charcoal/30"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-bloom-pink-dark text-white font-extrabold rounded-2xl hover:opacity-95 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer text-sm disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isSignUp ? (
              <>
                <UserPlus className="w-4.5 h-4.5" /> Create Account
              </>
            ) : (
              <>
                <LogIn className="w-4.5 h-4.5" /> Log In
              </>
            )}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-bloom-purple-light/50" />
          </div>
          <span className="relative bg-white px-4 text-[10px] font-bold text-bloom-charcoal/40 uppercase tracking-widest">Or Continue With</span>
        </div>

        {/* Google sign in button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3 bg-white border border-bloom-purple/30 text-bloom-charcoal font-bold rounded-2xl hover:bg-bloom-lavender-light/15 transition-all flex items-center justify-center gap-2.5 cursor-pointer text-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="text-center pb-6 z-10">
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError(null);
          }}
          className="text-xs font-semibold text-bloom-pink-dark hover:underline transition-all cursor-pointer"
        >
          {isSignUp ? "Already have an account? Log In" : "New to BloomHer? Create an Account"}
        </button>
      </div>
    </div>
  );
}
