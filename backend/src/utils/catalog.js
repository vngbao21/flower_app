export const defaultOccasions = [
  { slug: "sinh-nhat", label: "Sinh nhat" },
  { slug: "cuoi-hoi", label: "Cuoi hoi" },
  { slug: "khai-truong", label: "Khai truong" },
  { slug: "20-10", label: "20/10" },
  { slug: "chia-buon", label: "Chia buon" }
];

export function slugify(value = "") {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildCategoryMeta(categories) {
  return categories.map((category) => ({
    slug: category.slug,
    title: category.name,
    description: category.description,
    image: category.image
  }));
}

export function splitOccasions(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinOccasions(values) {
  return (Array.isArray(values) ? values : [])
    .map((item) => String(item).trim())
    .filter(Boolean)
    .join(",");
}

export function serializeProduct(product) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    shortDescription: product.shortDescription,
    price: product.price,
    originalPrice: product.originalPrice || 0,
    rating: product.rating,
    sold: product.sold,
    stock: product.stock,
    badge: product.badge,
    image: product.image,
    occasions: splitOccasions(product.occasions),
    isFeatured: product.isFeatured,
    isBestSeller: product.isBestSeller,
    category: product.category
      ? {
          id: product.category.id,
          slug: product.category.slug,
          name: product.category.name
        }
      : null
  };
}

export function serializeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image,
    productCount: category._count?.products ?? 0
  };
}
