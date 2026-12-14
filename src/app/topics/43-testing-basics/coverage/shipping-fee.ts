/** The code under test: a shipping fee with three decisions. */
export function shippingFee(total: number, express: boolean): number {
  if (total <= 0) throw new Error('Empty order');
  let fee = total >= 3000 ? 0 : 500;
  if (express) fee += 800;
  return fee;
}
