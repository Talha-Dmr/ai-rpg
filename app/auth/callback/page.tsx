"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/api-client";
import { Loader2 } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/app";

  React.useEffect(() => {
    const handleCallback = async () => {
      try {
        // Exchange the auth code for a session
        const { error } = await supabase.auth.exchangeCodeForSession(
          window.location.href,
        );

        if (error) {
          console.error("Auth callback error:", error);
          router.push(`/login?error=${encodeURIComponent(error.message)}`);
          return;
        }

        // Redirect to the intended page
        router.push(redirectTo);
      } catch (err) {
        console.error("Unexpected auth error:", err);
        router.push("/login?error=Unexpected authentication error");
      }
    };

    handleCallback();
  }, [router, redirectTo]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-foreground-muted">Completing sign in...</p>
      </div>
    </div>
  );
}
