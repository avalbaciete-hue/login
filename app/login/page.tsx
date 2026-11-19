"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { setTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isChecking) return null;

  const handleLogin = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = (await apiClient("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      })) as LoginResponse;

      setTokens(data.accessToken, data.refreshToken);
      router.push(CONFIG.ROUTES.DASHBOARD);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--bg-canvas)] px-[var(--space-6)] py-[var(--space-12)]">
      <Card className="w-full max-w-md border-[var(--card-border)] bg-[var(--card-bg)] shadow-none">
        <CardHeader className="space-y-[var(--space-2)]">
          <p className="font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            PulseFit — Member Access
          </p>
          <CardTitle className="font-[family-name:var(--font-family-serif)] text-3xl font-normal tracking-[-0.02em] text-[var(--text-primary)]">
            Member Sign In
          </CardTitle>
          <CardDescription className="text-sm text-[var(--text-muted)]">
            Enter your club credentials to verify your active pass and open your
            dashboard.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="space-y-[var(--space-4)]">
            {error && (
              <div
                role="alert"
                className="rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] p-[var(--space-3)] text-sm text-[var(--color-status-err-fg)]"
              >
                {error}
              </div>
            )}

            <div className="space-y-[var(--space-2)]">
              <Label htmlFor="username" className="text-[var(--text-primary)]">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="min-h-[var(--tap-target-min)] border-[var(--border-control)] bg-[var(--bg-canvas)]"
                required
              />
            </div>

            <div className="space-y-[var(--space-2)]">
              <Label htmlFor="password" className="text-[var(--text-primary)]">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[var(--tap-target-min)] border-[var(--border-control)] bg-[var(--bg-canvas)]"
                required
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-[var(--space-4)] pt-[var(--space-2)]">
            <Button
              type="submit"
              disabled={loading}
              className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)]"
            >
              {loading ? "Verifying Credentials..." : "Sign In to Portal"}
            </Button>

            <p className="text-center text-sm text-[var(--text-muted)]">
              No active club record yet?{" "}
              <Link
                href={CONFIG.ROUTES.REGISTER}
                className="font-medium text-[var(--text-primary)] underline decoration-[var(--color-primary)] underline-offset-4"
              >
                Register Member
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}