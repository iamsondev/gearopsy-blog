"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createCategoryAction,
  createTagAction,
  deleteCategoryAction,
  deleteTagAction,
} from "@/app/(admin)/admin/actions/taxonomy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/slug";

export interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  postCount: number;
}

interface TaxonomyManagerProps {
  kind: "category" | "tag";
  items: TaxonomyItem[];
}

export function TaxonomyManager({ kind, items }: TaxonomyManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const label = kind === "category" ? "Category" : "Tag";

  function handleCreate(e: React.FormEvent): void {
    e.preventDefault();
    startTransition(async () => {
      const payload = { name, slug, description };
      const res =
        kind === "category"
          ? await createCategoryAction(payload)
          : await createTagAction(payload);

      if (!res.success) {
        toast.error(res.error || `Failed to create ${kind}.`);
        return;
      }

      setName("");
      setSlug("");
      setDescription("");
      setSlugTouched(false);
      toast.success(`${label} created.`);
      router.refresh();
    });
  }

  function handleDelete(item: TaxonomyItem): void {
    startTransition(async () => {
      const res =
        kind === "category"
          ? await deleteCategoryAction(item.id)
          : await deleteTagAction(item.id);

      if (!res.success) {
        toast.error(res.error || `Cannot delete ${kind}.`);
        return;
      }

      toast.success(`${label} deleted.`);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>New {label}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tax-name">Name</Label>
              <Input
                id="tax-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) {
                    setSlug(slugify(e.target.value));
                  }
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax-slug">Slug</Label>
              <Input
                id="tax-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                required
              />
            </div>
            {kind === "category" && (
              <div className="space-y-2">
                <Label htmlFor="tax-desc">Description</Label>
                <Input
                  id="tax-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Saving..." : `Create ${label}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>
            {kind === "category" ? "Categories" : "Tags"} ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No items yet.</p>
          ) : (
            <div className="divide-y">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      /{item.slug} · {item.postCount} post
                      {item.postCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isPending || item.postCount > 0}
                    title={
                      item.postCount > 0
                        ? "Cannot delete while in use"
                        : `Delete ${item.name}`
                    }
                    onClick={() => handleDelete(item)}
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
