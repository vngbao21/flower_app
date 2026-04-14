import express from "express";
import { nanoid } from "nanoid";
import { prisma } from "../lib/prisma.js";
import { createMomoPayment, verifyMomoSignature } from "../payments/momo.js";
import { createVnpayPaymentUrl, verifyVnpayResponse } from "../payments/vnpay.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateTotals, serializeOrder } from "../utils/orders.js";

const router = express.Router();

function mapPaymentMethod(value) {
  switch (value) {
    case "Chuyen khoan":
    case "BANK_TRANSFER":
      return "BANK_TRANSFER";
    case "MoMo":
    case "MOMO":
      return "MOMO";
    case "VNPay":
    case "VNPAY":
      return "VNPAY";
    default:
      return "COD";
  }
}

router.post("/", asyncHandler(async (req, res) => {
  const {
    customerName,
    phone,
    email,
    recipientName,
    deliveryAddress,
    deliveryDate,
    deliveryTime,
    paymentMethod,
    orderNote,
    cardMessage,
    items
  } = req.body ?? {};

  if (!customerName || !phone || !recipientName || !deliveryAddress || !deliveryDate || !deliveryTime) {
    res.status(400).json({ message: "Missing required checkout fields" });
    return;
  }

  const productIds = [...new Set((Array.isArray(items) ? items : []).map((item) => item.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const totals = calculateTotals(Array.isArray(items) ? items : [], products);

  if (!totals.items.length) {
    res.status(400).json({ message: "Cart is empty" });
    return;
  }

  const provider = mapPaymentMethod(paymentMethod);
  const order = await prisma.order.create({
    data: {
      code: `ORD-${nanoid(8).toUpperCase()}`,
      status: provider === "COD" || provider === "BANK_TRANSFER" ? "PENDING_CONFIRMATION" : "PENDING_PAYMENT",
      paymentMethod: provider,
      paymentStatus: provider === "COD" || provider === "BANK_TRANSFER" ? "UNPAID" : "PENDING",
      customerName,
      phone,
      email: email || "",
      recipientName,
      deliveryAddress,
      deliveryDate: new Date(deliveryDate),
      deliveryTime,
      orderNote: orderNote || "",
      cardMessage: cardMessage || "",
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      total: totals.total,
      items: {
        create: totals.items
      }
    },
    include: { items: true }
  });

  let paymentUrl = null;
  let providerRef = null;

  if (provider === "VNPAY") {
    paymentUrl = createVnpayPaymentUrl({ order, ipAddress: req.ip });
  }

  if (provider === "MOMO") {
    const session = await createMomoPayment({ order });
    paymentUrl = session.paymentUrl;
    providerRef = session.providerRef;
  }

  const updatedOrder =
    paymentUrl || providerRef
      ? await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentUrl: paymentUrl || undefined,
            paymentProviderRef: providerRef || undefined
          },
          include: { items: true }
        })
      : order;

  res.status(201).json({
    ...serializeOrder(updatedOrder),
    redirectTo: paymentUrl
  });
}));

router.get("/", asyncHandler(async (_req, res) => {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" }
  });

  res.json(orders.map(serializeOrder));
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id: req.params.id }, { code: req.params.id }]
    },
    include: { items: true }
  });

  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  res.json(serializeOrder(order));
}));

router.patch("/:id/status", asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body ?? {};
  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: {
      ...(status ? { status } : {}),
      ...(paymentStatus ? { paymentStatus } : {})
    },
    include: { items: true }
  }).catch(() => null);

  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  res.json(serializeOrder(order));
}));

router.get("/payment/vnpay-return", asyncHandler(async (req, res) => {
  const valid = verifyVnpayResponse(req.query);
  const code = req.query.vnp_TxnRef;
  const success = valid && req.query.vnp_ResponseCode === "00" && req.query.vnp_TransactionStatus === "00";

  if (code) {
    await prisma.order.updateMany({
      where: { code: String(code) },
      data: {
        status: success ? "PENDING_CONFIRMATION" : "FAILED_PAYMENT",
        paymentStatus: success ? "PAID" : "FAILED",
        paymentTransactionId: req.query.vnp_TransactionNo ? String(req.query.vnp_TransactionNo) : null
      }
    });
  }

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const redirectUrl = new URL(`${frontendUrl}/order-success`);
  if (code) {
    redirectUrl.searchParams.set("orderId", String(code));
  }
  redirectUrl.searchParams.set("payment", success ? "success" : "failed");
  res.redirect(redirectUrl.toString());
}));

router.get("/payment/vnpay-ipn", asyncHandler(async (req, res) => {
  const valid = verifyVnpayResponse(req.query);
  if (!valid) {
    res.json({ RspCode: "97", Message: "Invalid checksum" });
    return;
  }

  const success = req.query.vnp_ResponseCode === "00" && req.query.vnp_TransactionStatus === "00";
  await prisma.order.updateMany({
    where: { code: String(req.query.vnp_TxnRef) },
    data: {
      status: success ? "PENDING_CONFIRMATION" : "FAILED_PAYMENT",
      paymentStatus: success ? "PAID" : "FAILED",
      paymentTransactionId: req.query.vnp_TransactionNo ? String(req.query.vnp_TransactionNo) : null
    }
  });

  res.json({ RspCode: "00", Message: "Confirm Success" });
}));

router.post("/payment/momo-ipn", asyncHandler(async (req, res) => {
  const valid = verifyMomoSignature(req.body);
  if (!valid) {
    res.status(400).send();
    return;
  }

  const success = Number(req.body.resultCode) === 0;
  await prisma.order.updateMany({
    where: { code: String(req.body.orderId) },
    data: {
      status: success ? "PENDING_CONFIRMATION" : "FAILED_PAYMENT",
      paymentStatus: success ? "PAID" : "FAILED",
      paymentTransactionId: req.body.transId ? String(req.body.transId) : null
    }
  });

  res.status(204).send();
}));

export default router;
