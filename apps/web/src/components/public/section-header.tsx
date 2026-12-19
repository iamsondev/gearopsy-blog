import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  href?: string;
  linkLabel?: string;
  headingId?: string;
}

export function SectionHeader({
  title,
  href,
  linkLabel = "View all",
  headingId,
}: SectionHeaderProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b pb-3">
      <h2 id={headingId} className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 text-sm font-medium text-primary hover:underline"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
