import { env } from "./env";
import { formatInr } from "./pricing";

export function buildWhatsAppUrl(orderNumber: string, phoneNumber: string, messagePreview: string) {
  const number = (phoneNumber || env.DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(messagePreview)}`;
}

export function formatWhatsAppOrder(orderNumber: string, customerName: string, lines: string[], totalPaise: number) {
  return [
    "Hello designsbySURO!",
    `Order: ${orderNumber}`,
    `Customer: ${customerName}`,
    "",
    ...lines,
    "",
    `Total: ₹${(totalPaise / 100).toFixed(0)}`,
  ].join("\n");
}

export async function sendWhatsAppTemplate(phone: string, templateName: string, parameters: string[]) {
  if (!env.WHATSAPP_CLOUD_API_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) return;
  await fetch(`https://graph.facebook.com/v22.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_CLOUD_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template: {
        name: templateName,
        language: { code: "en" },
        components: [{ type: "body", parameters: parameters.map((text) => ({ type: "text", text })) }],
      },
    }),
  });
}

export type NewOrderWhatsAppMessage = {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    title: string;
    spec: string;
    quantity: number;
    lineTotalPaise: number;
  }>;
  totalPaise: number;
  paymentReference: string;
};

export function formatNewOrderWhatsAppMessage(order: NewOrderWhatsAppMessage) {
  const address = [
    order.address.line1,
    order.address.line2,
    order.address.city,
    order.address.state,
    order.address.pincode,
  ].filter(Boolean).join(", ");
  const items = order.items.map((item) =>
    `${item.quantity} × ${item.title} (${item.spec}) — ${formatInr(item.lineTotalPaise)}`,
  );

  return [
    "New UPI order — verify payment before processing",
    `Order: ${order.orderNumber}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Address: ${address}`,
    "Items:",
    ...items,
    `Total: ${formatInr(order.totalPaise)}`,
    `UPI reference: ${order.paymentReference}`,
    "Payment status: awaiting manual verification",
  ].join("\n");
}

export async function sendNewOrderWhatsAppTemplate(order: NewOrderWhatsAppMessage) {
  if (!env.WHATSAPP_CLOUD_API_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    return { sent: false as const, reason: "WhatsApp Cloud API credentials are not configured" };
  }
  if (!env.WHATSAPP_ORDER_TEMPLATE) {
    return { sent: false as const, reason: "An approved WhatsApp order template is not configured" };
  }

  const recipient = env.ORDER_NOTIFICATION_WHATSAPP.replace(/\D/g, "");
  const to = recipient.length === 10 ? `91${recipient}` : recipient;
  const address = [
    order.address.line1,
    order.address.line2,
    order.address.city,
    order.address.state,
    order.address.pincode,
  ].filter(Boolean).join(", ");
  const items = order.items.map((item) =>
    `${item.quantity} × ${item.title} (${item.spec})`,
  ).join("; ");
  const parameters = [
    order.orderNumber,
    order.customerName,
    order.customerPhone,
    items,
    address,
    formatInr(order.totalPaise),
    order.paymentReference,
  ];

  const response = await fetch(`https://graph.facebook.com/v22.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_CLOUD_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: env.WHATSAPP_ORDER_TEMPLATE,
        language: { code: env.WHATSAPP_ORDER_TEMPLATE_LANGUAGE },
        components: [{
          type: "body",
          parameters: parameters.map((text) => ({ type: "text", text })),
        }],
      },
    }),
  });

  if (!response.ok) {
    console.error("WhatsApp order notification rejected", { status: response.status });
    return { sent: false as const, reason: "WhatsApp rejected the order notification" };
  }
  return { sent: true as const };
}
