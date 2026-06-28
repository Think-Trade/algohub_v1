"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";

import { getSupabaseBrowser, hasSupabaseBrowserConfig } from "@/lib/supabase-browser";

type AuthMode = "login" | "register";

type AuthFormProps = {
  mode: AuthMode;
  redirectTo?: string;
};

export function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const isLogin = mode === "login";

  const title = isLogin ? "Welcome back" : "Create your account";
  const subtitle = isLogin
    ? "Use your email and password to sign in and manage your workspace."
    : "Set up a new account to get started with a cleaner, more professional storefront.";
  const submitLabel = isLogin ? "Sign in" : "Create account";
  const footerLabel = isLogin ? "Need an account?" : "Already have an account?";
  const footerHref = isLogin
    ? `/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`
    : `/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`;
  const footerLink = isLogin ? "Register" : "Login";

  async function onSubmit(formData: FormData) {
    setMessage(null);
    setError(null);

    if (!hasSupabaseBrowserConfig()) {
      setError("Supabase auth is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString().trim();
    const fullName = formData.get("fullName")?.toString().trim();

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    const supabase = getSupabaseBrowser();

    startTransition(async () => {
      try {
        if (isLogin) {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            throw signInError;
          }

          if (redirectTo) {
            router.push(redirectTo);
            return;
          }

          router.push("/");
          return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName || undefined,
            },
          },
        });

        if (signUpError) {
          throw signUpError;
        }

        if (redirectTo) {
            setMessage(`Account created! Check your email to confirm, then sign in to continue.`);
          } else {
            setMessage("Account created. Check your email if confirmation is enabled, then sign in.");
          }
      } catch (authError) {
        setError(authError instanceof Error ? authError.message : "Authentication failed.");
      }
    });
  }

  return (
    <div className="mx-auto max-w-lg">
      <section className="border-2 border-black bg-[#f7f0e6] p-6 shadow-[10px_10px_0_#000] sm:p-8">
        <div className="mb-6 border-b-2 border-black pb-5">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#23a094]">
            {isLogin ? "Member login" : "Member registration"}
          </p>
          <h1 className="mt-2 text-4xl font-black leading-none sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-xl font-semibold leading-7 text-black/80">{subtitle}</p>
        </div>

        <form
          action={(formData) => {
            void onSubmit(formData);
          }}
          className="space-y-5"
        >
          {!isLogin ? (
            <label className="block">
              <span className="mb-2 flex items-center gap-2 font-black">
                <UserRound className="size-5" aria-hidden="true" />
                Full name
              </span>
              <input
                name="fullName"
                type="text"
                placeholder="Your name"
                className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
              />
            </label>
          ) : null}

          <label className="block">
            <span className="mb-2 flex items-center gap-2 font-black">
              <Mail className="size-5" aria-hidden="true" />
              Email address
            </span>
            <input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
            />
          </label>

          <label className="block">
            <span className="mb-2 flex items-center gap-2 font-black">
              <LockKeyhole className="size-5" aria-hidden="true" />
              Password
            </span>
            <input
              name="password"
              type="password"
              minLength={6}
              required
              placeholder="••••••••"
              className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
            />
          </label>

          {error ? (
            <div className="border-2 border-black bg-[#ff90e8] p-4 font-bold shadow-[6px_6px_0_#000]">
              {error}
            </div>
          ) : null}

          {message ? (
            <div className="border-2 border-black bg-[#23a094] p-4 font-bold text-white shadow-[6px_6px_0_#000]">
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 border-2 border-black bg-[#ffc900] px-5 py-4 text-lg font-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Working..." : submitLabel}
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 border-t-2 border-black pt-5 text-sm font-semibold text-black/80">
          {footerLabel} <Link href={footerHref} className="font-black underline">{footerLink}</Link>.
        </div>
      </section>

    </div>
  );
}