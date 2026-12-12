export type CatalogVariant = {
  id: string;
  variantSku: string;
  label: string;
  size: string;
  colorName: string | null;
  colorHex: string | null;
  format: ProductFormat | null;
  finishType: string;
  pricePaise: number;
  stockQty: number;
  isAvailable: boolean;
};

export type ProductFormat = "WALL_POSTER" | "GRAPHIC_TEE";
export type CatalogProductType = ProductFormat | "BOTH";

export type CatalogProduct = {
  id: string;
  skuCode: string;
  slug: string;
  title: string;
  description: string;
  productType: CatalogProductType;
  tags: string[];
  imageUrl: string;
  aspectRatio: number;
  isFeatured: boolean;
  variants: CatalogVariant[];
};

export const catalog: CatalogProduct[] = [];

export function getVariantFormat(
  format: ProductFormat | null | undefined,
  productType: CatalogProductType,
): ProductFormat | null {
  return format ?? (productType === "BOTH" ? null : productType);
}

export function getProductFormats(product: {
  productType: CatalogProductType;
  variants: Array<{ format?: ProductFormat | null }>;
}): ProductFormat[] {
  if (product.productType !== "BOTH") return [product.productType];
  return [...new Set(product.variants
    .map((variant) => getVariantFormat(variant.format, product.productType))
    .filter((format): format is ProductFormat => format !== null))];
}
