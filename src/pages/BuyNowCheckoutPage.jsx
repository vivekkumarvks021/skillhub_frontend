import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import OrderConfirmation from "@/components/orders/OrderConfirmation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMarketplaceProduct } from "@/hooks/useMarketplaceProduct";
import { placeBuyNowOrder } from "@/services/orderService";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function BuyNowReview({ userId, productId }) {
  const productQuery = useMarketplaceProduct(productId);
  const queryClient = useQueryClient();
  const submitting = useRef(false);

  const storageKey = `skillhub:buy-now:${userId}:${productId}`;
  const [checkoutKey, setCheckoutKey] = useState(() =>
    sessionStorage.getItem(storageKey),
  );

  const order = useMutation({
    mutationFn: placeBuyNowOrder,
    retry: false,
    onSuccess: () => {
      sessionStorage.removeItem(storageKey);
      setCheckoutKey(null);
      void queryClient.invalidateQueries({ queryKey: ["orders", userId] });
    },
  });

  async function handlePlaceOrder() {
    if (submitting.current) return;
    submitting.current = true;

    try {
      const key = checkoutKey ?? crypto.randomUUID();
      sessionStorage.setItem(storageKey, key);
      setCheckoutKey(key);
      await order.mutateAsync({ productId, checkoutKey: key });
    } catch {
      // Keep the key so a retry can recover an already-created order.
    } finally {
      submitting.current = false;
    }
  }

  if (order.isSuccess) {
    return <OrderConfirmation order={order.data} />;
  }

  const product = productQuery.data;
  const canPlaceOrder = Boolean(checkoutKey || product?.isAvailable);

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <Link
        to={`/dashboard/marketplace/${productId}`}
        className="text-sm font-medium text-indigo-700 hover:underline"
      >
        ← Back to product
      </Link>

      <h1 className="text-3xl font-bold tracking-tight">Review your order</h1>

      {productQuery.isPending && <p role="status">Loading product…</p>}

      {productQuery.isError && (
        <div role="alert" className="space-y-2">
          <p>
            {productQuery.error?.response?.status === 404
              ? "This product is no longer available."
              : "Unable to load product details."}
          </p>
          <Button
            variant="outline"
            disabled={productQuery.isFetching}
            onClick={() => productQuery.refetch()}
          >
            Reload product
          </Button>
        </div>
      )}

      {product && (
        <Card>
          <CardContent className="space-y-5">
            <div className="flex items-start gap-4">
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt=""
                  className="size-20 rounded-md border object-contain"
                />
              )}
              <div className="min-w-0">
                <h2 className="break-words font-semibold">{product.name}</h2>
                <p className="mt-1 text-sm text-slate-600">Quantity 1</p>
              </div>
            </div>

            <div className="flex justify-between border-t pt-4 font-semibold">
              <span>Subtotal</span>
              <span>{currency.format(product.priceInPaise / 100)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {order.isError && (
        <p role="alert" className="text-sm text-red-700">
          {order.error?.response?.data?.message ||
            "Could not confirm your order. Please retry checkout."}
        </p>
      )}

      {canPlaceOrder && (
        <Button
          type="button"
          className="w-full sm:w-auto"
          disabled={order.isPending}
          onClick={handlePlaceOrder}
        >
          {order.isPending
            ? "Placing order…"
            : checkoutKey
              ? "Retry checkout"
              : "Place order"}
        </Button>
      )}
    </section>
  );
}

export default function BuyNowCheckoutPage() {
  const { productId } = useParams();
  const session = useCurrentUser();
  const userId = session.data?.id ?? session.data?._id;

  if (session.isPending) {
    return <p role="status">Checking session…</p>;
  }

  if (!userId || session.isError) {
    return <p role="alert">Unable to load your session.</p>;
  }

  return (
    <BuyNowReview
      key={`${userId}:${productId}`}
      userId={userId}
      productId={productId}
    />
  );
}
