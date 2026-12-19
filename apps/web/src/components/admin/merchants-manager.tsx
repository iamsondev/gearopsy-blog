"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EntityStatus } from "@repo/db";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createMerchantAction,
  deleteMerchantAction,
} from "@/app/(admin)/admin/actions/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/slug";

export interface MerchantRow {
  id: string;
  name: string;
  slug: string;
  domain: string;
  status: EntityStatus;
  linkCount: number;
}

export function MerchantsManager({ items }: { items: MerchantRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [domain, setDomain] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  function handleCreate(e: React.FormEvent): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMerchantAction({
        name,
        slug,
        domain,
        status: EntityStatus.ACTIVE,
      });
      if (!res.success) {
        toast.error(res.error || "Failed to create merchant.");
        return;
      }
      setName("");
      setSlug("");
      setDomain("");
      setSlugTouched(false);
      toast.success("Merchant created.");
      router.refresh();
    });
  }

  function handleDelete(item: MerchantRow): void {
    startTransition(async () => {
      const res = await deleteMerchantAction(item.id);
      if (!res.success) {
        toast.error(res.error || "Cannot delete merchant.");
        return;
      }
      toast.success("Merchant deleted.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>New Merchant</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="m-name">Name</Label>
              <Input
                id="m-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                placeholder="Amazon"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-slug">Slug</Label>
              <Input
                id="m-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-domain">Domain</Label>
              <Input
                id="m-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="amazon.com"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Saving..." : "Create Merchant"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Merchants ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No merchants yet.</p>
          ) : (
            <div className="divide-y">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{item.name}</p>
                      <Badge variant="outline">{item.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {item.domain} · {item.linkCount} link
                      {item.linkCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isPending || item.linkCount > 0}
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
