import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyOrders } from "@/hooks/useMyOrders";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const orderDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
});

const orderTime = new Intl.DateTimeFormat("en-IN", {
  timeStyle: "short",
});

function formatPrice(paise) {
  return currency.format(paise / 100);
}

function OrderRow({ order, isAdmin }) {
  const [expanded, setExpanded] = useState(false);
  const placedAt = new Date(order.createdAt);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const detailsId = `order-items-${order.id}`;

  return (
    <>
      <tr className="border-b border-slate-200 align-middle hover:bg-slate-50">
        <th scope="row" className="px-3 py-4 text-left font-normal sm:px-5">
          <span className="block break-all font-mono text-xs font-medium text-slate-900">
            #{order.id}
          </span>
          <time
            dateTime={order.createdAt}
            className="mt-1 block text-xs text-slate-600 md:hidden"
          >
            {orderDate.format(placedAt)}
          </time>
        </th>

        {isAdmin && (
          <td className="px-4 py-4">
            <p className="font-medium text-slate-900">
              {order.buyer?.name ?? "Deleted account"}
            </p>
            {order.buyer?.email && (
              <p className="break-all text-xs text-slate-600">
                {order.buyer.email}
              </p>
            )}
          </td>
        )}

        <td className="hidden whitespace-nowrap px-4 py-4 md:table-cell">
          <time dateTime={order.createdAt}>
            <span className="block text-slate-900">
              {orderDate.format(placedAt)}
            </span>
            <span className="text-xs text-slate-600">
              {orderTime.format(placedAt)}
            </span>
          </time>
        </td>

        <td className="hidden px-4 py-4 text-right tabular-nums sm:table-cell">
          {itemCount}
        </td>

        <td className="whitespace-nowrap px-2 py-4 text-right font-semibold tabular-nums sm:px-4">
          {formatPrice(order.subtotalInPaise)}
        </td>

        <td className="px-2 py-4 text-right sm:px-5">
          <Button
            type="button"
            variant={expanded ? "secondary" : "outline"}
            size="sm"
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={`${expanded ? "Hide" : "View"} items for order ${order.id}`}
            onClick={() => setExpanded((previous) => !previous)}
          >
            {expanded ? "Hide items" : "View items"}
          </Button>
        </td>
      </tr>

      <tr id={detailsId} hidden={!expanded}>
        <td
          colSpan={isAdmin ? 6 : 5}
          className="border-b bg-slate-50 px-3 py-4 sm:px-5"
        >
          <ul
            aria-label={`Items in order ${order.id}`}
            className="divide-y divide-slate-200 rounded-lg border bg-white px-4"
          >
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="break-words font-medium text-slate-900">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {item.quantity} × {formatPrice(item.priceInPaise)}
                  </p>
                </div>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatPrice(item.quantity * item.priceInPaise)}
                </span>
              </li>
            ))}
          </ul>
        </td>
      </tr>
    </>
  );
}

export default function MyOrdersPage() {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const session = useCurrentUser();
  const userId = session.data?.id ?? session.data?._id;
  const ordersQuery = useMyOrders(userId, page);
  const role = session.data?.role;
  const isAdmin = role === "admin";

  function goToPage(nextPage) {
    const next = new URLSearchParams(params);

    if (nextPage === 1) {
      next.delete("page");
    } else {
      next.set("page", String(nextPage));
    }

    setParams(next);
  }

  if (session.isPending) {
    return <p role="status">Checking session…</p>;
  }

  if (session.isError || !userId) {
    return <p role="alert">Unable to identify the current user.</p>;
  }

  if (ordersQuery.isPending) {
    return <p role="status">Loading your orders…</p>;
  }

  if (ordersQuery.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Unable to load your orders.</p>
        <Button
          variant="outline"
          disabled={ordersQuery.isFetching}
          onClick={() => ordersQuery.refetch()}
        >
          {ordersQuery.isFetching ? "Retrying…" : "Retry"}
        </Button>
      </div>
    );
  }

  const { orders, pagination } = ordersQuery.data;
  const { total, totalPages, limit } = pagination;
  const firstOrder = (page - 1) * limit + 1;
  const lastOrder = firstOrder + orders.length - 1;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-5">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">
          {isAdmin ? "All orders" : "My orders"}
        </h1>

        {!isAdmin && (
          <Link
            to="/dashboard/marketplace"
            className="text-sm font-medium text-indigo-700 underline-offset-4 hover:underline"
          >
            Browse marketplace
          </Link>
        )}
      </header>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <p className="font-medium text-slate-800">
              {total === 0
                ? "You haven’t placed an order yet."
                : "No orders on this page."}
            </p>
            {total > 0 && (
              <Button variant="outline" onClick={() => goToPage(1)}>
                Back to first page
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Your order history</caption>

              <thead className="border-b bg-slate-50 text-xs font-medium text-slate-600">
                <tr>
                  <th scope="col" className="px-3 py-3 sm:px-5">
                    Order ID
                  </th>
                  {isAdmin && (
                    <th scope="col" className="px-4 py-3">
                      Buyer
                    </th>
                  )}
                  <th scope="col" className="hidden px-4 py-3 md:table-cell">
                    Placed on
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-3 text-right sm:table-cell"
                  >
                    Items
                  </th>
                  <th scope="col" className="px-2 py-3 text-right sm:px-4">
                    Subtotal
                  </th>
                  <th scope="col" className="px-2 py-3 text-right sm:px-5">
                    <span className="sr-only">Order details</span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <OrderRow key={order.id} order={order} isAdmin={isAdmin} />
                ))}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
            <p className="text-sm text-slate-600">
              {firstOrder}–{lastOrder} of {total}{" "}
              {total === 1 ? "order" : "orders"}
            </p>

            {totalPages > 1 && (
              <nav aria-label="Order history pagination" className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  Next
                </Button>
              </nav>
            )}
          </footer>
        </Card>
      )}
    </section>
  );
}
