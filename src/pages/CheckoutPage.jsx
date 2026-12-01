import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function formatPrice(paise) {
  return currency.format(paise / 100);
}

export default function CheckoutPage() {
  const { data: cart, isPending, isError, isFetching, refetch } = useCart();

  if (isPending) {
    return <p role="status">Loading checkout…</p>;
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load checkout.</p>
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

  const availableItems = cart.items.filter((item) => item.isAvailable);
  const hasUnavailableItems = availableItems.length < cart.items.length;

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/dashboard/cart"
        className="text-sm font-medium text-indigo-700 hover:underline"
      >
        ← Back to cart
      </Link>

      <h1 className="text-3xl font-bold tracking-tight">Review your order</h1>

      {availableItems.length === 0 ? (
        <Card>
          <CardContent className="space-y-3">
            <p>No items are available for checkout.</p>
            <Link
              to="/dashboard/marketplace"
              className="text-sm font-medium text-indigo-700 hover:underline"
            >
              Continue shopping
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            {hasUnavailableItems && (
              <p className="mb-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                Unavailable items have been excluded from this order.
              </p>
            )}

            <ul className="divide-y">
              {availableItems.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-4">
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

            <div className="flex justify-between border-t pt-5 font-semibold">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatPrice(cart.subtotalInPaise)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
