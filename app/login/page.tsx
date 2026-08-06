"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ApiError, login } from "@/lib/api";
import { DollarLogo } from "@/components/DollarLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not reach the API",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-1.5">
            <DollarLogo size={26} />
            <span className="brand-wordmark text-xl text-primary">Holder</span>
          </div>
          <h1 className="text-lg font-medium tracking-tight text-white">
            Admin console
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Funds in trust. Handle with care.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-outline bg-card p-6"
        >
          <label className="eyebrow mb-1 block" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-xl border border-outline bg-bg px-3 py-2.5 text-sm text-white outline-none focus:border-primary"
          />
          <label className="eyebrow mb-1 block" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-5 w-full rounded-xl border border-outline bg-bg px-3 py-2.5 text-sm text-white outline-none focus:border-primary"
          />
          {error && (
            <p className="mb-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-primary px-3 py-3 text-sm font-medium text-card transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
