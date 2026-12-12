import assert from "node:assert/strict";
import test from "node:test";
import { upiCheckoutSchema, upiConfirmationSchema } from "./checkout-validation";

const validCheckout = {
  items: [{ variantId: "8035717c-d7e7-4374-89bb-2efc223b7217", quantity: 1 }],
  customerName: "Suro",
  customerPhone: "98765 43210",
  shippingAddress: {
    line1: "12 Example Road",
    line2: "",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
  },
  acceptNoRefunds: true,
};

test("UPI checkout normalizes a valid Indian mobile number", () => {
  const result = upiCheckoutSchema.safeParse(validCheckout);
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.customerPhone, "+919876543210");
  const internationalFormat = upiCheckoutSchema.safeParse({
    ...validCheckout,
    customerPhone: "+91 98765-43210",
  });
  assert.equal(internationalFormat.success, true);
  if (internationalFormat.success) assert.equal(internationalFormat.data.customerPhone, "+919876543210");
});

test("UPI checkout rejects invalid phone numbers and PIN codes", () => {
  assert.equal(upiCheckoutSchema.safeParse({
    ...validCheckout,
    customerPhone: "12345",
  }).success, false);
  assert.equal(upiCheckoutSchema.safeParse({
    ...validCheckout,
    shippingAddress: { ...validCheckout.shippingAddress, pincode: "000000" },
  }).success, false);
  assert.equal(upiCheckoutSchema.safeParse({
    ...validCheckout,
    acceptNoRefunds: false,
  }).success, false);
});

test("UPI payment confirmation requires a receipt reference", () => {
  const result = upiConfirmationSchema.safeParse({
    orderId: "8035717c-d7e7-4374-89bb-2efc223b7217",
    confirmationToken: "a".repeat(64),
    paymentReference: "123456789012",
  });
  assert.equal(result.success, true);
  assert.equal(upiConfirmationSchema.safeParse({
    orderId: "8035717c-d7e7-4374-89bb-2efc223b7217",
    confirmationToken: "a".repeat(64),
    paymentReference: "paid",
  }).success, false);
});
