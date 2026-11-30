import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignup } from "@/hooks/useSignup";

export default function SignupPage() {
  const navigate = useNavigate();
  const signup = useSignup();

  function handleSubmit(event) {
    event.preventDefault();
    if (signup.isPending) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const name = values.get("name").trim();
    const email = values.get("email").trim();
    const password = values.get("password");

    if (!name) {
      const nameInput = form.elements.namedItem("name");
      nameInput.setCustomValidity("Please enter your name.");
      nameInput.reportValidity();
      return;
    }

    signup.mutate(
      { name, email, password },
      {
        onSuccess: () => {
          navigate("/login", {
            replace: true,
            state: { signupComplete: true, email },
          });
        },
      },
    );
  }

  const errorMessage =
    signup.error?.response?.data?.message ||
    "Unable to create your account. Please try again.";

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-5 py-10">
      <div className="w-full max-w-md">
        <p className="mb-5 text-xl font-bold text-indigo-950">SkillHub</p>

        <Card className="rounded-2xl border-slate-200 bg-white py-0 shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Create your developer account
            </h1>

            <form onSubmit={handleSubmit} className="mt-7 grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="signup-name">Full name</Label>
                <Input
                  id="signup-name"
                  name="name"
                  autoComplete="name"
                  required
                  onChange={(event) => event.target.setCustomValidity("")}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="signup-email">Email address</Label>
                <Input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </div>

              {signup.isError && (
                <p
                  role="alert"
                  className="rounded-md bg-red-50 p-3 text-sm text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={signup.isPending}
                className="h-11 w-full bg-indigo-700 text-white hover:bg-indigo-800"
              >
                {signup.isPending ? "Creating account…" : "Create account"}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-indigo-700 underline"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
