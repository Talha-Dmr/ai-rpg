"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AppSidebar } from "./app-sidebar";
import { supabase } from "@/lib/api-client";
import { Loader2 } from "lucide-react";

// Check if we're in development mode
const isDev = process.env.NODE_ENV === "development";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const checkAuth = async () => {
      // Check for dev session in development mode
      if (isDev && localStorage.getItem("dev_session") === "true") {
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }

      // Check Supabase session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }

      // Listen for auth changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session) {
          setIsAuthenticated(true);
          setIsLoading(false);
        } else if (event === "SIGNED_OUT") {
          setIsAuthenticated(false);
          router.push("/login");
        }
      });

      // If no session and not in dev mode, redirect to login
      if (!session && !isDev) {
        router.push("/login");
      } else if (!session && isDev) {
        // In dev mode, allow access if dev_session flag is set
        const devSession = localStorage.getItem("dev_session");
        if (devSession !== "true") {
          router.push("/login");
        } else {
          setIsAuthenticated(true);
        }
      }

      setIsLoading(false);
      return () => subscription.unsubscribe();
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
