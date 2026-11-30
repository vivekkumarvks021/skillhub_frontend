import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminCategories,
  useCreateAdminCategory,
} from "@/hooks/useAdminCategories";

export default function AdminCategoriesPage() {
  const [name, setName] = useState("");
  const categories = useAdminCategories();
  const createCategory = useCreateAdminCategory();

  function handleChange(event) {
    setName(event.target.value);

    if (createCategory.isError || createCategory.isSuccess) {
      createCategory.reset();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName || createCategory.isPending) return;

    createCategory.mutate(trimmedName, {
      onSuccess: () => setName(""),
    });
  }

  return (
    <section className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-semibold">Categories</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Label htmlFor="category-name">Category name</Label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="category-name"
            name="name"
            value={name}
            onChange={handleChange}
            placeholder="e.g. Frontend"
            maxLength={80}
            disabled={createCategory.isPending}
            required
          />

          <Button
            type="submit"
            disabled={!name.trim() || createCategory.isPending}
          >
            {createCategory.isPending ? "Adding…" : "Add category"}
          </Button>
        </div>

        {createCategory.isError && (
          <p role="alert" className="text-sm text-red-700">
            {createCategory.error?.response?.data?.message ||
              "Unable to add category. Please try again."}
          </p>
        )}

        {createCategory.isSuccess && (
          <p role="status" className="text-sm text-green-700">
            Added {createCategory.data.name}.
          </p>
        )}
      </form>

      <section aria-labelledby="category-list-heading" className="space-y-3">
        <h2 id="category-list-heading" className="text-lg font-medium">
          Existing categories
        </h2>

        {categories.isPending && <p role="status">Loading categories…</p>}

        {categories.isError && (
          <div className="space-y-2">
            <p role="alert">Unable to refresh the category list.</p>
            <Button variant="outline" onClick={() => categories.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {categories.data?.length === 0 && (
          <p className="text-sm text-slate-600">No categories yet.</p>
        )}

        {categories.data?.length > 0 && (
          <ul className="divide-y rounded-lg border bg-white">
            {categories.data.map((category) => (
              <li key={category.id} className="px-4 py-3">
                {category.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
