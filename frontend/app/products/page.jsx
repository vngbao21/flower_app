import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/api";

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (params.occasion) query.set("occasion", params.occasion);
  if (params.category) query.set("category", params.category);
  if (params.minPrice) query.set("minPrice", params.minPrice);
  if (params.maxPrice) query.set("maxPrice", params.maxPrice);

  const response = await getProducts(query.toString() ? `?${query.toString()}` : "");

  return (
    <main className="section">
      <div className="container">
        <div className="pill">Danh muc</div>
        <h1 className="section-title">Loc hoa theo dip va ngan sach</h1>
        <form className="surface-card" style={{ padding: 22, marginBottom: 28, display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: 14 }}>
          <select name="category" defaultValue={params.category || ""}>
            <option value="">Tat ca danh muc</option>
            {response.meta.categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.label}
              </option>
            ))}
          </select>
          <select name="occasion" defaultValue={params.occasion || ""}>
            <option value="">Tat ca dip</option>
            {response.meta.occasions.map((occasion) => (
              <option key={occasion.slug} value={occasion.slug}>
                {occasion.label}
              </option>
            ))}
          </select>
          <input type="number" name="minPrice" placeholder="Gia tu" defaultValue={params.minPrice || ""} />
          <input type="number" name="maxPrice" placeholder="Gia den" defaultValue={params.maxPrice || ""} />
          <button className="button" type="submit">
            Loc
          </button>
        </form>
        <div className="card-grid">
          {response.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
