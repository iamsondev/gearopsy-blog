"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { subscribeNewsletterAction } from "@/app/(public)/newsletter/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await subscribeNewsletterAction({ email, website });
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      setEmail("");
      toast.success(res.message);
    });
  }

  return (
    <div className="space-y-2">
      <form
        onSubmit={handleSubmit}
        className={compact ? "flex gap-2" : "flex flex-col gap-2 sm:flex-row"}
      >
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email address for newsletter"
          required
          className="h-9"
        />
        <Button type="submit" size="sm" className="h-9 shrink-0" disabled={isPending}>
          {isPending ? "Joining..." : "Subscribe"}
        </Button>
      </form>
      <p className="text-xs text-muted-foreground">
        Occasional buying guides and smart home updates. No spam.{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
