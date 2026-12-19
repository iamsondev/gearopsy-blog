import { Methodology } from "@repo/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface ComparisonTableItem {
  id: string;
  highlight: string | null;
  product: {
    id: string;
    name: string;
    brand: string;
    bestFor: string | null;
    methodology: Methodology;
    verdict: string | null;
    pros: string[];
    cons: string[];
  };
}

export function ComparisonTable({ items }: { items: ComparisonTableItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No products added to this comparison yet.
      </p>
    );
  }

  return (
    <>
      {/* Desktop HTML Table */}
      <div className="hidden overflow-x-auto rounded-lg border md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-4 py-3 font-semibold">Best For</th>
              <th className="px-4 py-3 font-semibold">Methodology</th>
              <th className="px-4 py-3 font-semibold">Key Verdict</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium">
                  <div>
                    {item.product.brand} {item.product.name}
                  </div>
                  {item.highlight && (
                    <Badge variant="secondary" className="mt-1">
                      {item.highlight}
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {item.product.bestFor || "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline">
                    {item.product.methodology === Methodology.HANDS_ON
                      ? "Hands-on tested"
                      : "Research-based"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {item.product.verdict || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-4 md:hidden">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  {item.product.methodology === Methodology.HANDS_ON
                    ? "Hands-on tested"
                    : "Research-based"}
                </Badge>
                {item.highlight && (
                  <Badge variant="secondary">{item.highlight}</Badge>
                )}
              </div>
              <CardTitle className="text-lg">
                {item.product.brand} {item.product.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {item.product.bestFor && (
                <p>
                  <strong className="text-foreground">Best for:</strong>{" "}
                  {item.product.bestFor}
                </p>
              )}
              {item.product.verdict && (
                <p>
                  <strong className="text-foreground">Verdict:</strong>{" "}
                  {item.product.verdict}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
