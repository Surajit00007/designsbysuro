import { PrismaClient, ProductType } from "@prisma/client";

const prisma = new PrismaClient();

const posterNames = [
  "Apex Midnight GT",
  "Street Spec Coupe",
  "Turbo Silhouette",
  "Track Edition Poster",
  "Super Sport Concept I",
  "Super Sport Concept II",
];

const teeNames = [
  "Raw Contrast Study 01",
  "Monochrome Graphic 02",
  "Editorial Print 03",
  "Kinetic Type Tee 04",
  "Shadow Form 05",
  "Unfiltered Cut 06",
  "Streetwear Graphic I",
  "Streetwear Graphic II",
];

const posterImages = [
  "https://i.pinimg.com/736x/91/6c/22/916c2274ab4d45cef8ae7712b94f7462.jpg",
  "https://i.pinimg.com/736x/da/c8/7d/dac87d4eb83c86374e39f81540b77593.jpg",
  "https://i.pinimg.com/736x/2f/19/c1/2f19c18ef79e9bf571c347a4b7b63e62.jpg",
  "https://i.pinimg.com/736x/47/6d/e4/476de4b03f46d7923137fb5d9d7aff35.jpg",
  "https://i.pinimg.com/736x/9a/87/6b/9a876bbd2d06781d5c636aa206914b58.jpg",
  "https://i.pinimg.com/736x/29/a3/a7/29a3a7ff53a2571c4a16ffcad018dbcb.jpg",
];

const teeImages = [
  "https://i.pinimg.com/736x/c8/c0/25/c8c02530ebb2f21782cea7ca5e190e86.jpg",
  "https://i.pinimg.com/736x/23/e7/e3/23e7e34de07cd4b75f66581df23e71b2.jpg",
  "https://i.pinimg.com/736x/d9/b0/be/d9b0be32ca3e33b95841df2fe9cdf337.jpg",
  "https://i.pinimg.com/736x/2d/fb/03/2dfb039569406d67be340fc98f2caf06.jpg",
  "https://i.pinimg.com/736x/76/75/05/7675050e97857b37e03e41aa4a7a0b1f.jpg",
  "https://i.pinimg.com/736x/92/16/3d/92163de0e7690b9b914211d698e3247b.jpg",
  "https://i.pinimg.com/736x/07/5e/80/075e8041893a336e2a45bdeffc64c3e3.jpg",
  "https://i.pinimg.com/736x/e3/03/21/e30321c8046ef6ada610af9b65489302.jpg",
];

const teeColors = [
  { name: "Jet Black", hex: "#111111", pricePaise: 79900 },
  { name: "Off-White", hex: "#F4F4F0", pricePaise: 79900 },
  { name: "Washed Charcoal", hex: "#3A3A3E", pricePaise: 84900 },
];

async function main() {
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {},
  });

  for (let i = 0; i < posterNames.length; i++) {
    const sku = `SU-${String(i + 1).padStart(2, "0")}`;
    await prisma.product.upsert({
      where: { skuCode: sku },
      update: {},
      create: {
        skuCode: sku,
        slug: posterNames[i].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        title: posterNames[i],
        description: `${posterNames[i]} — A4 wall poster printed in high resolution.`,
        productType: ProductType.WALL_POSTER,
        tags: ["cars", "poster", "wall poster", "A4"],
        imageUrl: posterImages[i],
        aspectRatio: 0.75,
        isFeatured: i < 3,
        variants: {
          create: [
            {
              variantSku: `${sku}-A4-GLOSSY`,
              label: "Glossy 300 GSM Photopaper Print",
              size: "A4",
              finishType: "GLOSSY_300GSM",
              pricePaise: 9900,
            },
            {
              variantSku: `${sku}-A4-FRAMED`,
              label: "With Frame",
              size: "A4",
              finishType: "FRAMED_A4",
              pricePaise: 18000,
            },
          ],
        },
      },
    });
  }

  for (let i = 0; i < teeNames.length; i++) {
    const sku = `SU-${String(i + 7).padStart(2, "0")}`;
    await prisma.product.upsert({
      where: { skuCode: sku },
      update: {},
      create: {
        skuCode: sku,
        slug: teeNames[i].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        title: teeNames[i],
        description: `${teeNames[i]} — 240 GSM oversized drop-shoulder T-shirt.`,
        productType: ProductType.GRAPHIC_TEE,
        tags: ["graphic art", "t-shirt", "tee", "oversized"],
        imageUrl: teeImages[i],
        aspectRatio: 0.75,
        isFeatured: i < 4,
        variants: {
          create: ["S", "M", "L", "XL", "XXL"].flatMap((size) =>
            teeColors.map((color) => ({
              variantSku: `${sku}-${size}-${color.name.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`,
              label: "240 GSM Oversized Drop-Shoulder T-Shirt",
              size,
              colorName: color.name,
              colorHex: color.hex,
              finishType: "DTF_240GSM",
              pricePaise: color.pricePaise,
            })),
          ),
        },
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
