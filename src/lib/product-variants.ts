import {
  POSTER_FRAMED_PAISE,
  POSTER_GLOSSY_PAISE,
  TEE_BLACK_PAISE,
  TEE_CHARCOAL_PAISE,
  TEE_OFF_WHITE_PAISE,
} from "@/lib/pricing";
import type { CatalogProductType, ProductFormat } from "@/lib/catalog";

type ProductVariantDefinition = {
  variantSku: string;
  label: string;
  size: string;
  colorName: string | null;
  colorHex: string | null;
  format: ProductFormat;
  finishType: string;
  pricePaise: number;
};

const teeColors = [
  { name: "Jet Black", hex: "#111111", pricePaise: TEE_BLACK_PAISE },
  { name: "Off-White", hex: "#F4F4F0", pricePaise: TEE_OFF_WHITE_PAISE },
  { name: "Washed Charcoal", hex: "#3A3A3E", pricePaise: TEE_CHARCOAL_PAISE },
];

export function createProductVariantDefinitions(skuCode: string, productType: CatalogProductType): ProductVariantDefinition[] {
  const formats: ProductFormat[] = productType === "BOTH"
    ? ["WALL_POSTER", "GRAPHIC_TEE"]
    : [productType];
  const variants: ProductVariantDefinition[] = [];

  for (const format of formats) {
    if (format === "WALL_POSTER") {
      variants.push(
        {
          variantSku: `${skuCode}-A4-GLOSSY`,
          label: "Glossy 300 GSM Photopaper Print",
          size: "A4",
          colorName: null,
          colorHex: null,
          format,
          finishType: "GLOSSY_300GSM",
          pricePaise: POSTER_GLOSSY_PAISE,
        },
        {
          variantSku: `${skuCode}-A4-FRAMED`,
          label: "With Frame",
          size: "A4",
          colorName: null,
          colorHex: null,
          format,
          finishType: "FRAMED_A4",
          pricePaise: POSTER_FRAMED_PAISE,
        },
      );
      continue;
    }

    for (const size of ["S", "M", "L", "XL", "XXL"]) {
      for (const color of teeColors) {
        variants.push({
          variantSku: `${skuCode}-${size}-${color.name.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`,
          label: "240 GSM Oversized Drop-Shoulder T-Shirt",
          size,
          colorName: color.name,
          colorHex: color.hex,
          format,
          finishType: "DTF_240GSM",
          pricePaise: color.pricePaise,
        });
      }
    }
  }

  return variants;
}
