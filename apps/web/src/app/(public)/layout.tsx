import { PostStatus, prisma } from "@repo/db";
import { BackToTop } from "@/components/public/back-to-top";
import { CookieConsent } from "@/components/public/cookie-consent";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await prisma.category.findMany({
    where: {
      posts: {
        some: {
          status: PostStatus.PUBLISHED,
          publishedAt: { lte: new Date() },
        },
      },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader categories={categories} />
      <div id="main-content" className="flex-1">
        {children}
      </div>
      <SiteFooter categories={categories} />
      <CookieConsent />
      <BackToTop />
    </div>
  );
}
