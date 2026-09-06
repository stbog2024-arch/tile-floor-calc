import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

const TITLE = "Sign in — TileCalc Saved Projects";
const DESCRIPTION =
  "Sign in or create a free TileCalc account to save tile estimates and revisit room details, tile sizes and costs any time.";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, follow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/saved-projects` },
        });
        if (err) throw err;
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          void navigate({ to: "/saved-projects" });
          return;
        }
        setNotice("Check your inbox to confirm your email, then sign in.");
        setMode("signin");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        void navigate({ to: "/saved-projects" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        setError("Google sign-in failed. Try again or use your email.");
        return;
      }
      if (result.redirected) return;
      void navigate({ to: "/saved-projects" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-[6px] bg-primary font-mono text-[11px] font-700 text-primary-foreground">
              ▦
            </span>
            <span className="font-display text-[15px] font-700 tracking-tight text-foreground">
              TileCalc
            </span>
          </Link>
          <Link
            to="/"
            className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase hover:text-foreground"
          >
            Back to calculator
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-14">
        <h1 className="font-display text-[26px] font-700 tracking-tight text-foreground">
          {mode === "signin" ? "Sign in to your projects" : "Create your free account"}
        </h1>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
          Save an estimate once and come back to its rooms, tile sizes and costs from any device.
        </p>

        <form onSubmit={submit} className="mt-7 space-y-3 rounded-[14px] bg-panel p-5 ring-1 ring-line">
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-[8px] bg-background px-3 py-2.5 font-mono text-[13px] text-foreground ring-1 ring-line outline-none focus:ring-2 focus:ring-primary/50"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-[8px] bg-background px-3 py-2.5 font-mono text-[13px] text-foreground ring-1 ring-line outline-none focus:ring-2 focus:ring-primary/50"
            />
          </label>

          {error ? <p className="font-mono text-[11px] text-destructive">{error}</p> : null}
          {notice ? <p className="font-mono text-[11px] text-primary">{notice}</p> : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-[9px] bg-primary px-4 py-3 font-display text-[15px] font-700 tracking-tight text-primary-foreground disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>

          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="w-full rounded-[9px] bg-background px-4 py-3 font-mono text-[11px] tracking-[0.14em] text-foreground/80 uppercase ring-1 ring-line hover:ring-primary/50 disabled:opacity-60"
          >
            Continue with Google
          </button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            className="w-full pt-1 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase hover:text-foreground"
          >
            {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </form>
      </main>
    </div>
  );
}
