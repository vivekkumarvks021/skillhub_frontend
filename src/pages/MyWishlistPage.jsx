import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useWishlist, useWishlistActions } from "@/hooks/useWishlist";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function WishlistItem({ item, userId }) {
  const { remove } = useWishlistActions(userId);
  const canOpenProduct = item.isAvailable && Boolean(item.productId);

  return (
    <li className="flex h-full flex-col rounded-xl border bg-white p-4">
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          className="mb-4 aspect-[4/3] w-full rounded-lg bg-slate-50 object-contain"
        />
      )}

      <h2 className="break-words font-semibold text-slate-950">
        {canOpenProduct ? (
          <Link
            to={`/dashboard/marketplace/${item.productId}`}
            className="underline-offset-4 hover:text-indigo-700 hover:underline"
          >
            {item.name}
          </Link>
        ) : (
          item.name
        )}
      </h2>

      {item.priceInPaise != null && (
        <p className="mt-1 text-sm tabular-nums text-slate-700">
          {currency.format(item.priceInPaise / 100)}
        </p>
      )}

      {!canOpenProduct && (
        <p className="mt-2 text-sm text-amber-800">Currently unavailable</p>
      )}

      <div className="mt-auto pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Remove ${item.name} from wishlist`}
          disabled={remove.isPending}
          onClick={() => remove.mutate(item.id)}
        >
          {remove.isPending ? "Removing…" : "Remove from wishlist"}
        </Button>

        {remove.isError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {remove.error?.response?.data?.message ||
              "Could not remove this item. Please try again."}
          </p>
        )}
      </div>
    </li>
  );
}

export default function MyWishlistPage() {
  const session = useCurrentUser();
  const userId = session.data?.id ?? session.data?._id;
  const wishlist = useWishlist(userId);

  if (session.isPending) {
    return <p role="status">Checking session…</p>;
  }

  if (session.isError || !userId) {
    return <p role="alert">Unable to identify the current user.</p>;
  }

  if (wishlist.isPending) {
    return <p role="status">Loading your wishlist…</p>;
  }

  if (wishlist.isError) {
    return (
      <div className="space-y-3">
        <p role="alert">Unable to load your wishlist.</p>
        <Button
          variant="outline"
          disabled={wishlist.isFetching}
          onClick={() => wishlist.refetch()}
        >
          {wishlist.isFetching ? "Retrying…" : "Retry"}
        </Button>
      </div>
    );
  }

  const { items } = wishlist.data;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">My wishlist</h1>
        <Link
          to="/dashboard/marketplace"
          className="text-sm font-medium text-indigo-700 hover:underline"
        >
          Browse marketplace
        </Link>
      </header>

      {items.length === 0 ? (
        <Card>
          <CardContent className="space-y-1">
            <h2 className="font-semibold">Your wishlist is empty</h2>
            <p className="text-sm text-slate-600">
              Open a product and select “Save to wishlist” to find it here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <WishlistItem key={item.id} item={item} userId={userId} />
          ))}
        </ul>
      )}
    </section>
  );
}
