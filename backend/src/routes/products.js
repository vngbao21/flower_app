import express from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { buildCategoryMeta, defaultOccasions, serializeProduct, splitOccasions } from "../utils/catalog.js";

const router = express.Router();

router.get("/", asyncHandler(async (req, res) => {
  const { occasion, minPrice, maxPrice, search, category } = req.query;
  const where = {
    ...(occasion ? { occasions: { contains: String(occasion) } } : {}),
    ...(category ? { category: { slug: String(category) } } : {}),
    ...(minPrice || maxPrice
      ? {
          price: {
            ...(minPrice ? { gte: Number(minPrice) } : {}),
            ...(maxPrice ? { lte: Number(maxPrice) } : {})
          }
        }
      : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: String(search) } },
            { description: { contains: String(search) } }
          ]
        }
      : {})
  };

  const [items, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: [{ isBestSeller: "desc" }, { createdAt: "desc" }]
    }),
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: "asc" }
    })
  ]);

  res.json({
    items: items.map(serializeProduct),
    meta: {
      total: items.length,
      occasions: defaultOccasions,
      categories: categories.map((category) => ({
        id: category.id,
        slug: category.slug,
        label: category.name,
        count: category._count.products
      })),
      featuredCategories: buildCategoryMeta(categories)
    }
  });
}));

router.get("/featured", asyncHandler(async (_req, res) => {
  const items = await prisma.product.findMany({
    where: { OR: [{ isFeatured: true }, { isBestSeller: true }] },
    include: { category: true },
    take: 4,
    orderBy: [{ isBestSeller: "desc" }, { sold: "desc" }]
  });

  res.json(items.map(serializeProduct));
}));

router.get("/:slug", asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: { category: true }
  });

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const related = await prisma.product.findMany({
    where: { id: { not: product.id } },
    include: { category: true },
    take: 12
  });

  const productOccasions = splitOccasions(product.occasions);
  const filteredRelated = related
    .filter((item) => {
      if (item.categoryId === product.categoryId) {
        return true;
      }

      const itemOccasions = splitOccasions(item.occasions);
      return itemOccasions.some((occasion) => productOccasions.includes(occasion));
    })
    .slice(0, 3);

  res.json({
    product: serializeProduct(product),
    related: filteredRelated.map(serializeProduct)
  });
}));

export default router;
