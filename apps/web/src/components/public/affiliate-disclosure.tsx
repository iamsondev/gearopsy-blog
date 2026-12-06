import Link from "next/link";

export function AffiliateDisclosure() {
  if (process.env.AFFILIATE_ENABLED !== "true") {
    return null;
  }

  return (
    <aside className="rounded-md border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
      <strong>Disclosure:</strong> Gearopsy may earn a commission from links on
      this page at no extra cost to you.{" "}
      <Link href="/affiliate-disclosure" className="underline">
        Learn more
      </Link>
      .
    </aside>
  );
}
