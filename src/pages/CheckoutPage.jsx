import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { usePlaceOrder } from "@/hooks/usePlaceOrder";
import OrderConfirmation from "@/components/orders/OrderConfirmation";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function formatPrice(paise) {
  return currency.format(paise / 100);
}

function CartCheckout({ userId }) {
  const cartQuery = useCart();
  const orderMutation = usePlaceOrder(userId);
  const submitting = useRef(false);

  const storageKey = `skillhub:checkout:${userId}`;
  const [checkoutKey, setCheckoutKey] = useState(() =>
    sessionStorage.getItem(storageKey),
  );

  async function handlePlaceOrder() {
    if (submitting.current) return;
    submitting.current = true;

    try {
      const key = checkoutKey ?? crypto.randomUUID();

      sessionStorage.setItem(storageKey, key);
      setCheckoutKey(key);

      await orderMutation.mutateAsync(key);

      sessionStorage.removeItem(storageKey);
      setCheckoutKey(null);
    } catch {
      // Keep the key for retry. The mutation exposes the API error to the UI.
    } finally {
      submitting.current = false;
    }
  }

  if (orderMutation.isSuccess) {
    return <OrderConfirmation order={orderMutation.data} />;
  }

  const cart = cartQuery.data;
  const availableItems = cart?.items.filter((item) => item.isAvailable) ?? [];
  const hasUnavailableItems = cart?.items.some((item) => !item.isAvailable);
  const canSubmit = availableItems.length > 0 || Boolean(checkoutKey);

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/dashboard/cart"
        className="text-sm font-medium text-indigo-700 hover:underline"
      >
        ← Back to cart
      </Link>

      <h1 className="text-3xl font-bold tracking-tight">Review your order</h1>

      {cartQuery.isPending && <p role="status">Loading checkout…</p>}

      {cartQuery.isError && (
        <div role="alert" className="space-y-3">
          <p>Unable to refresh your cart.</p>
          <Button
            type="button"
            variant="outline"
            disabled={cartQuery.isFetching}
            onClick={() => cartQuery.refetch()}
          >
            {cartQuery.isFetching ? "Retrying…" : "Reload cart"}
          </Button>
        </div>
      )}

      {cart && (
        <Card>
          <CardContent className="space-y-4">
            {hasUnavailableItems && (
              <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                Unavailable items will stay in your cart and are excluded from
                this subtotal.
              </p>
            )}

            {availableItems.length > 0 ? (
              <>
                <ul className="divide-y">
                  {availableItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <div className="min-w-0">
                        <p className="break-words font-medium">{item.name}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.quantity} × {formatPrice(item.priceInPaise)}
                        </p>
                      </div>

                      <span className="shrink-0 font-medium tabular-nums">
                        {formatPrice(item.lineTotalInPaise)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-between gap-4 border-t pt-4 font-semibold">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatPrice(cart.subtotalInPaise)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-slate-600">
                {checkoutKey
                  ? "Your cart has no available items. Retry your previous checkout to confirm its status."
                  : "Your cart has no items available for checkout."}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {orderMutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          {orderMutation.error?.response?.data?.message ||
            "Could not confirm your order. Please retry checkout."}
        </p>
      )}

      {canSubmit && (
        <Button
          type="button"
          className="w-full sm:w-auto"
          disabled={orderMutation.isPending}
          onClick={handlePlaceOrder}
        >
          {orderMutation.isPending
            ? "Placing order…"
            : checkoutKey
              ? "Retry checkout"
              : "Place order"}
        </Button>
      )}
    </section>
  );
}

export default function CheckoutPage() {
  const {
    data: user,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCurrentUser();

  if (isPending) {
    return <p role="status">Loading checkout…</p>;
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load your session.</p>
        <Button
          type="button"
          variant="outline"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          {isFetching ? "Retrying…" : "Retry"}
        </Button>
      </div>
    );
  }

  const userId = user?.id ?? user?._id;

  if (!userId) {
    return <p role="alert">Unable to identify the current user.</p>;
  }

  return <CartCheckout key={userId} userId={userId} />;
}
