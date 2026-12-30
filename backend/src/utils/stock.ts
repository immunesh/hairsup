import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../middleware/error.middleware';
import { assertInStock } from './shop-rules';

interface Line {
  productId: string;
  name: string;
  quantity: number;
}

// Always in the same order, so two orders at once cannot wait for each other.
const sorted = (lines: Line[]) => [...lines].sort((a, b) => a.productId.localeCompare(b.productId));

/** Takes the pieces off the shelf, or refuses the whole order. */
export const takeStock = async (tx: Prisma.TransactionClient, lines: Line[]): Promise<void> => {
  for (const line of sorted(lines)) {
    // Checked and reduced in one step: two people cannot both get the last one.
    const { count } = await tx.product.updateMany({
      where: { id: line.productId, stock: { gte: line.quantity } },
      data: { stock: { decrement: line.quantity } },
    });
    if (!count) {
      const product = await tx.product.findUnique({ where: { id: line.productId } });
      assertInStock({ name: line.name, stock: product?.stock ?? 0 }, line.quantity);
      throw new AppError('Stock has just changed. Please try again.', 409);
    }
  }
};

export const returnStock = async (tx: Prisma.TransactionClient, lines: Line[]): Promise<void> => {
  for (const line of sorted(lines)) {
    await tx.product.updateMany({
      where: { id: line.productId },
      data: { stock: { increment: line.quantity } },
    });
  }
};

/**
 * Whether this order's pieces are off the shelf. Cash on delivery takes them
 * when it is placed, an online order only once it is paid, so an abandoned
 * payment never holds a wig back.
 */
export const hasTakenStock = (order: { paymentMethod: string | null; paymentStatus: string }): boolean =>
  !order.paymentMethod || order.paymentMethod.toUpperCase() === 'COD' || order.paymentStatus === 'PAID';

/**
 * Marks an online order paid, once, and takes its stock. Returns false when it
 * was already paid: the browser and Razorpay's webhook both report a payment.
 */
export const confirmPaidOrder = (
  order: { id: string; userId: string; items: Line[] },
  paymentId: string,
  message: string
): Promise<boolean> =>
  prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: { not: 'PAID' } },
      data: { paymentStatus: 'PAID', status: 'CONFIRMED', paymentId },
    });
    if (!count) return false;

    await tx.orderTracking.create({ data: { orderId: order.id, status: 'CONFIRMED', message } });
    await tx.cartItem.deleteMany({ where: { userId: order.userId } });

    // The money is in, so the order stands even if someone else got the last
    // piece while this customer was paying. The studio sees what is short.
    const short: string[] = [];
    for (const line of sorted(order.items)) {
      const taken = await tx.product.updateMany({
        where: { id: line.productId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (taken.count) continue;
      await tx.product.updateMany({ where: { id: line.productId }, data: { stock: 0 } });
      short.push(`${line.name} x${line.quantity}`);
    }
    if (short.length) {
      const note = `Stock was short when this was paid: ${short.join(', ')}`;
      console.error(`Order ${order.id}: ${note}`);
      await tx.order.update({ where: { id: order.id }, data: { shipmentNotes: note } });
    }
    return true;
  });
