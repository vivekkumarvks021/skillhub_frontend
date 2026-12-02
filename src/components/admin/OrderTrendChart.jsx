import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAdminOrderTrend } from "@/hooks/useAdminOrderTrend";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export default function OrderTrendChart() {
  const {
    data: days,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAdminOrderTrend();

  const maxOrders = Math.max(1, ...(days ?? []).map((day) => day.orderCount));

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">Daily orders</h2>
        <p className="text-sm text-slate-600">
          Order count and value · Last 7 days · IST
        </p>
      </CardHeader>

      <CardContent>
        {isPending && <p role="status">Loading order trend…</p>}

        {isError && (
          <div className="space-y-2">
            <p role="alert">Unable to refresh the order trend.</p>
            <Button
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              {isFetching ? "Retrying…" : "Retry"}
            </Button>
          </div>
        )}

        {days && (
          <div className="overflow-x-auto">
            <ul
              aria-label="Orders by date"
              className="grid min-w-[32rem] grid-cols-7 gap-2 pt-4"
            >
              {days.map(({ date, orderCount, orderValueInPaise }) => (
                <li key={date} className="min-w-0 text-center">
                  <span className="sr-only">
                    {orderCount} {orderCount === 1 ? "order" : "orders"} on{" "}
                  </span>

                  <div
                    aria-hidden="true"
                    className="flex h-36 items-end justify-center border-b border-slate-300"
                  >
                    <div
                      className="relative w-7 rounded-t bg-indigo-600 sm:w-10"
                      style={{ height: `${(orderCount / maxOrders) * 100}%` }}
                    >
                      <span className="absolute inset-x-0 bottom-full pb-1 text-xs font-semibold tabular-nums text-slate-800">
                        {orderCount}
                      </span>
                    </div>
                  </div>

                  <time
                    dateTime={date}
                    className="mt-2 block text-xs font-medium text-slate-800"
                  >
                    {shortDate.format(new Date(`${date}T00:00:00Z`))}
                  </time>

                  <span className="mt-1 block break-words text-xs tabular-nums text-slate-600">
                    {currency.format(orderValueInPaise / 100)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
