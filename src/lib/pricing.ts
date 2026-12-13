export const POSTER_GLOSSY_PAISE = 9900;
export const POSTER_FRAMED_PAISE = 18000;
export const TEE_BLACK_PAISE = 79900;
export const TEE_OFF_WHITE_PAISE = 79900;
export const TEE_CHARCOAL_PAISE = 84900;
export const FREE_SHIPPING_THRESHOLD_PAISE = 49900;
export const FLAT_SHIPPING_PAISE = 5900;

export type ShippingInput = {
  subtotalPaise: number;
  freeShippingThreshold?: number;
  flatShippingFee?: number;
};

export function formatInr(paise: number): string {
  return `INR ${(paise / 100).toLocaleString("en-IN", {
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  })}`;
}

export function calculateShipping({
  subtotalPaise,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD_PAISE,
  flatShippingFee = FLAT_SHIPPING_PAISE,
}: ShippingInput): number {
  if (subtotalPaise === 0) return 0;
  if (subtotalPaise >= freeShippingThreshold) return 0;
  return flatShippingFee;
}

export function calculateCartTotal(subtotalPaise: number, shippingOverrides?: {
  freeShippingThreshold?: number;
  flatShippingFee?: number;
}) {
  const shippingPaise = calculateShipping({
    subtotalPaise,
    ...shippingOverrides,
  });
  return { subtotalPaise, shippingPaise, totalPaise: subtotalPaise + shippingPaise };
}
