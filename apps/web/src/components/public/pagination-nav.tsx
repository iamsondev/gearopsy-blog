import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PaginationNavProps {
  basePath: string;
  page: number;
  totalPages: number;
}

export function PaginationNav({
  basePath,
  page,
  totalPages,
}: PaginationNavProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-between border-t pt-6"
    >
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Button asChild variant="outline" size="sm">
            <Link href={`${basePath}?page=${page - 1}`}>Previous</Link>
          </Button>
        )}
        {page < totalPages && (
          <Button asChild variant="outline" size="sm">
            <Link href={`${basePath}?page=${page + 1}`}>Next</Link>
          </Button>
        )}
      </div>
    </nav>
  );
}
