import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { verifyRazorpayWebhook } from "./razorpay";

test("Razorpay HMAC accepts valid signatures", () => {
  const body = JSON.stringify({ event: "payment.captured" });
  const secret = "test-webhook-secret";
  const signature = crypto.createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(verifyRazorpayWebhook(body, signature, secret), true);
});

test("Razorpay HMAC rejects tampered payload or signature", () => {
  const secret = "test-webhook-secret";
  const body = JSON.stringify({ event: "payment.captured" });
  const signature = crypto.createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(verifyRazorpayWebhook(`${body}tampered`, signature, secret), false);
  assert.equal(verifyRazorpayWebhook(body, "0".repeat(64), secret), false);
});
