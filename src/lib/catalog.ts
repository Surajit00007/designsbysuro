export type CatalogVariant = {
  id: string;
  variantSku: string;
  label: string;
  size: string;
  colorName: string | null;
  colorHex: string | null;
  finishType: string;
  pricePaise: number;
  stockQty: number;
  isAvailable: boolean;
};

export type CatalogProduct = {
  id: string;
  skuCode: string;
  slug: string;
  title: string;
  description: string;
  productType: "WALL_POSTER" | "GRAPHIC_TEE";
  tags: string[];
  imageUrl: string;
  aspectRatio: number;
  isFeatured: boolean;
  variants: CatalogVariant[];
};

export const catalog: CatalogProduct[] = [
  ["Apex Midnight GT", "SU-01", "https://i.pinimg.com/736x/91/6c/22/916c2274ab4d45cef8ae7712b94f7462.jpg", "WALL_POSTER"],
  ["Street Spec Coupe", "SU-02", "https://i.pinimg.com/736x/da/c8/7d/dac87d4eb83c86374e39f81540b77593.jpg", "WALL_POSTER"],
  ["Turbo Silhouette", "SU-03", "https://i.pinimg.com/736x/2f/19/c1/2f19c18ef79e9bf571c347a4b7b63e62.jpg", "WALL_POSTER"],
  ["Track Edition Poster", "SU-04", "https://i.pinimg.com/736x/47/6d/e4/476de4b03f46d7923137fb5d9d7aff35.jpg", "WALL_POSTER"],
  ["Super Sport Concept I", "SU-05", "https://i.pinimg.com/736x/9a/87/6b/9a876bbd2d06781d5c636aa206914b58.jpg", "WALL_POSTER"],
  ["Super Sport Concept II", "SU-06", "https://i.pinimg.com/736x/29/a3/a7/29a3a7ff53a2571c4a16ffcad018dbcb.jpg", "WALL_POSTER"],
  ["Raw Contrast Study 01", "SU-07", "https://i.pinimg.com/736x/c8/c0/25/c8c02530ebb2f21782cea7ca5e190e86.jpg", "GRAPHIC_TEE"],
  ["Monochrome Graphic 02", "SU-08", "https://i.pinimg.com/736x/23/e7/e3/23e7e34de07cd4b75f66581df23e71b2.jpg", "GRAPHIC_TEE"],
  ["Editorial Print 03", "SU-09", "https://i.pinimg.com/736x/d9/b0/be/d9b0be32ca3e33b95841df2fe9cdf337.jpg", "GRAPHIC_TEE"],
  ["Kinetic Type Tee 04", "SU-10", "https://i.pinimg.com/736x/2d/fb/03/2dfb039569406d67be340fc98f2caf06.jpg", "GRAPHIC_TEE"],
  ["Shadow Form 05", "SU-11", "https://i.pinimg.com/736x/76/75/05/7675050e97857b37e03e41aa4a7a0b1f.jpg", "GRAPHIC_TEE"],
  ["Unfiltered Cut 06", "SU-12", "https://i.pinimg.com/736x/92/16/3d/92163de0e7690b9b914211d698e3247b.jpg", "GRAPHIC_TEE"],
  ["Streetwear Graphic I", "SU-13", "https://i.pinimg.com/736x/07/5e/80/075e8041893a336e2a45bdeffc64c3e3.jpg", "GRAPHIC_TEE"],
  ["Streetwear Graphic II", "SU-14", "https://i.pinimg.com/736x/e3/03/21/e30321c8046ef6ada610af9b65489302.jpg", "GRAPHIC_TEE"],
].map(([title, skuCode, imageUrl, productType], index) => {
  const posterVariants: CatalogVariant[] = [
    { id: `${skuCode}-glossy`, variantSku: `${skuCode}-A4-GLOSSY`, label: "Glossy 300 GSM Photopaper Print", size: "A4", colorName: null, colorHex: null, finishType: "GLOSSY_300GSM", pricePaise: 9900, stockQty: 100, isAvailable: true },
    { id: `${skuCode}-framed`, variantSku: `${skuCode}-A4-FRAMED`, label: "With Frame", size: "A4", colorName: null, colorHex: null, finishType: "FRAMED_A4", pricePaise: 18000, stockQty: 100, isAvailable: true },
  ];
  const sizes = ["S", "M", "L", "XL", "XXL"];
  const colors = [
    { name: "Jet Black", hex: "#111111", price: 79900 },
    { name: "Off-White", hex: "#F4F4F0", price: 79900 },
    { name: "Washed Charcoal", hex: "#3A3A3E", price: 84900 },
  ];
  const teeVariants: CatalogVariant[] = sizes.flatMap((size) =>
    colors.map((color) => ({
      id: `${skuCode}-${size}-${color.name}`,
      variantSku: `${skuCode}-${size}-${color.name.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`,
      label: "240 GSM Oversized Drop-Shoulder T-Shirt",
      size,
      colorName: color.name,
      colorHex: color.hex,
      finishType: "DTF_240GSM",
      pricePaise: color.price,
      stockQty: 100,
      isAvailable: true,
    })),
  );
  return {
    id: skuCode,
    skuCode,
    slug: String(title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: String(title),
    description: productType === "WALL_POSTER"
      ? `${String(title)} — A4 wall poster printed in high resolution.`
      : `${String(title)} — 240 GSM oversized drop-shoulder T-shirt.`,
    productType: productType as "WALL_POSTER" | "GRAPHIC_TEE",
    tags: productType === "WALL_POSTER" ? ["cars", "poster", "wall poster", "A4"] : ["graphic art", "t-shirt", "tee", "oversized"],
    imageUrl: String(imageUrl),
    aspectRatio: 0.75,
    isFeatured: index < 4,
    variants: productType === "WALL_POSTER" ? posterVariants : teeVariants,
  };
});
