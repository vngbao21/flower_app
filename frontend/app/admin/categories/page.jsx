import { AdminCategoriesClient } from "@/components/AdminCategoriesClient";
import { AdminNav } from "@/components/AdminNav";
import { getCategories } from "@/lib/api";

export default async function AdminCategoriesPage() {
  const categories = await getCategories().catch(() => []);

  return (
    <main className="section">
      <div className="container">
        <div className="pill">Admin</div>
        <h1 className="section-title">CRUD danh muc</h1>
        <AdminNav />
        <AdminCategoriesClient initialCategories={categories} />
      </div>
    </main>
  );
}
