import { env } from "./env";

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
