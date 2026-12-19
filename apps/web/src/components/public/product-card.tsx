import Image from "next/image";
import { AffiliateLinkStatus, Methodology } from "@repo/db";
import { AffiliateLinkButton } from "@/components/public/affiliate-link-button";
import { ProsCons } from "@/components/public/pros-cons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface PublicProductData {
  id: string;
  name: string;
  brand: string;
  imageUrl: string | null;
  imageAlt: string | null;
  summary: string;
  verdict: string | null;
  specs: unknown;
  pros: string[];
  cons: string[];
  bestFor: string | null;
  methodology: Methodology;
  lastVerifiedAt: Date | null;
  affiliateLinks: {
    id: string;
    label: string;
    price: { toString(): string } | null;
    priceVerifiedAt: Date | null;
    status: AffiliateLinkStatus;
    merchant: { name: string };
  }[];
}

function isRecentPrice(verifiedAt: Date | null): boolean {
  if (!verifiedAt) return false;
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  return Date.now() - verifiedAt.getTime() <= thirtyDaysMs;
}

export function ProductCard({
  product,
  postId,
}: {
  product: PublicProductData;
  postId?: string;
}) {
  const affiliateEnabled = process.env.AFFILIATE_ENABLED === "true";
  const activeLinks = affiliateEnabled
    ? product.affiliateLinks.filter(
        (l) => l.status === AffiliateLinkStatus.ACTIVE
      )
    : [];

  const specsRecord =
    product.specs &&
    typeof product.specs === "object" &&
    !Array.isArray(product.specs)
      ? (product.specs as Record<string, string>)
      : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              {product.methodology === Methodology.HANDS_ON
                ? "Hands-on tested"
                : "Research-based"}
            </Badge>
            {product.bestFor && (
              <Badge variant="secondary">Best for: {product.bestFor}</Badge>
            )}
          </div>
          {product.lastVerifiedAt && (
            <span className="text-xs text-muted-foreground">
              Last verified{" "}
              {product.lastVerifiedAt.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          )}
        </div>

        <CardTitle className="text-xl">
          {product.brand} {product.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {product.imageUrl && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border bg-muted">
            <Image
              src={product.imageUrl}
              alt={product.imageAlt || `${product.brand} ${product.name}`}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain"
            />
          </div>
        )}

        <p className="text-sm leading-relaxed text-muted-foreground">
          {product.summary}
        </p>

        {product.verdict && (
          <div className="rounded-md border bg-muted/30 p-3 text-sm">
            <strong>Verdict:</strong> {product.verdict}
          </div>
        )}

        {specsRecord && Object.keys(specsRecord).length > 0 && (
          <dl className="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-2">
            {Object.entries(specsRecord).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-2 border-b pb-1 last:border-b-0">
                <dt className="font-medium text-muted-foreground">{key}</dt>
                <dd className="text-right">{String(value)}</dd>
              </div>
            ))}
          </dl>
        )}

        <ProsCons pros={product.pros} cons={product.cons} />

        {activeLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            {activeLinks.map((link) => (
              <div key={link.id} className="flex items-center gap-2">
                <AffiliateLinkButton
                  linkId={link.id}
                  label={`${link.label} (${link.merchant.name})`}
                  postId={postId}
                />
                {link.price && isRecentPrice(link.priceVerifiedAt) && (
                  <span className="text-sm font-medium">
                    ${link.price.toString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
