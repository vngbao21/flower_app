import crypto from "crypto";

export async function createMomoPayment({ order }) {
  const partnerCode = process.env.MOMO_PARTNER_CODE;
  const accessKey = process.env.MOMO_ACCESS_KEY;
  const secretKey = process.env.MOMO_SECRET_KEY;
  const endpoint = process.env.MOMO_ENDPOINT;
  const redirectUrl = process.env.MOMO_REDIRECT_URL;
  const ipnUrl = process.env.MOMO_IPN_URL;

  if (!partnerCode || !accessKey || !secretKey || !endpoint || !redirectUrl || !ipnUrl) {
    throw new Error("MoMo config is missing");
  }

  const requestId = `${order.code}-${Date.now()}`;
  const orderInfo = `Thanh toan don hoa ${order.code}`;
  const extraData = Buffer.from(JSON.stringify({ orderId: order.id, code: order.code })).toString("base64");
  const rawSignature =
    `accessKey=${accessKey}&amount=${order.total}&extraData=${extraData}` +
    `&ipnUrl=${ipnUrl}&orderId=${order.code}&orderInfo=${orderInfo}` +
    `&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}` +
    `&requestId=${requestId}&requestType=captureWallet`;
  const signature = crypto.createHmac("sha256", secretKey).update(rawSignature).digest("hex");

  const payload = {
    partnerCode,
    partnerName: "Fleur Maison",
    storeId: "FleurMaisonStore",
    requestId,
    amount: order.total,
    orderId: order.code,
    orderInfo,
    redirectUrl,
    ipnUrl,
    lang: "vi",
    requestType: "captureWallet",
    autoCapture: true,
    extraData,
    orderGroupId: "",
    signature
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok || data.resultCode !== 0) {
    throw new Error(data.message || "MoMo create payment failed");
  }

  return {
    paymentUrl: data.payUrl || data.deeplink || data.shortLink,
    providerRef: data.requestId
  };
}

export function verifyMomoSignature(payload = {}) {
  const secretKey = process.env.MOMO_SECRET_KEY;
  const accessKey = process.env.MOMO_ACCESS_KEY;
  if (!secretKey || !accessKey || !payload.signature) {
    return false;
  }

  const rawSignature =
    `accessKey=${accessKey}&amount=${payload.amount}&extraData=${payload.extraData || ""}` +
    `&message=${payload.message}&orderId=${payload.orderId}&orderInfo=${payload.orderInfo}` +
    `&orderType=${payload.orderType || ""}&partnerCode=${payload.partnerCode}` +
    `&payType=${payload.payType || ""}&requestId=${payload.requestId}` +
    `&responseTime=${payload.responseTime}&resultCode=${payload.resultCode}&transId=${payload.transId}`;

  const signature = crypto.createHmac("sha256", secretKey).update(rawSignature).digest("hex");
  return signature === payload.signature;
}
