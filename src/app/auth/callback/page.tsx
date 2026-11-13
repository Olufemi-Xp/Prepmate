"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function handleAuth() {
      try {
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const code = params.get("code");
          if (code) {
            const { error } = await supabase.auth.exchangeCodeForSession(code);
            if (error) {
              console.error("[AuthCallback] Code exchange error:", error);
              if (active) router.replace("/login");
              return;
            }
          }
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (session && active) {
          router.replace("/dashboard");
          return;
        }

        // Wait for onAuthStateChange in case session is hydrating
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (_event, newSession) => {
            if (newSession && active) {
              subscription.unsubscribe();
              router.replace("/dashboard");
            }
          }
        );

        setTimeout(() => {
          subscription.unsubscribe();
          if (active) router.replace("/dashboard");
        }, 1500);
      } catch (err) {
        console.error("[AuthCallback] Exception:", err);
        if (active) router.replace("/login");
      }
    }

    handleAuth();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
      <Loader2 className="h-8 w-8 animate-spin text-brand mb-4" />
      <p className="text-sm font-medium text-content-secondary">
        Completing secure sign in...
      </p>
    </div>
  );
}

