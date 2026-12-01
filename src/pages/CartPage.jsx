import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import { useRemoveCartItem } from "@/hooks/useRemoveCartItem";
import { useUpdateCartItemQuantity } from "@/hooks/useUpdateCartItemQuantity";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function formatPrice(paise) {
  return currency.format(paise / 100);
}

function CartItem({ item }) {
  const updateQuantity = useUpdateCartItemQuantity();
  const removeItem = useRemoveCartItem();
  const isBusy = updateQuantity.isPending || removeItem.isPending;

  function setQuantity(quantity) {
    updateQuantity.mutate({ itemId: item.id, quantity });
  }

  return (
    <li className="flex flex-wrap items-start gap-4 py-5">
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded-md border bg-white object-contain"
        />
      )}

      <div className="min-w-0 flex-1">
        {item.isAvailable && item.productId ? (
          <Link
            to={`/dashboard/marketplace/${item.productId}`}
            className="break-words font-semibold text-slate-950 hover:underline"
          >
            {item.name}
          </Link>
        ) : (
          <p className="break-words font-semibold">{item.name}</p>
        )}

        {item.priceInPaise != null && (
          <p className="mt-1 text-sm text-slate-600">
            {formatPrice(item.priceInPaise)} each
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {item.isAvailable ? (
            <div
              role="group"
              aria-label={`Quantity for ${item.name}`}
              className="inline-flex items-center gap-2"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Decrease quantity of ${item.name}`}
                disabled={isBusy || item.quantity <= 1}
                onClick={() => setQuantity(item.quantity - 1)}
              >
                −
              </Button>

              <span className="min-w-6 text-center text-sm tabular-nums">
                {item.quantity}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Increase quantity of ${item.name}`}
                disabled={isBusy}
                onClick={() => setQuantity(item.quantity + 1)}
              >
                +
              </Button>
            </div>
          ) : (
            <span className="text-sm text-slate-600">Qty {item.quantity}</span>
          )}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-red-700 hover:bg-red-50 hover:text-red-800"
            aria-label={`Remove ${item.name} from cart`}
            disabled={isBusy}
            onClick={() => removeItem.mutate(item.id)}
          >
            {removeItem.isPending ? "Removing…" : "Remove"}
          </Button>
        </div>

        {!item.isAvailable && (
          <p className="mt-2 text-sm text-amber-800">
            Unavailable · Excluded from subtotal
          </p>
        )}

        {updateQuantity.isPending && (
          <p role="status" className="mt-2 text-sm text-slate-600">
            Updating quantity…
          </p>
        )}

        {updateQuantity.isError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {updateQuantity.error?.response?.data?.message ||
              "Could not update quantity. Please try again."}
          </p>
        )}

        {removeItem.isError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            Could not remove this item. Please try again.
          </p>
        )}
      </div>

      <span className="shrink-0 text-sm font-semibold tabular-nums">
        {formatPrice(item.lineTotalInPaise)}
      </span>
    </li>
  );
}

export default function CartPage() {
  const { data: cart, isPending, isError, isFetching, refetch } = useCart();
  const removeItem = useRemoveCartItem();

  if (isPending) {
    return <p role="status">Loading your cart…</p>;
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load your cart.</p>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          {isFetching ? "Retrying…" : "Retry"}
        </Button>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">My cart</h1>
        <Link
          to="/dashboard/marketplace"
          className="text-sm font-medium text-indigo-700 hover:underline"
        >
          Continue shopping
        </Link>
      </header>

      <Card>
        <CardContent>
          {cart.items.length === 0 ? (
            <p className="py-4 text-slate-600">Your cart is empty.</p>
          ) : (
            <>
              <ul className="divide-y">
                {cart.items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </ul>

              <div className="flex justify-between gap-4 border-t pt-5 font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatPrice(cart.subtotalInPaise)}
                </span>
              </div>
              {cart.items.some((item) => item.isAvailable) && (
                <div className="mt-5 flex justify-end">
                  <Link
                    to="/dashboard/checkout"
                    className="inline-flex min-h-10 items-center justify-center rounded-md bg-indigo-700 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                  >
                    Proceed to checkout
                  </Link>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
