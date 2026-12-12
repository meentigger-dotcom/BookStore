import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import AdminCategoriesList from "@/components/admin/AdminCategoriesList";

export const metadata = { title: "หมวดหมู่ | CSbooks Admin" };

export default async function AdminCategoriesPage() {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/login?next=/admin/categories");

  return <AdminCategoriesList />;
}
