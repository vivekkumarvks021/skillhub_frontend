import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "../hooks/useLogin";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();

  function handleSubmit(event) {
    event.preventDefault();
    if (login.isPending) return;

    login.mutate({ email: email.trim(), password });
  }

  return (
    <main className="grid min-h-dvh bg-slate-50 text-slate-950 lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-indigo-950 p-12 text-white lg:flex">
        <span className="text-2xl font-bold tracking-tight">SkillHub</span>
        <p className="max-w-md text-5xl font-semibold leading-tight tracking-tight">
          Your SkillHub workspace.
        </p>
      </aside>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <p className="mb-6 text-2xl font-bold text-indigo-950 lg:hidden">
            SkillHub
          </p>

          <Card className="rounded-2xl border-slate-200 bg-white py-0 text-slate-950 shadow-sm">
            <CardContent className="p-6 sm:p-8">
              <h1 className="text-3xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Sign in to your SkillHub account.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className="h-11"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      className="h-11 pr-16"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute inset-y-1 right-1 rounded-md px-3 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {login.isError && (
                  <p
                    role="alert"
                    className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    {login.error?.response?.data?.message ||
                      "Unable to sign in. Please try again."}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="h-11 w-full bg-indigo-700 text-white hover:bg-indigo-800"
                >
                  {login.isPending ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
