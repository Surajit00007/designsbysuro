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

export const catalog: CatalogProduct[] = [];
