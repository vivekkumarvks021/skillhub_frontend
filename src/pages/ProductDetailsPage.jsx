import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMarketplaceProduct } from "@/hooks/useMarketplaceProduct";
import { useAddToCart } from "@/hooks/useAddToCart";
import WishlistButton from "@/components/products/WishlistButton";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function ProductImage({ src, name }) {
  const [failedSrc, setFailedSrc] = useState(null);

  return (
    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border bg-white">
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-contain p-4 sm:p-8"
        />
      ) : (
        <p className="text-sm text-slate-500">Product image unavailable</p>
      )}
    </div>
  );
}

function PurchaseActions({ product, onAddToCart, onBuyNow }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [feedback, setFeedback] = useState(null);

  async function handleAction(action, handler) {
    if (!product.isAvailable || pendingAction || !handler) return;

    setPendingAction(action);
    setFeedback(null);

    try {
      await handler(product);

      if (action === "cart") {
        setFeedback({ role: "status", message: "Added to cart." });
      }
    } catch {
      setFeedback({
        role: "alert",
        message:
          action === "cart"
            ? "Could not add this product to your cart. Please try again."
            : "Could not open checkout. Please try again.",
      });
    } finally {
      setPendingAction(null);
    }
  }

  const disabled = !product.isAvailable || pendingAction !== null;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={disabled || !onAddToCart}
          onClick={() => handleAction("cart", onAddToCart)}
        >
          {pendingAction === "cart" ? "Adding…" : "Add to Cart"}
        </Button>

        <Button
          type="button"
          className="h-11 bg-indigo-700 text-white hover:bg-indigo-800"
          disabled={disabled || !onBuyNow}
          onClick={() => handleAction("checkout", onBuyNow)}
        >
          {pendingAction === "checkout" ? "Opening checkout…" : "Buy Now"}
        </Button>
      </div>

      {feedback && (
        <p
          role={feedback.role}
          className={`text-sm ${
            feedback.role === "alert" ? "text-red-700" : "text-emerald-700"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}

export default function ProductDetailsPage({ onBuyNow }) {
  const { productId } = useParams();
  const { mutateAsync: addToCart } = useAddToCart();
  const navigate = useNavigate();

  function handleAddToCart(product) {
    return addToCart({ productId: product.id, quantity: 1 });
  }

  function handleBuyNow(product) {
    navigate(`/dashboard/checkout/buy-now/${encodeURIComponent(product.id)}`);
  }

  const {
    data: product,
    error,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useMarketplaceProduct(productId);

  const isNotFound = error?.response?.status === 404;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to="/dashboard/marketplace"
          className="font-medium text-indigo-700 hover:underline"
        >
          Marketplace
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          /
        </span>
        <span aria-current="page" className="truncate text-slate-600">
          {product?.name ?? "Product details"}
        </span>
      </nav>

      {isPending && <p role="status">Loading product details…</p>}

      {isError && (
        <div role="alert" className="space-y-3 rounded-xl border bg-white p-5">
          <p>
            {isNotFound
              ? "Product not found."
              : "Unable to load product details."}
          </p>
          {!isNotFound && (
            <Button
              variant="outline"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              {isFetching ? "Retrying…" : "Retry"}
            </Button>
          )}
        </div>
      )}

      {product && !isNotFound && (
        <article className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
          <ProductImage src={product.imageUrl} name={product.name} />

          <Card>
            <CardContent className="space-y-6">
              <header className="space-y-2">
                {product.categoryName && (
                  <p className="text-sm font-medium text-indigo-700">
                    {product.categoryName}
                  </p>
                )}
                <h1 className="break-words text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  {product.name}
                </h1>
              </header>

              <div className="space-y-2">
                <p className="text-3xl font-semibold text-slate-950">
                  {currency.format(product.priceInPaise / 100)}
                </p>
                <p
                  className={`text-sm font-medium ${
                    product.isAvailable ? "text-emerald-700" : "text-slate-600"
                  }`}
                >
                  {product.isAvailable ? "Available" : "Currently unavailable"}
                </p>
              </div>

              <PurchaseActions
                key={productId}
                product={product}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />

              <WishlistButton key={product.id} product={product} />

              {product.description?.trim() && (
                <section className="space-y-2 border-t pt-5">
                  <h2 className="font-semibold text-slate-950">Description</h2>
                  <p className="whitespace-pre-line break-words leading-7 text-slate-600">
                    {product.description}
                  </p>
                </section>
              )}
            </CardContent>
          </Card>
        </article>
      )}
    </section>
  );
}
