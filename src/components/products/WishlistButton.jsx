import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useWishlist, useWishlistActions } from "@/hooks/useWishlist";

export default function WishlistButton({ product }) {
  const session = useCurrentUser();
  const userId = session.data?.id ?? session.data?._id;

  const wishlist = useWishlist(userId);
  const { save, remove } = useWishlistActions(userId);

  if (session.isPending) {
    return (
      <p role="status" className="text-sm">
        Loading wishlist…
      </p>
    );
  }

  if (session.isError || !userId) {
    return (
      <p role="alert" className="text-sm">
        Unable to load your session.
      </p>
    );
  }

  if (wishlist.isError) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-sm text-red-700">
          Unable to load your wishlist.
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={wishlist.isFetching}
          onClick={() => wishlist.refetch()}
        >
          Retry wishlist
        </Button>
      </div>
    );
  }

  const entry = wishlist.data?.items.find(
    (item) => item.productId === product.id,
  );

  const action = entry ? remove : save;
  const busy = save.isPending || remove.isPending;

  function handleClick() {
    save.reset();
    remove.reset();

    if (entry) {
      remove.mutate(entry.id);
    } else {
      save.mutate(product.id);
    }
  }

  let label = entry ? "Remove from wishlist" : "Save to wishlist";
  if (wishlist.isPending) label = "Loading wishlist…";
  if (save.isPending) label = "Saving…";
  if (remove.isPending) label = "Removing…";

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={
          wishlist.isPending || busy || (!entry && !product.isAvailable)
        }
        onClick={handleClick}
      >
        {label}
      </Button>

      {action.isError && (
        <p role="alert" className="text-sm text-red-700">
          {action.error?.response?.data?.message ||
            "Could not update your wishlist. Please try again."}
        </p>
      )}
    </div>
  );
}
