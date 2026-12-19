"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PostStatus, PostType } from "@repo/db";
import { Eye, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createPostAction,
  markPostReviewedAction,
  updatePostAction,
} from "@/app/(admin)/admin/actions/posts";
import { createTagAction } from "@/app/(admin)/admin/actions/taxonomy";
import { ImageUploader } from "@/components/admin/image-uploader";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { calculateReadingTime, slugify } from "@/lib/slug";
import { postFormSchema, type PostFormValues } from "@/lib/validations/post";

interface OptionItem {
  id: string;
  name: string;
  slug: string;
}

interface PostFormProps {
  mode: "create" | "edit";
  postId?: string;
  initialValues?: Partial<PostFormValues>;
  categories: OptionItem[];
  initialTags: OptionItem[];
}

export function PostForm({
  mode,
  postId,
  initialValues,
  categories,
  initialTags,
}: PostFormProps) {
  const router = useRouter();
  const [tags, setTags] = useState<OptionItem[]>(initialTags);
  const [newTagName, setNewTagName] = useState("");
  const [creatingTag, setCreatingTag] = useState(false);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      slug: initialValues?.slug ?? "",
      excerpt: initialValues?.excerpt ?? "",
      content: initialValues?.content ?? "",
      coverImageUrl: initialValues?.coverImageUrl ?? "",
      coverImageAlt: initialValues?.coverImageAlt ?? "",
      ogImageUrl: initialValues?.ogImageUrl ?? "",
      featured: initialValues?.featured ?? false,
      status: initialValues?.status ?? PostStatus.DRAFT,
      type: initialValues?.type ?? PostType.ANALYSIS,
      keyTakeaway: initialValues?.keyTakeaway ?? "",
      faq: initialValues?.faq ?? [],
      seoTitle: initialValues?.seoTitle ?? "",
      seoDescription: initialValues?.seoDescription ?? "",
      categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
      tagIds: initialValues?.tagIds ?? [],
      publishedAt: initialValues?.publishedAt ?? "",
    },
  });

  const { fields: faqFields, append: appendFaq, remove: removeFaq } =
    useFieldArray({
      control: form.control,
      name: "faq",
    });

  const contentValue = form.watch("content");
  const seoTitleValue = form.watch("seoTitle") || "";
  const seoDescValue = form.watch("seoDescription") || "";
  const selectedTagIds = form.watch("tagIds");
  const coverImageUrl = form.watch("coverImageUrl");
  const readingTime = calculateReadingTime(contentValue || "");

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent): void => {
      if (form.formState.isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [form.formState.isDirty]);

  function insertMarkdown(snippet: string): void {
    const el = textareaRef.current;
    const current = form.getValues("content");
    if (!el) {
      form.setValue("content", `${current}\n${snippet}`, { shouldDirty: true });
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = current.slice(0, start) + snippet + current.slice(end);
    form.setValue("content", next, { shouldDirty: true });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  }

  async function handleCreateTag(): Promise<void> {
    const name = newTagName.trim();
    if (!name) return;
    setCreatingTag(true);
    const res = await createTagAction({
      name,
      slug: slugify(name),
    });
    setCreatingTag(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to create tag.");
      return;
    }

    const created = res.data;
    setTags((prev) => [...prev, created]);
    form.setValue("tagIds", [...selectedTagIds, created.id], {
      shouldDirty: true,
    });
    setNewTagName("");
    toast.success(`Tag "${created.name}" created.`);
  }

  function toggleTag(tagId: string): void {
    const exists = selectedTagIds.includes(tagId);
    form.setValue(
      "tagIds",
      exists
        ? selectedTagIds.filter((id) => id !== tagId)
        : [...selectedTagIds, tagId],
      { shouldDirty: true }
    );
  }

  async function onSubmit(values: PostFormValues): Promise<void> {
    const res =
      mode === "create"
        ? await createPostAction(values)
        : await updatePostAction(postId!, values);

    if (!res.success) {
      toast.error(res.error || "Failed to save post.");
      return;
    }

    form.reset(values);
    toast.success(mode === "create" ? "Post created." : "Post updated.");

    if (mode === "create" && res.data?.id) {
      router.push(`/admin/posts/${res.data.id}/edit`);
    } else {
      router.refresh();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === "create" ? "New Post" : "Edit Post"}
            </h1>
            <Badge variant="outline">{readingTime} min read</Badge>
          </div>
          <div className="flex items-center gap-2">
            {mode === "edit" && postId && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const res = await markPostReviewedAction(postId);
                    if (!res.success) {
                      toast.error(res.error || "Failed to mark as reviewed.");
                      return;
                    }
                    toast.success("Marked as reviewed today.");
                    router.refresh();
                  }}
                >
                  Mark as reviewed
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/preview/${postId}`}>
                    <Eye className="mr-1.5 h-4 w-4" />
                    Preview
                  </Link>
                </Button>
              </>
            )}
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Post"}
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Column */}
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Core Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="e.g. 65W vs 100W GaN Chargers: Which Wattage Do You Need?"
                          onChange={(e) => {
                            field.onChange(e);
                            if (!slugTouched) {
                              form.setValue("slug", slugify(e.target.value), {
                                shouldValidate: true,
                              });
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          onChange={(e) => {
                            setSlugTouched(true);
                            field.onChange(e);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Excerpt</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="keyTakeaway"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quick Answer (Key Takeaway)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="2-3 sentence direct answer shown at the top of the article."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Split Markdown Editor */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Content (Markdown)</CardTitle>
                <div className="flex flex-wrap gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("\n## Heading\n")}
                  >
                    H2
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("\n### Subheading\n")}
                  >
                    H3
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("**bold**")}
                  >
                    Bold
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("[link text](https://)")}
                  >
                    Link
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      insertMarkdown(
                        "\n| Spec | Option A | Option B |\n| --- | --- | --- |\n| Price | $-- | $-- |\n"
                      )
                    }
                  >
                    Table
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid gap-4 lg:grid-cols-2">
                        <FormControl>
                          <Textarea
                            {...field}
                            ref={(el) => {
                              field.ref(el);
                              textareaRef.current = el;
                            }}
                            rows={18}
                            className="font-mono text-xs"
                            placeholder="Write Markdown here..."
                          />
                        </FormControl>
                        <div className="max-h-[420px] overflow-y-auto rounded-md border bg-muted/20 p-4">
                          <MarkdownRenderer
                            content={
                              contentValue || "*Live preview will appear here...*"
                            }
                          />
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* FAQ Repeater */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>FAQ (AEO / FAQPage Schema)</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendFaq({ question: "", answer: "" })}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add FAQ
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {faqFields.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No FAQ items added yet.
                  </p>
                ) : (
                  faqFields.map((item, index) => (
                    <div
                      key={item.id}
                      className="space-y-3 rounded-md border p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          FAQ #{index + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFaq(index)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                      <FormField
                        control={form.control}
                        name={`faq.${index}.question`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Question</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`faq.${index}.answer`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Answer</FormLabel>
                            <FormControl>
                              <Textarea rows={2} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Publishing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                        >
                          <option value={PostStatus.DRAFT}>Draft</option>
                          <option value={PostStatus.PUBLISHED}>Published</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content Type</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                        >
                          <option value={PostType.BUYING_GUIDE}>Buying Guide</option>
                          <option value={PostType.COMPARISON}>Comparison</option>
                          <option value={PostType.ANALYSIS}>
                            Research-based Analysis
                          </option>
                          <option value={PostType.EXPLAINER}>Explainer</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="publishedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publish Date</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="featured"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0 pt-1">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="h-4 w-4 rounded border"
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Featured (Lead Story on Home)
                      </FormLabel>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Taxonomy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <FormLabel>Tags</FormLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => {
                      const active = selectedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTag(tag.id)}
                          className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "bg-background text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {tag.name}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Input
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      placeholder="New tag..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={creatingTag || !newTagName.trim()}
                      onClick={() => void handleCreateTag()}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cover Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ImageUploader
                  value={coverImageUrl}
                  alt={form.watch("coverImageAlt") || "Cover image"}
                  onUploadComplete={(result) => {
                    form.setValue("coverImageUrl", result.secure_url, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                  onRemove={() => {
                    form.setValue("coverImageUrl", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    form.setValue("coverImageAlt", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
                <FormField
                  control={form.control}
                  name="coverImageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cover Image Alt Text</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Descriptive alt text (required if image set)"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SEO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="seoTitle"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>SEO Title</FormLabel>
                        <span className="text-xs text-muted-foreground">
                          {seoTitleValue.length}/60
                        </span>
                      </div>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="seoDescription"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>SEO Description</FormLabel>
                        <span className="text-xs text-muted-foreground">
                          {seoDescValue.length}/160
                        </span>
                      </div>
                      <FormControl>
                        <Textarea rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ogImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom OG Image URL (optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="https://res.cloudinary.com/..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
}
