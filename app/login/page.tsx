"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/api-client";
import { Mail, Loader2, Sparkles, User } from "lucide-react";

// Check if we're in development mode
const isDev = process.env.NODE_ENV === "development";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/app";

  const [isLoading, setIsLoading] = React.useState<string | null>(null); // 'google' | 'email' | 'dev'
  const [showEmailForm, setShowEmailForm] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  // Check if user is already logged in
  React.useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.push(redirectTo);
      }
    };
    checkSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        router.push(redirectTo);
      }
    });

    return () => subscription.unsubscribe();
  }, [router, redirectTo]);

  const handleGoogleLogin = async () => {
    setIsLoading("google");
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?redirectTo=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (error) throw error;
    } catch (err) {
      console.error("Google login error:", err);
      setError("Failed to sign in with Google. Please try again.");
      setIsLoading(null);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading("email");
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?redirectTo=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (error) throw error;

      setMessage("Check your email for the login link!");
    } catch (err: unknown) {
      console.error("Email login error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(`Failed to send login email: ${errorMessage}`);
    } finally {
      setIsLoading(null);
    }
  };

  // Dev mode login - bypass auth for testing
  const handleDevLogin = async () => {
    setIsLoading("dev");
    setError(null);

    try {
      // Try anonymous auth first
      const { error } = await supabase.auth.signInAnonymously();

      if (error) {
        // If anonymous auth fails, just redirect anyway (for testing)
        console.log(
          "Anonymous auth not available, redirecting anyway:",
          error.message,
        );
      }

      // Set a dev session flag
      localStorage.setItem("dev_session", "true");

      // Redirect to app
      router.push(redirectTo);
    } catch (err) {
      console.error("Dev login error:", err);
      // Still redirect in dev mode
      localStorage.setItem("dev_session", "true");
      router.push(redirectTo);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      {/* Background Image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1920&h=1080&fit=crop&q=80"
          alt="Fantasy landscape"
          fill
          className="object-cover"
          priority
          unoptimized
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      </div>

      {/* Logo - Top Left */}
      <Link
        href="/"
        className="absolute top-6 left-6 z-10 flex items-center gap-2 text-white font-bold text-lg"
      >
        <Sparkles className="h-6 w-6" />
        <span>Fables</span>
      </Link>

      {/* Login Card */}
      <div className="w-full max-w-md mx-4">
        <div className="bg-surface/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 ring-1 ring-white/10">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back!
            </h1>
            <p className="mt-2 text-foreground-muted">
              Sign in to start your adventure.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Success Message */}
          {message && (
            <div className="mb-6 p-3 rounded-lg bg-primary/10 text-primary text-sm">
              {message}
            </div>
          )}

          {/* Social Login Buttons */}
          <div className="space-y-3">
            {/* Google Button */}
            <Button
              variant="outline"
              size="lg"
              className="w-full bg-white hover:bg-gray-100 text-gray-900 border-gray-200"
              onClick={handleGoogleLogin}
              disabled={isLoading !== null}
              icon={
                isLoading === "google" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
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
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )
              }
            >
              Continue with Google
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-surface px-2 text-foreground-muted">
                  or
                </span>
              </div>
            </div>

            {/* Email Button/Form */}
            {!showEmailForm ? (
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => setShowEmailForm(true)}
                disabled={isLoading !== null}
                icon={<Mail className="h-4 w-4" />}
              >
                Continue with email
              </Button>
            ) : (
              <form onSubmit={handleEmailLogin} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isLoading !== null || !email}
                  icon={
                    isLoading === "email" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : undefined
                  }
                >
                  {isLoading === "email" ? "Sending..." : "Continue"}
                </Button>
              </form>
            )}

            {/* Dev Mode Login - Only show in development */}
            {isDev && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items">
                    <div className="w-full border-t border-border"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-surface px-2 text-foreground-muted">
                      dev mode
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="lg"
                  className="w-full border border-dashed border-foreground-muted/30"
                  onClick={handleDevLogin}
                  disabled={isLoading !== null}
                  icon={
                    isLoading === "dev" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <User className="h-4 w-4" />
                    )
                  }
                >
                  {isLoading === "dev" ? "Logging in..." : "Skip Login (Dev)"}
                </Button>
              </>
            )}
          </div>

          {/* Beta Notice */}
          <p className="mt-6 text-center text-xs text-foreground-muted">
            Friends & Fables is in Open Beta. You may experience bugs and
            unexpected behaviors.
          </p>
        </div>
      </div>
    </div>
  );
}
