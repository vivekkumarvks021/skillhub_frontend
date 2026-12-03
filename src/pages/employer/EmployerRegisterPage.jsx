import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  employerRegisterSchema,
  COMPANY_SIZES,
} from "@/validators/employer.validator";

import { EMPLOYER_REGISTER_DEFAULT_VALUES } from "@/features/employer/employerConstants";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  UserRound,
  Info,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import FormField from "@/components/common/FormField";
import { useRegisterEmployerMutation } from "@/features/employer/employerApi";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

export default function EmployerRegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(employerRegisterSchema),

    defaultValues: EMPLOYER_REGISTER_DEFAULT_VALUES,

    mode: "onTouched",
    reValidateMode: "onChange",
  });

  const navigate = useNavigate();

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
    } catch (error) {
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
            <form
              className="space-y-8"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {/* Personal Details */}

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <UserRound className="size-5" />

                  <h2 className="text-lg font-semibold">Personal Details</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Full Name"
                    placeholder="Enter full name"
                    autoComplete="name"
                    {...register("name")}
                    error={errors.name?.message}
                    required
                  />

                  <FormField
                    label="Email Address"
                    type="email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    {...register("email")}
                    error={errors.email?.message}
                    required
                  />

                  <FormField
                    label="Designation"
                    placeholder="Hiring Manager"
                    autoComplete="organization-title"
                    {...register("designation")}
                    error={errors.designation?.message}
                    required
                  />

                  <FormField
                    label="Phone Number"
                    type="tel"
                    placeholder="+919876543210"
                    autoComplete="tel"
                    {...register("phone")}
                    error={errors.phone?.message}
                  />

                  <FormField
                    label="Password"
                    type="password"
                    placeholder="Enter password"
                    autoComplete="new-password"
                    {...register("password")}
                    error={errors.password?.message}
                    required
                  />

                  <FormField
                    label="Confirm Password"
                    type="password"
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                    error={errors.confirmPassword?.message}
                    required
                  />
                </div>
              </section>

              <Separator />

              {/* Company Details */}

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Building2 className="size-5" />

                  <h2 className="text-lg font-semibold">Company Details</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Company Name"
                    placeholder="Enter company name"
                    autoComplete="organization"
                    {...register("company.name")}
                    error={errors.company?.name?.message}
                    required
                  />

                  <FormField
                    label="Company Website"
                    type="url"
                    placeholder="https://company.com"
                    {...register("company.website")}
                    error={errors.company?.website?.message}
                    required
                  />

                  <FormField
                    label="Industry"
                    placeholder="Information Technology"
                    {...register("company.industry")}
                    error={errors.company?.industry?.message}
                    required
                  />

                  <div className="space-y-2">
                    <Label htmlFor="company.companySize">
                      Company Size
                      <span className="text-destructive">*</span>
                    </Label>

                    <select
                      id="company.companySize"
                      {...register("company.companySize")}
                      aria-invalid={Boolean(errors.company?.companySize)}
                      aria-describedby={
                        errors.company?.companySize
                          ? "company-size-error"
                          : undefined
                      }
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      required
                    >
                      <option value="" disabled>
                        Select company size
                      </option>

                      {COMPANY_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </select>

                    {errors.company?.companySize && (
                      <p
                        id="company-size-error"
                        role="alert"
                        className="text-sm text-destructive"
                      >
                        {errors.company.companySize.message}
                      </p>
                    )}
                  </div>

                  <FormField
                    label="Headquarters"
                    placeholder="Gurugram, India"
                    {...register("company.headquarters")}
                    error={errors.company?.headquarters?.message}
                    required
                  />

                  <FormField
                    label="Founded Year"
                    type="number"
                    placeholder="2015"
                    {...register("company.foundedYear")}
                    error={errors.company?.foundedYear?.message}
                    min={1800}
                    max={new Date().getFullYear()}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company.description">
                    Company Description
                  </Label>

                  <Textarea
                    id="company.description"
                    placeholder="Tell us about your company..."
                    rows={4}
                    maxLength={2000}
                    {...register("company.description")}
                    aria-invalid={Boolean(errors.company?.description)}
                    aria-describedby={
                      errors.company?.description
                        ? "company-description-error"
                        : undefined
                    }
                  />

                  {errors.company?.description && (
                    <p
                      id="company-description-error"
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {errors.company.description.message}
                    </p>
                  )}
                </div>
              </section>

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

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-5 shrink-0" />

                  <div>
                    <p className="text-sm font-semibold">Registration failed</p>

                    <p className="mt-1 text-sm">
                      {getApiErrorMessage(
                        error,
                        "Unable to register employer.",
                      )}
                    </p>
                  </div>
                </div>
              )}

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
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
