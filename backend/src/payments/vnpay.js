import crypto from "crypto";

function formatDate(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function sortParams(params) {
  return Object.keys(params)
    .sort()
    .reduce((result, key) => {
      result[key] = params[key];
      return result;
    }, {});
}

function signParams(params, secret) {
  const sorted = sortParams(params);
  const query = Object.entries(sorted)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");

  const secureHash = crypto.createHmac("sha512", secret).update(Buffer.from(query, "utf-8")).digest("hex");
  return { query, secureHash };
}

export function createVnpayPaymentUrl({ order, ipAddress }) {
  const tmnCode = process.env.VNPAY_TMN_CODE;
  const hashSecret = process.env.VNPAY_HASH_SECRET;
  const baseUrl = process.env.VNPAY_URL;
  const returnUrl = process.env.VNPAY_RETURN_URL;

  if (!tmnCode || !hashSecret || !baseUrl || !returnUrl) {
    throw new Error("VNPay config is missing");
  }

  const params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: order.code,
    vnp_OrderInfo: `Thanh toan don hoa ${order.code}`,
    vnp_OrderType: "other",
    vnp_Amount: order.total * 100,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddress || "127.0.0.1",
    vnp_CreateDate: formatDate(new Date())
  };

  const { query, secureHash } = signParams(params, hashSecret);
  return `${baseUrl}?${query}&vnp_SecureHash=${secureHash}`;
}

export function verifyVnpayResponse(query) {
  const hashSecret = process.env.VNPAY_HASH_SECRET;
  if (!hashSecret) {
    return false;
  }

  const params = { ...query };
  const secureHash = params.vnp_SecureHash;
  delete params.vnp_SecureHash;
  delete params.vnp_SecureHashType;
  const { secureHash: calculatedHash } = signParams(params, hashSecret);
  return secureHash === calculatedHash;
}
