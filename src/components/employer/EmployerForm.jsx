import { useFormContext } from "react-hook-form";
import { Building2, UserRound } from "lucide-react";

import FormField from "@/components/common/FormField";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

import { COMPANY_SIZES } from "@/validators/employer.validator";

export default function EmployerForm({
  mode = "register",
  disabled = false,
  canEditCompanyInformation = false,
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const isRegistration = mode === "register";

  const isCompanyReadOnly = !isRegistration && !canEditCompanyInformation;

  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-6">
      {/* Personal Information */}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <UserRound className="size-5" />

          <h3 className="font-semibold">Personal Information</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Full Name"
            placeholder="Enter your full name"
            autoComplete="name"
            {...register("name")}
            error={errors.name?.message}
            required
          />

          {isRegistration && (
            <FormField
              label="Email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
              required
            />
          )}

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

          {isRegistration && (
            <>
              <FormField
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter password"
                {...register("password")}
                error={errors.password?.message}
                required
              />

              <FormField
                label="Confirm Password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm password"
                {...register("confirmPassword")}
                error={errors.confirmPassword?.message}
                required
              />
            </>
          )}
        </div>
      </section>

      <Separator />

      {/* Company Information */}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="size-5" />

          <h3 className="font-semibold">Company Information</h3>
        </div>

        {isCompanyReadOnly && (
          <p className="text-sm text-muted-foreground">
            Company information is read-only.
          </p>
        )}

        <FormField
          label="Company Name"
          placeholder="Enter company name"
          autoComplete="organization"
          {...register("company.name")}
          error={errors.company?.name?.message}
          readOnly={isCompanyReadOnly}
          required
        />

        <FormField
          label="Company Website"
          type="url"
          placeholder="https://company.com"
          autoComplete="url"
          {...register("company.website")}
          error={errors.company?.website?.message}
          readOnly={isCompanyReadOnly}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Industry"
            placeholder="Information Technology"
            {...register("company.industry")}
            error={errors.company?.industry?.message}
            readOnly={isCompanyReadOnly}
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
              disabled={isCompanyReadOnly}
              aria-invalid={Boolean(errors.company?.companySize)}
              aria-describedby={
                errors.company?.companySize ? "company-size-error" : undefined
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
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
                className="text-xs text-destructive"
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
            readOnly={isCompanyReadOnly}
            required
          />

          <FormField
            label="Founded Year"
            type="number"
            placeholder="2015"
            min={1800}
            max={new Date().getFullYear()}
            {...register("company.foundedYear")}
            error={errors.company?.foundedYear?.message}
            readOnly={isCompanyReadOnly}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="company.description">Company Description</Label>

          <Textarea
            id="company.description"
            placeholder="Tell us about your company..."
            rows={4}
            maxLength={2000}
            {...register("company.description")}
            readOnly={isCompanyReadOnly}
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
              className="text-xs text-destructive"
            >
              {errors.company.description.message}
            </p>
          )}
        </div>
      </section>
    </fieldset>
  );
}
