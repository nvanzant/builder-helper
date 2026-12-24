// The rule the app runs. It is a pure function: same input, same answer, no
// database, clock or network. That is what makes it possible to check fully.
export const start = { access: false, refunded: false, receipts: 0 };

export function next(order, event) {
  if (event === "refund") return { ...order, access: false, refunded: true };
  if (event === "paid" && !order.refunded && !order.access)
    return { ...order, access: true, receipts: order.receipts + 1 };
  // A wrong amount, a repeat or a payment message after a refund changes nothing.
  return order;
}
export const events = ["paid", "wrong-amount", "refund"];
