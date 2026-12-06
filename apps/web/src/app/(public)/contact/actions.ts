"use server";

import { prisma } from "@repo/db";
import { z } from "zod";
import {
  checkLoginRateLimit,
  recordFailedLogin,
} from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
  website: z.string().optional(), // honeypot
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export async function submitContactAction(
  values: ContactFormValues
): Promise<{ success: boolean; error?: string }> {
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid form submission.",
    };
  }

  // Honeypot check: silently succeed for bots
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return { success: true };
  }

  const rateKey = `contact:${parsed.data.email.toLowerCase()}`;
  const rate = checkLoginRateLimit(rateKey);
  if (!rate.allowed) {
    return {
      success: false,
      error: "Too many messages sent recently. Please try again later.",
    };
  }

  recordFailedLogin(rateKey);

  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
    },
  });

  return { success: true };
}
