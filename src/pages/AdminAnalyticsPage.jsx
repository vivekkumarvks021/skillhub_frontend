import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminAnalyticsSummary } from "@/hooks/useAdminAnalyticsSummary";
import OrderTrendChart from "@/components/admin/OrderTrendChart";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import TopProductsTable from "@/components/admin/TopProductsTable";

const number = new Intl.NumberFormat("en-IN");
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const metrics = [
  { key: "totalUsers", label: "Total users" },
  { key: "totalProducts", label: "Total products" },
  { key: "totalOrders", label: "Total orders" },
  { key: "totalOrderValueInPaise", label: "Total order value" },
];

export default function AdminAnalyticsPage() {
  const { data, isPending, isError, isFetching, refetch } =
    useAdminAnalyticsSummary();
  const queryClient = useQueryClient();
  const analyticsKey = ["admin", "analytics"];
  const isRefreshing = useIsFetching({ queryKey: analyticsKey }) > 0;

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">All-time totals</p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={isRefreshing}
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: analyticsKey })
          }
        >
          {isRefreshing ? "Loading…" : "Refresh"}
        </Button>
      </header>

      {isPending && <p role="status">Loading analytics…</p>}

      {isError && (
        <p role="alert" className="rounded-md border p-3 text-sm text-red-700">
          Unable to load the latest totals. Select Refresh to try again.
        </p>
      )}

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ key, label }) => (
            <Card key={key}>
              <CardContent>
                <dl className="space-y-2">
                  <dt className="text-sm font-medium text-slate-600">
                    {label}
                  </dt>
                  <dd className="text-3xl font-semibold tracking-tight tabular-nums">
                    {key === "totalOrderValueInPaise"
                      ? currency.format(data[key] / 100)
                      : number.format(data[key])}
                  </dd>
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <OrderTrendChart />
      <TopProductsTable />
    </section>
  );
}
