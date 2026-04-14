import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Bo hoa tuoi",
    slug: "bo-hoa-tuoi",
    description: "Tinh te cho sinh nhat, ky niem va tang nguoi thuong",
    image: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Lang hoa khai truong",
    slug: "lang-hoa-khai-truong",
    description: "Thiet ke lon, noi bat, giao dung gio cho su kien",
    image: "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Hoa cuoi",
    slug: "hoa-cuoi",
    description: "Tong mau trang nha, sang trong cho ngay trong dai",
    image: "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?auto=format&fit=crop&w=900&q=80"
  }
];

const products = [
  {
    slug: "ban-giao-huong-sac",
    name: "Ban giao Huong Sac",
    price: 890000,
    originalPrice: 990000,
    rating: 4.9,
    sold: 126,
    stock: 30,
    occasions: "khai-truong",
    badge: "Ban chay",
    shortDescription: "Ban giao hong mon, dong tien va hoa hong tong vang do.",
    description: "Mau ban giao mang tong mau ruc ro, hop mung khai truong va chuc mung su kien lon. Thiet ke hai tang, bo cuc day dan va de nhin.",
    image: "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=900&q=80",
    categorySlug: "lang-hoa-khai-truong",
    isFeatured: true,
    isBestSeller: true
  },
  {
    slug: "bo-hong-kem-ngot",
    name: "Bo Hong Kem Ngot",
    price: 650000,
    originalPrice: 720000,
    rating: 4.8,
    sold: 210,
    stock: 42,
    occasions: "sinh-nhat,20-10",
    badge: "Yeu thich",
    shortDescription: "Hoa hong pastel, baby va eucalyptus nhe nhang.",
    description: "Bo hoa tong kem hong cho sinh nhat va ky niem. Duoc goi giay han quoc, phu hop tang ban gai, vo hoac dong nghiep nu.",
    image: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=900&q=80",
    categorySlug: "bo-hoa-tuoi",
    isFeatured: true,
    isBestSeller: true
  },
  {
    slug: "bo-mat-troi-rang-ro",
    name: "Bo Mat Troi Rang Ro",
    price: 540000,
    rating: 4.7,
    sold: 98,
    stock: 50,
    occasions: "sinh-nhat,khai-truong",
    badge: "Noi bat",
    shortDescription: "Hoa huong duong va cam chanh tao nang luong tich cuc.",
    description: "Phu hop cho nhung dip chuc mung, khai truong mini va tang nguoi than. Tong mau vang giup khong gian them tuoi moi.",
    image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=900&q=80",
    categorySlug: "bo-hoa-tuoi",
    isFeatured: true,
    isBestSeller: false
  },
  {
    slug: "hoa-cuoi-trang-ngoc",
    name: "Hoa Cuoi Trang Ngoc",
    price: 1250000,
    originalPrice: 1380000,
    rating: 5,
    sold: 64,
    stock: 12,
    occasions: "cuoi-hoi",
    badge: "Cao cap",
    shortDescription: "Bo hoa cuoi tulip, hong trang va lan ho diep mini.",
    description: "Mau hoa cuoi sang trong cho co dau yeu phong cach hien dai. Form hoa gon, tay cam thanh lich, len hinh dep.",
    image: "https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?auto=format&fit=crop&w=900&q=80",
    categorySlug: "hoa-cuoi",
    isFeatured: true,
    isBestSeller: true
  },
  {
    slug: "hop-hoa-mong-mo",
    name: "Hop Hoa Mong Mo",
    price: 790000,
    originalPrice: 860000,
    rating: 4.9,
    sold: 154,
    stock: 26,
    occasions: "sinh-nhat,20-10,cuoi-hoi",
    badge: "Moi",
    shortDescription: "Hop hoa premium tong hong nude va kem, kem ribbon lua.",
    description: "Phu hop gui tang sinh nhat, ky niem va ngay phu nu. Hop hoa co the kem thiep viet tay va giao nhanh trong noi thanh.",
    image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80",
    categorySlug: "bo-hoa-tuoi",
    isFeatured: false,
    isBestSeller: true
  }
];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  for (const category of categories) {
    await prisma.category.create({ data: category });
  }

  const categoryMap = new Map(
    (await prisma.category.findMany()).map((category) => [category.slug, category.id])
  );

  for (const product of products) {
    const { categorySlug, ...rest } = product;
    await prisma.product.create({
      data: {
        ...rest,
        categoryId: categoryMap.get(categorySlug)
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
