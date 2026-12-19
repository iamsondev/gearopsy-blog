import { PostStatus, PostType } from "@repo/db";
import { z } from "zod";

export const faqItemSchema = z.object({
  question: z.string().trim().min(1, "Question is required."),
  answer: z.string().trim().min(1, "Answer is required."),
});

export const postFormSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters."),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required.")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase letters, numbers, and hyphens only."
      ),
    excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters."),
    content: z.string().trim().min(20, "Content must be at least 20 characters."),
    coverImageUrl: z.string().trim().optional().or(z.literal("")),
    coverImageAlt: z.string().trim().optional().or(z.literal("")),
    ogImageUrl: z.string().trim().optional().or(z.literal("")),
    featured: z.boolean().default(false),
    status: z.nativeEnum(PostStatus),
    type: z.nativeEnum(PostType),
    keyTakeaway: z
      .string()
      .trim()
      .min(10, "Quick answer (key takeaway) must be at least 10 characters."),
    faq: z.array(faqItemSchema).default([]),
    seoTitle: z.string().trim().max(70, "SEO title should be 70 characters or fewer.").optional().or(z.literal("")),
    seoDescription: z
      .string()
      .trim()
      .max(170, "SEO description should be 170 characters or fewer.")
      .optional()
      .or(z.literal("")),
    categoryId: z.string().min(1, "Category is required."),
    tagIds: z.array(z.string()).default([]),
    publishedAt: z.string().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.coverImageUrl && !data.coverImageAlt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Alt text is required when a cover image is attached.",
        path: ["coverImageAlt"],
      });
    }
  });

export type PostFormValues = z.infer<typeof postFormSchema>;

export const taxonomySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens only."
    ),
  description: z.string().trim().optional().or(z.literal("")),
});

export type TaxonomyFormValues = z.infer<typeof taxonomySchema>;
