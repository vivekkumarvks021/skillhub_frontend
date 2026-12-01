import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export default function OrderConfirmation({ order }) {
  if (!order?.id) {
    return (
      <section className="mx-auto max-w-2xl space-y-3">
        <p role="alert">Unable to display the order confirmation.</p>
        <Link
          to="/dashboard/orders"
          className="font-medium text-indigo-700 hover:underline"
        >
          Check my orders
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Order placed</h1>

      <Card>
        <CardContent className="space-y-5">
          <p role="status" className="font-medium text-emerald-700">
            Your order has been placed successfully.
          </p>

          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-slate-600">Order ID</dt>
              <dd className="break-all font-medium">{order.id}</dd>
            </div>

            <div>
              <dt className="text-sm text-slate-600">Subtotal</dt>
              <dd className="text-xl font-semibold">
                {currency.format(order.subtotalInPaise / 100)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-5">
            <Link
              to="/dashboard/orders"
              className="font-medium text-indigo-700 hover:underline"
            >
              View my orders
            </Link>
            <Link
              to="/dashboard/marketplace"
              className="font-medium text-indigo-700 hover:underline"
            >
              Continue shopping
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
