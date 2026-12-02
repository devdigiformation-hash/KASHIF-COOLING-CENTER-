"use client";

import { useRouter } from "next/navigation";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during sign-in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-card-strong w-full rounded-3xl p-7 sm:p-9 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#009DFF]/20 border border-[#64D9FF]/40 text-[#64D9FF]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Operations Admin Sign-In
          </h1>
          <p className="text-xs text-[#C6D2E2]">
            {BRAND.name} — Role-based authenticated access
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="adminEmail"
              className="block text-xs font-semibold text-[#C6D2E2] mb-1.5"
            >
              Staff Email
            </label>
            <input
              id="adminEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@kashifcooling.demo"
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/85 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              required
            />
          </div>
          <div>
            <label
              htmlFor="adminPassword"
              className="block text-xs font-semibold text-[#C6D2E2] mb-1.5"
            >
              Password
            </label>
            <input
              id="adminPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#64D9FF]/25 bg-[#07142B]/85 px-4 py-3 text-sm text-white focus:border-[#64D9FF] focus:outline-none min-h-[46px]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#009DFF] to-[#64D9FF] px-5 text-sm font-bold text-[#07142B] hover:brightness-110 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Sign In to Admin
          </button>
        </form>

        <div className="rounded-2xl border border-[#64D9FF]/20 bg-[#07142B]/70 p-4 text-xs text-[#C6D2E2] space-y-2">
          <p className="font-semibold text-[#64D9FF]">
            Showcase Evaluation Accounts (Change in .env for Production)
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("owner@kashifcooling.demo");
                setPassword("KashifOwner!2026");
              }}
              className="rounded-lg border border-[#64D9FF]/30 bg-[#102D63]/60 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#102D63]"
            >
              Fill Owner Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("tech@kashifcooling.demo");
                setPassword("KashifTech!2026");
              }}
              className="rounded-lg border border-[#64D9FF]/30 bg-[#102D63]/60 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#102D63]"
            >
              Fill Technician Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
