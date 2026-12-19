import Image from "next/image";
import ReactMarkdown from "react-markdown";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn("article-prose", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: "wrap" }],
        ]}
        components={{
          a({ href, children }) {
            const isExternal =
              typeof href === "string" &&
              (href.startsWith("http://") || href.startsWith("https://"));

            return (
              <a
                href={href}
                {...(isExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {children}
              </a>
            );
          },
          table({ children }) {
            return (
              <div className="my-6 w-full overflow-x-auto rounded-md border">
                <table className="w-full border-collapse text-sm">
                  {children}
                </table>
              </div>
            );
          },
          th({ children }) {
            return (
              <th className="border-b bg-muted/60 px-4 py-2.5 text-left font-semibold">
                {children}
              </th>
            );
          },
          td({ children }) {
            return <td className="border-b px-4 py-2.5">{children}</td>;
          },
          img({ src, alt }) {
            if (!src || typeof src !== "string") return null;
            const isCloudinaryOrLocal =
              src.startsWith("/") ||
              src.startsWith("https://res.cloudinary.com/");

            return (
              <figure className="my-6">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border bg-muted">
                  {isCloudinaryOrLocal ? (
                    <Image
                      src={src}
                      alt={alt || "Article image"}
                      fill
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={src}
                      alt={alt || "Article image"}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                {alt && (
                  <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
