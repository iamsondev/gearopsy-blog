"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "gearopsy_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const gaEnabled = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim());

  useEffect(() => {
    if (!gaEnabled) return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setVisible(true);
    }
  }, [gaEnabled]);

  if (!gaEnabled || !visible) return null;

  function dismiss(): void {
    window.localStorage.setItem(STORAGE_KEY, "accepted");
    setVisible(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-4 shadow-lg"
    >
      <p className="text-xs text-muted-foreground">
        We use analytics cookies to understand which guides are most helpful.{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
      <Button size="sm" onClick={dismiss}>
        Got it
      </Button>
    </div>
  );
}
