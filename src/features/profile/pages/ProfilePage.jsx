import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useUpdateProfile } from "@/hooks/useUpdateProfile";

export default function ProfilePage() {
  const { data: user } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const [draftName, setDraftName] = useState(null);

  // ProtectedRoute handles session loading and guest redirects.
  if (!user) return null;

  const name = draftName ?? user.name;
  const trimmedName = name.trim();
  const canSave =
    trimmedName.length > 0 &&
    trimmedName !== user.name &&
    !updateProfile.isPending;

  function handleChange(event) {
    setDraftName(event.target.value);

    if (updateProfile.isError || updateProfile.isSuccess) {
      updateProfile.reset();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSave) return;

    updateProfile.mutate(
      { name: trimmedName },
      { onSuccess: () => setDraftName(null) },
    );
  }

  return (
    <section className="max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={handleChange}
                maxLength={100}
                disabled={updateProfile.isPending}
                required
              />
            </div>

            <dl className="grid gap-4 text-sm">
              <div>
                <dt className="text-slate-600">Email address</dt>
                <dd className="mt-1 font-medium">{user.email}</dd>
              </div>
              <div>
                <dt className="text-slate-600">Account role</dt>
                <dd className="mt-1 font-medium capitalize">{user.role}</dd>
              </div>
            </dl>

            {updateProfile.isError && (
              <p role="alert" className="text-sm text-red-700">
                {updateProfile.error.response?.data?.message ||
                  "Unable to save your profile. Please try again."}
              </p>
            )}

            {updateProfile.isSuccess && (
              <p role="status" className="text-sm text-green-700">
                Profile updated.
              </p>
            )}

            <Button type="submit" disabled={!canSave}>
              {updateProfile.isPending ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
