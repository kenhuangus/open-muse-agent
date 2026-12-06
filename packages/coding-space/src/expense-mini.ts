export type ExpenseItem = { id: string; label: string; amountCents: number };

export function totalCents(items: ExpenseItem[]): number {
  return items.reduce((sum, i) => sum + i.amountCents, 0);
}

export function addExpense(
  items: ExpenseItem[],
  label: string,
  amountCents: number
): ExpenseItem[] {
  return [...items, { id: `e-${items.length + 1}`, label, amountCents }];
}
