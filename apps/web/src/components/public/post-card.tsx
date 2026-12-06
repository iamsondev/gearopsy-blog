import Image from "next/image";
import Link from "next/link";
import type { PublicPost } from "@/lib/posts";
import { HoverCardMotion } from "@/components/motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface PostCardProps {
  post: PublicPost;
}

export function PostCard({ post }: PostCardProps) {
  const displayDate = post.publishedAt
    ? post.publishedAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <HoverCardMotion className="h-full">
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      {post.coverImageUrl && (
        <Link
          href={`/blog/${post.slug}`}
          className="relative aspect-[16/9] w-full overflow-hidden bg-muted"
        >
          <Image
            src={post.coverImageUrl}
            alt={post.coverImageAlt || post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      )}
      <CardHeader className="space-y-2 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Link href={`/category/${post.category.slug}`}>
            <Badge variant="secondary" className="hover:bg-secondary/80">
              {post.category.name}
            </Badge>
          </Link>
          <span className="text-xs text-muted-foreground">
            {post.readingTime} min read
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug tracking-tight text-slate-900 dark:text-slate-50">
          <Link
            href={`/blog/${post.slug}`}
            className="hover:text-blue-600 dark:hover:text-blue-400"
          >
            {post.title}
          </Link>
        </h3>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-0">
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {post.excerpt}
        </p>
        {displayDate && (
          <time
            dateTime={post.publishedAt?.toISOString()}
            className="text-xs text-muted-foreground"
          >
            {displayDate}
          </time>
        )}
      </CardContent>
    </Card>
    </HoverCardMotion>
  );
}
