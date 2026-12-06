import Link from "next/link";
import { v2 as cloudinary } from "cloudinary";
import { requireAdminSession } from "@/lib/auth-guard";
import { MediaGrid, type MediaAsset } from "@/components/admin/media-grid";
import { Button } from "@/components/ui/button";

interface MediaPageProps {
  searchParams: Promise<{ cursor?: string }>;
}

interface CloudinaryResource {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  created_at: string;
}

export default async function AdminMediaPage({ searchParams }: MediaPageProps) {
  await requireAdminSession();
  const { cursor } = await searchParams;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  let assets: MediaAsset[] = [];
  let nextCursor: string | undefined;
  let configError: string | null = null;

  if (!cloudName || !apiKey || !apiSecret) {
    configError =
      "Cloudinary environment variables are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.";
  } else {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    try {
      const result = (await cloudinary.api.resources({
        type: "upload",
        prefix: "gearopsy/posts",
        max_results: 24,
        next_cursor: cursor,
      })) as {
        resources: CloudinaryResource[];
        next_cursor?: string;
      };

      assets = result.resources.map((res) => ({
        publicId: res.public_id,
        secureUrl: res.secure_url,
        width: res.width,
        height: res.height,
        createdAt: res.created_at,
      }));
      nextCursor = result.next_cursor;
    } catch {
      configError = "Failed to load media from Cloudinary.";
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Media Library</h1>
        <p className="text-sm text-muted-foreground">
          Images uploaded to <code>gearopsy/posts</code>.
        </p>
      </div>

      {configError ? (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {configError}
        </div>
      ) : (
        <>
          <MediaGrid assets={assets} />
          <div className="flex items-center justify-end gap-2">
            {cursor && (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/media">Back to first page</Link>
              </Button>
            )}
            {nextCursor && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/media?cursor=${encodeURIComponent(nextCursor)}`}>
                  Next page
                </Link>
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
