"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EntityStatus, Methodology } from "@repo/db";
import { toast } from "sonner";
import {
  createProductAction,
  updateProductAction,
} from "@/app/(admin)/admin/actions/products";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/slug";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product";

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initialValues?: Partial<ProductFormValues>;
}

export function ProductForm({
  mode,
  productId,
  initialValues,
}: ProductFormProps) {
  const router = useRouter();
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [prosText, setProsText] = useState(
    (initialValues?.pros ?? []).join("\n")
  );
  const [consText, setConsText] = useState(
    (initialValues?.cons ?? []).join("\n")
  );

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      slug: initialValues?.slug ?? "",
      brand: initialValues?.brand ?? "",
      imageUrl: initialValues?.imageUrl ?? "",
      imageAlt: initialValues?.imageAlt ?? "",
      summary: initialValues?.summary ?? "",
      verdict: initialValues?.verdict ?? "",
      pros: initialValues?.pros ?? [],
      cons: initialValues?.cons ?? [],
      bestFor: initialValues?.bestFor ?? "",
      methodology: initialValues?.methodology ?? Methodology.RESEARCH,
      lastVerifiedAt: initialValues?.lastVerifiedAt ?? "",
      status: initialValues?.status ?? EntityStatus.ACTIVE,
    },
  });

  async function onSubmit(values: ProductFormValues): Promise<void> {
    const payload: ProductFormValues = {
      ...values,
      pros: prosText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      cons: consText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const res =
      mode === "create"
        ? await createProductAction(payload)
        : await updateProductAction(productId!, payload);

    if (!res.success) {
      toast.error(res.error || "Failed to save product.");
      return;
    }

    toast.success(mode === "create" ? "Product created." : "Product updated.");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === "create" ? "New Product" : "Edit Product"}
          </h1>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Save Product"}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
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

                <div className="grid gap-4 sm:grid-cols-2">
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
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Anker" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="bestFor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Best For</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="e.g. Ultrabooks & travel"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="summary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="verdict"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verdict</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <FormLabel>Pros (one per line)</FormLabel>
                    <Textarea
                      rows={4}
                      value={prosText}
                      onChange={(e) => setProsText(e.target.value)}
                      placeholder="Compact GaN footprint&#10;UL-listed safety"
                    />
                  </div>
                  <div className="space-y-2">
                    <FormLabel>Cons (one per line)</FormLabel>
                    <Textarea
                      rows={4}
                      value={consText}
                      onChange={(e) => setConsText(e.target.value)}
                      placeholder="No USB-C cable included"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Methodology &amp; Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="methodology"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Methodology</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                        >
                          <option value={Methodology.RESEARCH}>
                            Research-based
                          </option>
                          <option value={Methodology.HANDS_ON}>Hands-on</option>
                        </select>
                      </FormControl>
                      <FormDescription>
                        Choose &ldquo;Hands-on&rdquo; only when the product was
                        genuinely tested in person.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastVerifiedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Verified Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                          <option value={EntityStatus.ACTIVE}>Active</option>
                          <option value={EntityStatus.ARCHIVED}>Archived</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Product Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ImageUploader
                  value={form.watch("imageUrl")}
                  alt={form.watch("imageAlt") || "Product image"}
                  onUploadComplete={(result) => {
                    form.setValue("imageUrl", result.secure_url, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                  onRemove={() => {
                    form.setValue("imageUrl", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    form.setValue("imageAlt", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
                <FormField
                  control={form.control}
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image Alt Text</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Required if image is set"
                        />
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
