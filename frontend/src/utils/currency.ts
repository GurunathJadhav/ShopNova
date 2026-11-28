/**
 * Formats a numeric amount in Indian Rupees (INR), e.g. `₹280.00`.
 */
export function formatINR(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
