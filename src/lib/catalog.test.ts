import assert from "node:assert/strict";
import test from "node:test";
import { getProductFormats, getVariantFormat, type CatalogProduct } from "./catalog";
import { createProductVariantDefinitions } from "./product-variants";

test("combined designs expose only formats with variants", () => {
  const product = {
    productType: "BOTH",
    variants: [
      { format: "WALL_POSTER" },
      { format: "GRAPHIC_TEE" },
      { format: "GRAPHIC_TEE" },
    ] as Array<{ format: "WALL_POSTER" | "GRAPHIC_TEE" }>,
  } satisfies Pick<CatalogProduct, "productType"> & { variants: Array<{ format: "WALL_POSTER" | "GRAPHIC_TEE" }> };

  assert.deepEqual(getProductFormats(product), ["WALL_POSTER", "GRAPHIC_TEE"]);
});

test("legacy single-format variants inherit their product format", () => {
  assert.equal(getVariantFormat(null, "WALL_POSTER"), "WALL_POSTER");
  assert.equal(getVariantFormat("GRAPHIC_TEE", "BOTH"), "GRAPHIC_TEE");
  assert.equal(getVariantFormat(null, "BOTH"), null);
});

test("combined product variant definitions include poster finishes and tee sizes and colours", () => {
  const variants = createProductVariantDefinitions("TEST", "BOTH");
  const posters = variants.filter((variant) => variant.format === "WALL_POSTER");
  const tees = variants.filter((variant) => variant.format === "GRAPHIC_TEE");

  assert.equal(posters.length, 2);
  assert.deepEqual(posters.map((variant) => variant.pricePaise), [9900, 18000]);
  assert.equal(tees.length, 15);
  assert.deepEqual([...new Set(tees.map((variant) => variant.size))], ["S", "M", "L", "XL", "XXL"]);
  assert.deepEqual([...new Set(tees.map((variant) => variant.colorName))], ["Jet Black", "Off-White", "Washed Charcoal"]);
});
