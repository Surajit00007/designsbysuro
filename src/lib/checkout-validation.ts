import { z } from "zod";

export const indianPhoneSchema = z.string()
  .trim()
  .transform((value) => value.replace(/\D/g, ""))
  .refine((value) => {
    const nationalNumber = value.length === 12 && value.startsWith("91") ? value.slice(2) : value;
    return /^[6-9]\d{9}$/.test(nationalNumber);
  }, "Enter a valid 10-digit Indian mobile number")
  .transform((value) => {
    const nationalNumber = value.length === 12 && value.startsWith("91") ? value.slice(2) : value;
    return `+91${nationalNumber}`;
  });

export const upiCheckoutSchema = z.object({
  items: z.array(z.object({
    variantId: z.string().uuid(),
    quantity: z.number().int().min(1).max(50),
  })).min(1).max(20),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: indianPhoneSchema,
  shippingAddress: z.object({
    line1: z.string().trim().min(4).max(200),
    line2: z.string().trim().max(200).optional().default(""),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian PIN code"),
  }),
  acceptNoRefunds: z.literal(true),
}).superRefine((data, context) => {
  const variantIds = data.items.map((item) => item.variantId);
  if (new Set(variantIds).size !== variantIds.length) {
    context.addIssue({
      code: "custom",
      path: ["items"],
      message: "Remove duplicate variants from the cart",
    });
  }
});

export const upiConfirmationSchema = z.object({
  orderId: z.string().uuid(),
  confirmationToken: z.string().min(40).max(64),
  paymentReference: z.string().trim().regex(/^[A-Za-z0-9-]{8,40}$/, "Enter the UPI transaction reference from your receipt"),
});
