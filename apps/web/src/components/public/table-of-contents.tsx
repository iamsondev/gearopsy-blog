"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export function TableOfContents() {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const article = document.querySelector("[data-article-body]");
    if (!article) return;

    const elements = Array.from(article.querySelectorAll("h2, h3"));
    const items: TocItem[] = elements
      .filter((el) => el.id)
      .map((el) => ({
        id: el.id,
        text: el.textContent?.trim() || "",
        level: el.tagName === "H2" ? 2 : 3,
      }));

    setHeadings(items);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-lg border bg-card p-4">
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-sm font-semibold lg:pointer-events-none"
      >
        <span>On this page</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform lg:hidden",
            mobileOpen && "rotate-180"
          )}
        />
      </button>

      <ul
        className={cn(
          "mt-3 space-y-2 text-sm",
          mobileOpen ? "block" : "hidden lg:block"
        )}
      >
        {headings.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
            <a
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block transition-colors hover:text-blue-600 dark:hover:text-blue-400",
                activeId === item.id
                  ? "font-medium text-blue-600 dark:text-blue-400"
                  : "text-muted-foreground"
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
