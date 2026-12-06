"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface MediaAsset {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  createdAt: string;
}

interface MediaGridProps {
  assets: MediaAsset[];
}

export function MediaGrid({ assets }: MediaGridProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function copyText(text: string, key: string, label: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      toast.error("Failed to copy to clipboard.");
    }
  }

  if (assets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No images uploaded to gearopsy/posts yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {assets.map((asset) => {
        const urlKey = `url-${asset.publicId}`;
        const mdKey = `md-${asset.publicId}`;
        const markdown = `![${asset.publicId.split("/").pop() || "image"}](${asset.secureUrl})`;

        return (
          <Card key={asset.publicId} className="overflow-hidden">
            <div className="aspect-video w-full overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset.secureUrl}
                alt={asset.publicId}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <CardContent className="space-y-2 p-3">
              <p className="truncate text-xs font-medium text-foreground">
                {asset.publicId}
              </p>
              <p className="text-xs text-muted-foreground">
                {asset.width} × {asset.height}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() =>
                    void copyText(asset.secureUrl, urlKey, "Image URL")
                  }
                >
                  {copiedKey === urlKey ? (
                    <Check className="mr-1 h-3 w-3" />
                  ) : (
                    <Copy className="mr-1 h-3 w-3" />
                  )}
                  Copy URL
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() =>
                    void copyText(markdown, mdKey, "Markdown")
                  }
                >
                  {copiedKey === mdKey ? (
                    <Check className="mr-1 h-3 w-3" />
                  ) : (
                    <Copy className="mr-1 h-3 w-3" />
                  )}
                  Markdown
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
