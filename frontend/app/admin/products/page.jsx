import { AdminNav } from "@/components/AdminNav";
import { AdminProductsClient } from "@/components/AdminProductsClient";
import { getAdminProducts, getCategories } from "@/lib/api";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAdminProducts().catch(() => []),
    getCategories().catch(() => [])
  ]);

  return (
    <main className="section">
      <div className="container">
        <div className="pill">Admin</div>
        <h1 className="section-title">CRUD san pham</h1>
        <AdminNav />
        <AdminProductsClient initialProducts={products} categories={categories} />
      </div>
    </main>
  );
}
