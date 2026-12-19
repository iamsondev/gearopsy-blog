"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "gearopsy_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [consented, setConsented] = useState(false);
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";

  useEffect(() => {
    if (!gaId) return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "accepted") {
      setConsented(true);
    } else {
      setVisible(true);
    }
  }, [gaId]);

  function accept(): void {
    window.localStorage.setItem(STORAGE_KEY, "accepted");
    setConsented(true);
    setVisible(false);
  }

  return (
    <>
      {gaId && consented && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
          </Script>
        </>
      )}

      {gaId && visible && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-4 shadow-lg"
        >
          <p className="text-xs text-muted-foreground">
            We use analytics cookies to understand which guides are most
            helpful.{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
          <Button size="sm" onClick={accept}>
            Got it
          </Button>
        </div>
      )}
    </>
  );
}
