import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminCategories } from "@/hooks/useAdminCategories";
import { useSaveAdminProduct } from "@/hooks/useAdminProducts";

function parsePriceInPaise(text) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;

  const [rupees, fraction = ""] = text.split(".");
  const paise = Number(rupees + fraction.padEnd(2, "0"));
  return Number.isSafeInteger(paise) ? paise : null;
}

function priceInputValue(paise) {
  const digits = String(paise).padStart(3, "0");
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

export default function ProductForm({ product, onClose, onSaved }) {
  const categories = useAdminCategories();
  const save = useSaveAdminProduct();
  const [formError, setFormError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (save.isPending) return;

    const fields = new FormData(event.currentTarget);
    const name = fields.get("name").trim();
    const priceInPaise = parsePriceInPaise(fields.get("price").trim());

    if (!name) {
      setFormError("Enter a product name.");
      return;
    }

    if (priceInPaise === null) {
      setFormError("Enter a price like 499 or 499.50.");
      return;
    }

    const values = {
      name,
      categoryId: fields.get("categoryId"),
      priceInPaise,
      imageUrl: fields.get("imageUrl").trim(),
      isAvailable: fields.has("isAvailable"),
    };

    const input = product
      ? Object.fromEntries(
          Object.entries(values).filter(
            ([key, value]) => product[key] !== value,
          ),
        )
      : values;

    if (!Object.keys(input).length) {
      setFormError("No changes to save.");
      return;
    }

    save.mutate({ id: product?.id, input }, { onSuccess: onSaved });
  }

  return (
    <section className="max-w-xl space-y-4 rounded-lg border bg-white p-5">
      <h2 className="text-lg font-semibold">
        {product ? "Edit product" : "Add product"}
      </h2>

      {categories.isPending && <p role="status">Loading categories…</p>}
      {categories.isError && (
        <div role="alert">
          <p>Unable to load categories.</p>
          <Button variant="outline" onClick={() => categories.refetch()}>
            Retry
          </Button>
        </div>
      )}
      {categories.data?.length === 0 && (
        <p>Create a category in Categories before adding a product.</p>
      )}

      {categories.data?.length > 0 && (
        <form
          onSubmit={handleSubmit}
          onChange={() => {
            setFormError("");
            if (save.isError) save.reset();
          }}
        >
          <fieldset disabled={save.isPending} className="grid gap-4">
            <label className="grid gap-1 text-sm">
              Product name
              <Input
                name="name"
                defaultValue={product?.name}
                maxLength={120}
                required
              />
            </label>

            <label className="grid gap-1 text-sm">
              Category
              <select
                name="categoryId"
                defaultValue={product?.categoryId ?? ""}
                className="h-10 rounded-md border bg-white px-3"
                required
              >
                <option value="">Select a category</option>
                {categories.data.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-sm">
              Price (₹)
              <Input
                name="price"
                inputMode="decimal"
                placeholder="499.50"
                defaultValue={
                  product ? priceInputValue(product.priceInPaise) : ""
                }
                required
              />
            </label>

            <label className="grid gap-1 text-sm">
              Image URL (optional)
              <Input
                name="imageUrl"
                type="url"
                defaultValue={product?.imageUrl}
              />
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isAvailable"
                defaultChecked={product?.isAvailable ?? true}
              />
              Available in marketplace
            </label>

            {(formError || save.isError) && (
              <p role="alert" className="text-sm text-red-700">
                {formError ||
                  save.error?.response?.data?.message ||
                  "Unable to save product."}
              </p>
            )}

            <Button type="submit">
              {save.isPending ? "Saving…" : "Save product"}
            </Button>
          </fieldset>
        </form>
      )}

      <Button variant="outline" disabled={save.isPending} onClick={onClose}>
        Cancel
      </Button>
    </section>
  );
}
