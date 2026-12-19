"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { SearchPostResult } from "@/lib/search";
import { cn } from "@/lib/utils";

interface SearchBoxProps {
  defaultValue?: string;
  placeholder?: string;
  compact?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function SearchBox({
  defaultValue = "",
  placeholder = "Search...",
  compact = false,
  onNavigate,
  className,
}: SearchBoxProps) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<SearchPostResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { results: SearchPostResult[] };
          setResults(data.results);
          setIsOpen(true);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent): void {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = query.trim();
  const showDropdown = isOpen && trimmed.length >= 2;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <form
        action="/search"
        method="GET"
        role="search"
        onSubmit={() => {
          setIsOpen(false);
          onNavigate?.();
        }}
      >
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (trimmed.length >= 2) setIsOpen(true);
            }}
            placeholder={placeholder}
            aria-label="Search articles"
            className={cn("pl-8 pr-8", compact ? "h-9 w-44 lg:w-56" : "h-10")}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setIsOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 text-muted-foreground hover:text-foreground"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <X className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </form>

      <div aria-live="polite" className="sr-only">
        {isLoading
          ? "Searching..."
          : trimmed.length >= 2
            ? `${results.length} results for ${trimmed}`
            : ""}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-md border bg-popover p-1.5 shadow-md">
          {isLoading ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              Searching...
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              No results for &ldquo;{trimmed}&rdquo;
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    onClick={() => {
                      setIsOpen(false);
                      onNavigate?.();
                    }}
                    className="block rounded-sm px-3 py-2 text-sm hover:bg-muted"
                  >
                    <p className="font-medium leading-snug">{post.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {post.category.name} · {post.readingTime} min read
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
