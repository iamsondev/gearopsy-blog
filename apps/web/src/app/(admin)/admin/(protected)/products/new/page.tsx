import { requireAdminSession } from "@/lib/auth-guard";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  await requireAdminSession();
  return <ProductForm mode="create" />;
}
