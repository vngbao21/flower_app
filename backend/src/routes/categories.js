import express from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeCategory, slugify } from "../utils/catalog.js";

const router = express.Router();

router.get("/", asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: "asc" }
  });

  res.json(categories.map(serializeCategory));
}));

router.post("/", asyncHandler(async (req, res) => {
  const { name, description, image } = req.body ?? {};
  if (!name) {
    res.status(400).json({ message: "Category name is required" });
    return;
  }

  const category = await prisma.category.create({
    data: {
      name,
      slug: slugify(name),
      description: description || "",
      image: image || ""
    },
    include: { _count: { select: { products: true } } }
  });

  res.status(201).json(serializeCategory(category));
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const { name, description, image } = req.body ?? {};
  const category = await prisma.category.update({
    where: { id: req.params.id },
    data: {
      ...(name ? { name, slug: slugify(name) } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(image !== undefined ? { image } : {})
    },
    include: { _count: { select: { products: true } } }
  }).catch(() => null);

  if (!category) {
    res.status(404).json({ message: "Category not found" });
    return;
  }

  res.json(serializeCategory(category));
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { products: true } } }
  });

  if (!category) {
    res.status(404).json({ message: "Category not found" });
    return;
  }

  if (category._count.products > 0) {
    res.status(400).json({ message: "Category still has products" });
    return;
  }

  await prisma.category.delete({ where: { id: req.params.id } });
  res.status(204).send();
}));

export default router;
