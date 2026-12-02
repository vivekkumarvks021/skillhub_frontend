import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAdminTopProducts } from "@/hooks/useAdminTopProducts";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const count = new Intl.NumberFormat("en-IN");

export default function TopProductsTable() {
  const {
    data: products,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAdminTopProducts();

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-950">
          Top-selling products
        </h2>
        <p className="text-sm text-slate-600">
          Top 5 by units ordered · All time
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {isPending && <p role="status">Loading top products…</p>}

        {isError && (
          <div className="space-y-2">
            <p role="alert">Unable to refresh top-selling products.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              {isFetching ? "Retrying…" : "Retry"}
            </Button>
          </div>
        )}

        {products?.length === 0 && (
          <p className="text-sm text-slate-600">
            Products will appear here after the first order is placed.
          </p>
        )}

        {products?.length > 0 && (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Top-selling products ranked by units ordered
              </caption>

              <thead className="border-b bg-slate-50 text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Units ordered
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Order value
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {products.map((product) => (
                  <tr key={product.productId}>
                    <th
                      scope="row"
                      className="break-words px-4 py-3 font-medium text-slate-950"
                    >
                      {product.name}
                    </th>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {count.format(product.unitsOrdered)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                      {currency.format(product.orderValueInPaise / 100)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
