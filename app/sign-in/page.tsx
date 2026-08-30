"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/context/user-context";

export default function SignInPage() {
  const router = useRouter();
  const { signIn } = useUser();
  const [email, setEmail] = useState("madhur.rastogi@dpsbokaro.edu.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const ok = signIn(email, password);
    if (!ok) {
      setError("Please enter your email and password.");
      setLoading(false);
      return;
    }

    router.push("/home");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 shadow-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal text-coral">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-semibold text-charcoal">Sign in to VedaAI</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Teacher portal for exams, grading, and AI insights
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-charcoal">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-white pl-10 pr-3 text-sm outline-none ring-coral/30 focus:ring-2"
                placeholder="you@school.edu.in"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-charcoal">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-white pl-10 pr-3 text-sm outline-none ring-coral/30 focus:ring-2"
                placeholder="Enter password"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Enter any password to sign in.
        </p>

        <p className="mt-4 text-center text-sm">
          <Link href="/exams/upload" className="font-medium text-coral hover:underline">
            Continue to Exams upload
          </Link>
        </p>
      </div>
    </div>
  );
}
