import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCartTotal,
  calculateShipping,
  POSTER_GLOSSY_PAISE,
  POSTER_FRAMED_PAISE,
  TEE_CHARCOAL_PAISE,
} from "./pricing";

test("poster variants use locked paise prices", () => {
  assert.equal(POSTER_GLOSSY_PAISE, 9900);
  assert.equal(POSTER_FRAMED_PAISE, 18000);
});

test("tee charcoal variant uses its locked paise price", () => {
  assert.equal(TEE_CHARCOAL_PAISE, 84900);
});

test("shipping is free at zero or at least 499 rupees", () => {
  assert.equal(calculateShipping({ subtotalPaise: 0 }), 0);
  assert.equal(calculateShipping({ subtotalPaise: 49900 }), 0);
  assert.equal(calculateShipping({ subtotalPaise: 49899 }), 5900);
});

test("cart total combines subtotal and shipping", () => {
  assert.deepEqual(calculateCartTotal(9900), {
    subtotalPaise: 9900,
    shippingPaise: 5900,
    totalPaise: 15800,
  });
});
