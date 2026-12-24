// A believable mistake: it forgets that a payment message can arrive late.
export { start, events } from "./rule.mjs";
export function next(order, event) {
  if (event === "refund") return { ...order, access: false, refunded: true };
  if (event === "paid" && !order.access)
    return { ...order, access: true, receipts: order.receipts + 1 };
  return order;
}
