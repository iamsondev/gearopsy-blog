import {
  AffiliateLinkStatus,
  EntityStatus,
  Methodology,
} from "@repo/db";
import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const merchantSchema = z.object({
  name: z.string().trim().min(2, "Merchant name is required."),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
  domain: z.string().trim().min(3, "Domain is required."),
  status: z.nativeEnum(EntityStatus).default(EntityStatus.ACTIVE),
});

export type MerchantFormValues = z.infer<typeof merchantSchema>;

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is required."),
    slug: z
      .string()
      .trim()
      .min(2)
      .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
    brand: z.string().trim().min(1, "Brand is required."),
    imageUrl: z.string().trim().optional().or(z.literal("")),
    imageAlt: z.string().trim().optional().or(z.literal("")),
    summary: z.string().trim().min(10, "Summary must be at least 10 characters."),
    verdict: z.string().trim().optional().or(z.literal("")),
    specs: z.record(z.string(), z.string()).optional(),
    pros: z.array(z.string().trim().min(1)).default([]),
    cons: z.array(z.string().trim().min(1)).default([]),
    bestFor: z.string().trim().optional().or(z.literal("")),
    methodology: z.nativeEnum(Methodology).default(Methodology.RESEARCH),
    lastVerifiedAt: z.string().optional().or(z.literal("")),
    status: z.nativeEnum(EntityStatus).default(EntityStatus.ACTIVE),
  })
  .superRefine((data, ctx) => {
    if (data.imageUrl && !data.imageAlt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Alt text is required when a product image is set.",
        path: ["imageAlt"],
      });
    }
  });

export type ProductFormValues = z.infer<typeof productSchema>;

export const affiliateLinkSchema = z.object({
  productId: z.string().min(1, "Product is required."),
  merchantId: z.string().min(1, "Merchant is required."),
  url: z.string().trim().url("Must be a valid URL."),
  label: z.string().trim().min(2, "Label is required."),
  price: z.coerce.number().positive().optional().nullable(),
  priceVerifiedAt: z.string().optional().or(z.literal("")),
  status: z
    .nativeEnum(AffiliateLinkStatus)
    .default(AffiliateLinkStatus.DISABLED),
});

export type AffiliateLinkFormValues = z.infer<typeof affiliateLinkSchema>;

export const comparisonSchema = z.object({
  title: z.string().trim().min(3, "Title is required."),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens."),
  description: z.string().trim().optional().or(z.literal("")),
  status: z.nativeEnum(EntityStatus).default(EntityStatus.ACTIVE),
});

export type ComparisonFormValues = z.infer<typeof comparisonSchema>;
