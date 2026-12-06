import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/posts";
import { siteConfig } from "@/lib/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  const title = post?.title || siteConfig.name;
  const category = post?.category.name || siteConfig.tagline;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#f8fafc",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            color: "#60a5fa",
            fontWeight: 600,
          }}
        >
          <span>{category.toUpperCase()}</span>
          <span>{siteConfig.name}</span>
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.2,
            maxWidth: "95%",
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          {siteConfig.tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
