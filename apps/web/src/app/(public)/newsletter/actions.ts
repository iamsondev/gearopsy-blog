"use server";

import { randomUUID } from "crypto";
import { prisma, SubscriberStatus } from "@repo/db";
import { z } from "zod";
import { checkLoginRateLimit, recordFailedLogin } from "@/lib/rate-limit";

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email."),
  website: z.string().optional(), // honeypot
});

const FRIENDLY_SUCCESS_MESSAGE =
  "Thanks for subscribing! You're on the list for future Gearopsy guides.";

export async function subscribeNewsletterAction(values: {
  email: string;
  website?: string;
}): Promise<{ success: boolean; message: string }> {
  const parsed = subscribeSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "Please enter a valid email.",
    };
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return { success: true, message: FRIENDLY_SUCCESS_MESSAGE };
  }

  const rateKey = `newsletter:${parsed.data.email}`;
  const rate = checkLoginRateLimit(rateKey);
  if (!rate.allowed) {
    return {
      success: false,
      message: "Too many attempts. Please try again later.",
    };
  }
  recordFailedLogin(rateKey);

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, status: true },
  });

  if (!existing) {
    await prisma.newsletterSubscriber.create({
      data: {
        email: parsed.data.email,
        status: SubscriberStatus.ACTIVE,
        unsubscribeToken: randomUUID(),
      },
    });
  } else if (existing.status === SubscriberStatus.UNSUBSCRIBED) {
    await prisma.newsletterSubscriber.update({
      where: { id: existing.id },
      data: { status: SubscriberStatus.ACTIVE },
    });
  }

  return { success: true, message: FRIENDLY_SUCCESS_MESSAGE };
}
