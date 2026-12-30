import { AppError } from '../middleware/error.middleware';

// Rules about money and stock, in one place so the bag, the checkout and the
// admin panel cannot disagree.

export const parseQuantity = (value: unknown): number => {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError('Quantity must be a whole number of 1 or more', 400);
  }
  return value;
};

export const assertInStock = (product: { name: string; stock: number }, quantity: number): void => {
  if (product.stock >= quantity) return;
  throw new AppError(
    product.stock > 0
      ? `Only ${product.stock} of "${product.name}" left in stock`
      : `"${product.name}" is out of stock`,
    400
  );
};

interface CouponRules {
  type: string;
  value: number;
  minOrder: number | null;
  maxDiscount: number | null;
  expiresAt: Date | null;
}

/** What the coupon takes off this subtotal. Refuses one that does not apply. */
export const couponDiscount = (coupon: CouponRules, subtotal: number): number => {
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    throw new AppError('Coupon expired', 400);
  }
  if (coupon.minOrder && subtotal < coupon.minOrder) {
    throw new AppError(`Minimum order ₹${coupon.minOrder}`, 400);
  }

  let discount = coupon.value;
  if (coupon.type === 'PERCENTAGE') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  }
  // Never more than the bag is worth, and never an extra charge.
  return Math.min(Math.max(discount, 0), subtotal);
};

export const parseProductNumbers = (body: Record<string, unknown>) => {
  const blank = (v: unknown) => v === undefined || v === null || v === '';
  const basePrice = blank(body.basePrice) ? NaN : Number(body.basePrice);
  const salePrice = blank(body.salePrice) || Number(body.salePrice) === 0 ? null : Number(body.salePrice);
  const stock = blank(body.stock) ? NaN : Number(body.stock);

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    throw new AppError('Base price must be more than 0', 400);
  }
  if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0)) {
    throw new AppError('Sale price must be more than 0, or left empty', 400);
  }
  if (salePrice !== null && salePrice > basePrice) {
    throw new AppError('Sale price cannot be higher than the base price. Are the two swapped?', 400);
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new AppError('Stock must be a whole number, 0 or more', 400);
  }
  return { basePrice, salePrice, stock };
};
