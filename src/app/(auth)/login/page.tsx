"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, AlertCircle, Sparkles } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid school or personal email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { user, signInWithEmail, signInWithGoogle, isLoading: authLoading } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  const onSubmit = async (data: LoginFormData) => {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const { error } = await signInWithEmail(data.email, data.password);
      if (error) {
        setFormError(error.message);
      } else {
        router.push("/dashboard");
      }
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setIsGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setFormError(error.message);
      }
    } catch {
      setFormError("Could not initiate Google sign in. Please try again.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div
            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-surface p-1 shadow-sm transition-transform duration-150 group-hover:scale-105"
            style={{ width: 48, height: 48, minWidth: 48, minHeight: 48 }}
          >
            <Image
              src="/logo.png"
              alt="PrepMate Logo"
              width={48}
              height={48}
              className="h-full w-full object-contain p-0.5"
              priority
            />
          </div>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-content-primary tracking-tight">
          Sign in to PrepMate
        </h1>
        <p className="text-xs sm:text-sm text-content-secondary max-w-xs mx-auto">
          Enter your email and password to open your workspace.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-6 sm:px-10 border border-border rounded-xl shadow-floating space-y-6">
          {formError && (
            <div className="rounded-md bg-status-danger-bg border border-status-danger-border p-3 flex items-start gap-2.5 text-xs text-status-danger-text">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Google OAuth Option */}
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleGoogleSignIn}
              isLoading={isGoogleLoading}
              className="w-full justify-center gap-2 font-medium"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </Button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-border w-full" />
            <span className="bg-surface px-3 text-xs uppercase tracking-wider text-content-muted">
              or with email
            </span>
            <div className="border-t border-border w-full" />
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-content-primary mb-1"
              >
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="teacher@school.edu"
                hasError={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-content-primary"
                >
                  Password
                </label>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                hasError={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              className="w-full justify-center shadow-sm"
            >
              Sign in
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </form>

          {/* Footer Navigation */}
          <div className="text-center pt-2 border-t border-border">
            <p className="text-xs text-content-secondary">
              Don&apos;t have an account yet?{" "}
              <Link
                href="/signup"
                className="font-semibold text-brand hover:underline"
              >
                Sign up free
              </Link>
            </p>
          </div>
        </div>

        {/* Brand Reassurance */}
        <div className="mt-6 text-center text-xs text-content-muted flex items-center justify-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          <span>Free for teachers.</span>
        </div>
      </div>
    </div>
  );
}

