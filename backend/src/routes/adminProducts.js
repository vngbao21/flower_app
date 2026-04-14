import express from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { joinOccasions, serializeProduct, slugify } from "../utils/catalog.js";

const router = express.Router();

router.get("/", asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" }
  });

  res.json(products.map(serializeProduct));
}));

router.post("/", asyncHandler(async (req, res) => {
  const payload = req.body ?? {};
  if (!payload.name || !payload.categoryId || !payload.price || !payload.image || !payload.description) {
    res.status(400).json({ message: "Missing required product fields" });
    return;
  }

  const product = await prisma.product.create({
    data: {
      name: payload.name,
      slug: slugify(payload.name),
      description: payload.description,
      shortDescription: payload.shortDescription || "",
      price: Number(payload.price),
      originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null,
      rating: payload.rating ? Number(payload.rating) : 5,
      sold: payload.sold ? Number(payload.sold) : 0,
      stock: payload.stock ? Number(payload.stock) : 0,
      badge: payload.badge || "",
      image: payload.image,
      occasions: joinOccasions(payload.occasions),
      isFeatured: Boolean(payload.isFeatured),
      isBestSeller: Boolean(payload.isBestSeller),
      categoryId: payload.categoryId
    },
    include: { category: true }
  });

  res.status(201).json(serializeProduct(product));
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const payload = req.body ?? {};
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      ...(payload.name ? { name: payload.name, slug: slugify(payload.name) } : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(payload.shortDescription !== undefined ? { shortDescription: payload.shortDescription } : {}),
      ...(payload.price !== undefined ? { price: Number(payload.price) } : {}),
      ...(payload.originalPrice !== undefined ? { originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null } : {}),
      ...(payload.rating !== undefined ? { rating: Number(payload.rating) } : {}),
      ...(payload.sold !== undefined ? { sold: Number(payload.sold) } : {}),
      ...(payload.stock !== undefined ? { stock: Number(payload.stock) } : {}),
      ...(payload.badge !== undefined ? { badge: payload.badge } : {}),
      ...(payload.image !== undefined ? { image: payload.image } : {}),
      ...(payload.occasions !== undefined ? { occasions: joinOccasions(payload.occasions) } : {}),
      ...(payload.isFeatured !== undefined ? { isFeatured: Boolean(payload.isFeatured) } : {}),
      ...(payload.isBestSeller !== undefined ? { isBestSeller: Boolean(payload.isBestSeller) } : {}),
      ...(payload.categoryId ? { categoryId: payload.categoryId } : {})
    },
    include: { category: true }
  }).catch(() => null);

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  res.json(serializeProduct(product));
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const inUse = await prisma.orderItem.findFirst({
    where: { productId: req.params.id }
  });

  if (inUse) {
    res.status(400).json({ message: "Product already exists in orders" });
    return;
  }

  const deleted = await prisma.product.delete({ where: { id: req.params.id } }).catch(() => null);
  if (!deleted) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  res.status(204).send();
}));

export default router;
