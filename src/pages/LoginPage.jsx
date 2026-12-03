import { useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { BriefcaseBusiness, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useLogin";

function getLoginError(error) {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message || "Unable to sign in. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
}

export default function LoginPage() {
  const { state } = useLocation();
  const signupComplete = state?.signupComplete === true;

  const [formData, setFormData] = useState(() => ({
    email: signupComplete ? (state.email ?? "") : "",
    password: "",
  }));

  const { mutate: login, isPending, isError, error, reset } = useLogin();

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (isError) reset();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isPending) return;

    login({
      email: formData.email.trim(),
      password: formData.password,
    });
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold text-indigo-950">
            SkillHub
          </CardTitle>
          <CardDescription>Sign in to access your workspace</CardDescription>
        </CardHeader>

        <CardContent>
          {signupComplete && (
            <p
              role="status"
              className="mb-5 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
            >
              Account created. Sign in with your password to continue.
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            aria-busy={isPending}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="username"
                value={formData.email}
                onChange={handleChange}
                disabled={isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                disabled={isPending}
                required
              />
            </div>

            {isError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {getLoginError(error)}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            New to SkillHub?{" "}
            <Link
              to="/signup"
              className="font-medium text-indigo-700 underline underline-offset-4"
            >
              Create account
            </Link>
          </p>
          <Separator className="my-6" />

          <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-3">
                <BriefcaseBusiness className="size-5" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold">
                  Looking to hire developers?
                </h3>

                <p className="text-sm text-muted-foreground">
                  Register your company on SkillHub and connect with talented
                  developers.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              nativeButton={false}
              render={<Link to="/employer/register" />}
            >
              Register as Employer
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
