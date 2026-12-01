import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useMarketplaceCategories,
  useMarketplaceProducts,
} from "@/hooks/useMarketplace";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function ProductCard({ product }) {
  return (
    <Card className="overflow-hidden py-0">
      {product.imageUrl && (
        <img
          src={product.imageUrl}
          alt=""
          loading="lazy"
          className="aspect-video w-full bg-slate-50 object-contain"
        />
      )}

      <CardContent className="space-y-2 p-4">
        {product.categoryName && (
          <p className="text-sm text-slate-600">{product.categoryName}</p>
        )}
        <Link
          to={encodeURIComponent(product.id)}
          className="font-semibold text-indigo-700 hover:underline"
        >
          {product.name}
        </Link>
        <p>{currency.format(product.priceInPaise / 100)}</p>
      </CardContent>
    </Card>
  );
}

export default function MarketplacePage() {
  const [params, setParams] = useSearchParams();

  const search = params.get("search") ?? "";
  const categoryId = params.get("categoryId") ?? "";
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const categories = useMarketplaceCategories();
  const products = useMarketplaceProducts({ page, search, categoryId });

  function applyFilters(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const nextSearch = fields.get("search").trim();
    // A disabled select is omitted from FormData. Preserve the active filter.
    const nextCategory = fields.get("categoryId") ?? categoryId;

    const next = new URLSearchParams();
    if (nextSearch) next.set("search", nextSearch);
    if (nextCategory) next.set("categoryId", nextCategory);
    setParams(next);
  }

  function goToPage(nextPage) {
    const next = new URLSearchParams(params);
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    setParams(next);
  }

  const items = products.data?.products ?? [];
  const pagination = products.data?.pagination;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Marketplace</h1>

      <form
        key={JSON.stringify([search, categoryId])}
        role="search"
        onSubmit={applyFilters}
        className="flex flex-wrap items-end gap-3"
      >
        <label className="grid flex-1 gap-1 text-sm">
          Search products
          <Input
            type="search"
            name="search"
            placeholder="Search by product name"
            defaultValue={search}
            maxLength={100}
          />
        </label>

        <label className="grid gap-1 text-sm">
          Category
          <select
            key={categories.data ? "ready" : "loading"}
            name="categoryId"
            defaultValue={categoryId}
            disabled={!categories.data}
            className="h-9 rounded-md border bg-white px-3"
          >
            <option value="">All categories</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <Button type="submit">Apply filters</Button>
        {(search || categoryId) && (
          <Button type="button" variant="outline" onClick={() => setParams({})}>
            Clear filters
          </Button>
        )}
      </form>

      {categories.isError && (
        <div role="alert" className="flex items-center gap-3">
          <span>Unable to load categories.</span>
          <Button variant="outline" onClick={() => categories.refetch()}>
            Retry categories
          </Button>
        </div>
      )}

      {products.isPending && <p role="status">Loading products…</p>}

      {products.isError && (
        <div role="alert" className="space-y-2">
          <p>Unable to load products.</p>
          <Button variant="outline" onClick={() => products.refetch()}>
            Retry products
          </Button>
        </div>
      )}

      {products.isSuccess && (
        <>
          {items.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p>
              {page > 1
                ? "No products on this page."
                : "No available products match your filters."}
            </p>
          )}

          {page > pagination.totalPages && page > 1 ? (
            <Button variant="outline" onClick={() => goToPage(1)}>
              Back to first page
            </Button>
          ) : (
            pagination.totalPages > 1 && (
              <nav
                aria-label="Product pages"
                className="flex items-center gap-3"
              >
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => goToPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= pagination.totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  Next
                </Button>
              </nav>
            )
          )}
        </>
      )}
    </section>
  );
}
