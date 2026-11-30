import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductForm from "@/components/products/ProductForm";
import { useAdminProducts } from "@/hooks/useAdminProducts";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export default function AdminProductsPage() {
  const [params, setParams] = useSearchParams();
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState("");

  const search = params.get("search") ?? "";
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const list = useAdminProducts({ page, search });

  function showList(nextSearch, nextPage = 1) {
    const next = new URLSearchParams();
    if (nextSearch) next.set("search", nextSearch);
    if (nextPage > 1) next.set("page", String(nextPage));
    setParams(next);
  }

  function openEditor(product = null) {
    setNotice("");
    setEditor({ product });
  }

  if (editor !== null) {
    const { product } = editor;
    const isCreating = product === null;

    return (
      <ProductForm
        product={product}
        onClose={() => setEditor(null)}
        onSaved={(savedProduct) => {
          if (isCreating) showList("");

          setNotice(`Saved ${savedProduct.name}.`);
          setEditor(null);
        }}
      />
    );
  }

  //   function handleSaved(savedProduct) {
  //     if (!editor.product) showList(""); // Newest products appear on page 1.
  //     setNotice(`Saved ${savedProduct.name}.`);
  //     setEditor(null);
  //   }

  //   if (editor) {
  //     return (
  //       <ProductForm
  //         product={editor.product}
  //         onClose={() => setEditor(null)}
  //         onSaved={handleSaved}
  //       />
  //     );
  //   }

  const products = list.data?.products ?? [];
  const totalPages = list.data?.pagination.totalPages ?? 0;

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Button onClick={() => openEditor()}>Add product</Button>
      </header>

      {notice && (
        <p role="status" className="text-sm text-green-700">
          {notice}
        </p>
      )}

      <form
        key={search}
        role="search"
        className="flex max-w-lg gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          showList(fields.get("search").trim());
        }}
      >
        <Input
          name="search"
          aria-label="Search products by name"
          placeholder="Search by product name"
          maxLength={100}
          defaultValue={search}
        />
        <Button type="submit">Search</Button>
        {search && (
          <Button type="button" variant="outline" onClick={() => showList("")}>
            Clear
          </Button>
        )}
      </form>

      {list.isPending && <p role="status">Loading products…</p>}

      {list.isError && (
        <div role="alert" className="space-y-2">
          <p>Unable to load products.</p>
          <Button variant="outline" onClick={() => list.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {list.isSuccess && (
        <>
          {products.length === 0 ? (
            <p>No products on this page.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Admin products</caption>
                <thead className="bg-slate-50">
                  <tr>
                    {[
                      "Product",
                      "Category",
                      "Price",
                      "Availability",
                      "Action",
                    ].map((label) => (
                      <th key={label} scope="col" className="px-4 py-3">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-t">
                      <td className="px-4 py-3">{product.name}</td>
                      <td className="px-4 py-3">
                        {product.categoryName ?? "Unassigned"}
                      </td>
                      <td className="px-4 py-3">
                        {currency.format(product.priceInPaise / 100)}
                      </td>
                      <td className="px-4 py-3">
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openEditor(product)}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="mr-auto text-sm">
              {list.data.pagination.total} products
              {page <= totalPages && ` · Page ${page} of ${totalPages}`}
            </span>
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() =>
                showList(search, Math.max(1, Math.min(page - 1, totalPages)))
              }
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => showList(search, page + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
