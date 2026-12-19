"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AffiliateLinkStatus } from "@repo/db";
import { RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  checkAffiliateLinkAction,
  createAffiliateLinkAction,
  deleteAffiliateLinkAction,
} from "@/app/(admin)/admin/actions/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface AffiliateLinkRow {
  id: string;
  label: string;
  url: string;
  price: string | null;
  status: AffiliateLinkStatus;
  productName: string;
  merchantName: string;
}

interface SelectOption {
  id: string;
  name: string;
}

export function AffiliateLinksManager({
  links,
  products,
  merchants,
}: {
  links: AffiliateLinkRow[];
  products: SelectOption[];
  merchants: SelectOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [merchantId, setMerchantId] = useState(merchants[0]?.id ?? "");
  const [label, setLabel] = useState("Check Price");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<AffiliateLinkStatus>(
    AffiliateLinkStatus.DISABLED
  );

  function handleCreate(e: React.FormEvent): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await createAffiliateLinkAction({
        productId,
        merchantId,
        label,
        url,
        price: price ? Number(price) : null,
        status,
      });
      if (!res.success) {
        toast.error(res.error || "Failed to create affiliate link.");
        return;
      }
      setUrl("");
      setPrice("");
      toast.success("Affiliate link created.");
      router.refresh();
    });
  }

  function handleDelete(id: string): void {
    startTransition(async () => {
      const res = await deleteAffiliateLinkAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to delete link.");
        return;
      }
      toast.success("Affiliate link deleted.");
      router.refresh();
    });
  }

  function handleCheckLink(id: string): void {
    startTransition(async () => {
      const res = await checkAffiliateLinkAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to check link.");
        return;
      }
      toast.success(`Link checked: ${res.data?.status}`);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>New Affiliate Link</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="al-product">Product</Label>
              <select
                id="al-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                required
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="al-merchant">Merchant</Label>
              <select
                id="al-merchant"
                value={merchantId}
                onChange={(e) => setMerchantId(e.target.value)}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                required
              >
                {merchants.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="al-label">Label</Label>
              <Input
                id="al-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="al-url">Destination URL</Label>
              <Input
                id="al-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="al-price">Price (USD)</Label>
                <Input
                  id="al-price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="39.99"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="al-status">Status</Label>
                <select
                  id="al-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as AffiliateLinkStatus)
                  }
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                  <option value={AffiliateLinkStatus.DISABLED}>Disabled</option>
                  <option value={AffiliateLinkStatus.ACTIVE}>Active</option>
                  <option value={AffiliateLinkStatus.BROKEN}>Broken</option>
                </select>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={isPending || products.length === 0 || merchants.length === 0}
            >
              {isPending ? "Saving..." : "Create Link"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Affiliate Links ({links.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No affiliate links yet.
            </p>
          ) : (
            <div className="divide-y">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">
                        {link.productName} — {link.merchantName}
                      </p>
                      <Badge variant="outline">{link.status}</Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {link.label}
                      {link.price ? ` · $${link.price}` : ""} · {link.url}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleCheckLink(link.id)}
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                      Check link
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isPending}
                      onClick={() => handleDelete(link.id)}
                      aria-label={`Delete link for ${link.productName}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
