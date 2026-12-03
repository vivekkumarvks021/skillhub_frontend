import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";

import { ArrowLeft, Info, LoaderCircle, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import EmployerForm from "@/components/employer/EmployerForm";

import { employerRegisterSchema } from "@/validators/employer.validator";

import { EMPLOYER_REGISTER_DEFAULT_VALUES } from "@/features/employer/employerConstants";

import { useRegisterEmployerMutation } from "@/features/employer/employerApi";

import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

export default function EmployerRegisterPage() {
  const navigate = useNavigate();

  const methods = useForm({
    resolver: zodResolver(employerRegisterSchema),
    defaultValues: EMPLOYER_REGISTER_DEFAULT_VALUES,
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const [registerEmployer, { isLoading, error, reset: resetMutation }] =
    useRegisterEmployerMutation();

  const isBusy = isLoading || isSubmitting;

  const onSubmit = async (formData) => {
    if (isLoading) return;

    resetMutation();

    const { confirmPassword, ...payload } = formData;

    try {
      const response = await registerEmployer(payload).unwrap();

      navigate("/login", {
        replace: true,
        state: {
          successMessage:
            response.message ||
            "Employer registered successfully. Awaiting admin approval.",
        },
      });
    } catch {
      // RTK Query exposes the error through mutation state.
      // Keep the user on the registration page.
    }
  };

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Back Navigation */}

        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to login
        </Link>

        <Card>
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold">
              Create Employer Account
            </CardTitle>

            <CardDescription>
              Register your company on SkillHub and connect with talented
              developers.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FormProvider {...methods}>
              <form
                className="space-y-8"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
              >
                {/* Reusable Employer Form */}

                <EmployerForm mode="register" disabled={isBusy} />

                {/* Verification Information */}

                <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-4">
                  <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

                  <div className="space-y-1">
                    <p className="text-sm font-medium">Employer Verification</p>

                    <p className="text-sm text-muted-foreground">
                      Your account will be reviewed by the SkillHub admin before
                      you can access hiring features.
                    </p>
                  </div>
                </div>

                {/* Registration API Error */}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-5 shrink-0" />

                    <div>
                      <p className="text-sm font-semibold">
                        Registration failed
                      </p>

                      <p className="mt-1 text-sm">
                        {getApiErrorMessage(
                          error,
                          "Unable to register employer.",
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}

                <Button type="submit" className="w-full" disabled={isBusy}>
                  {isBusy ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Employer Account"
                  )}
                </Button>

                {/* Login Navigation */}

                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </form>
            </FormProvider>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
