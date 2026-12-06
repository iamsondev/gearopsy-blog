import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, type FaqItem } from "@repo/db";
import { ArrowLeft } from "lucide-react";
import { requireAdminSession } from "@/lib/auth-guard";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PreviewPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPreviewPage({ params }: PreviewPageProps) {
  await requireAdminSession();
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      category: { select: { name: true } },
      author: { select: { name: true } },
      tags: { select: { id: true, name: true } },
    },
  });

  if (!post) {
    notFound();
  }

  const faqList = Array.isArray(post.faq) ? (post.faq as unknown as FaqItem[]) : [];

  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-lg border bg-background p-6">
      <div className="flex items-center justify-between border-b pb-4">
        <Button asChild variant="outline" size="sm">
          <Link href={`/admin/posts/${post.id}/edit`}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Editor
          </Link>
        </Button>
        <Badge variant="secondary">Preview ({post.status})</Badge>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{post.category.name}</span>
          <span>·</span>
          <span>{post.type.replace("_", " ")}</span>
          <span>·</span>
          <span>{post.readingTime} min read</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
        <p className="text-muted-foreground">{post.excerpt}</p>
      </header>

      <section className="rounded-md border bg-muted/40 p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Quick Answer
        </h2>
        <p className="mt-1 text-sm">{post.keyTakeaway}</p>
      </section>

      <MarkdownRenderer content={post.content} />

      {faqList.length > 0 && (
        <section className="space-y-3 border-t pt-6">
          <h2 className="text-xl font-semibold">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqList.map((item, i) => (
              <div key={i} className="rounded-md border p-3">
                <h3 className="font-medium">{item.question}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
