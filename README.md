# Flower Store

Website ban hoa gom `frontend` (Next.js) va `backend` (Node.js/Express + Prisma + SQL Server).

## Tinh nang

- Trang chu co banner, danh muc noi bat, san pham ban chay
- Danh muc loc theo dip va gia
- Chi tiet san pham, chon so luong va dat hang
- Gio hang, checkout, chon ngay gio giao hoa
- Dat COD, chuyen khoan, MoMo, VNPay
- Ghi chu don hang va loi nhan thiep
- Trang admin quan ly don hang

## Chay du an

```bash
npm install
npm --workspace backend run db:generate
npm --workspace backend run db:push
npm --workspace backend run db:seed
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`

## Cau hinh

- Sao chep `.env.example` thanh `.env` neu can
- Cap nhat `DATABASE_URL` den SQL Server cua ban
- Dien thong tin sandbox `VNPay` va `MoMo` de thanh toan that

## Admin

- `http://localhost:3000/admin/orders`
- `http://localhost:3000/admin/products`
- `http://localhost:3000/admin/categories`
