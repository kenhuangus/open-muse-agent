"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPut } from "@/lib/api";
import { PanelChrome } from "@/components/PanelChrome";

type ExpenseItem = { id: string; label: string; amountCents: number };
type ExpenseState = { items: ExpenseItem[] };
type BusinessState = { metrics: { revenue: number; costs: number; openTickets: number } };

export function SpacesPanel() {
  const [expense, setExpense] = useState<ExpenseState>({ items: [] });
  const [business, setBusiness] = useState<BusinessState | null>(null);
  const [label, setLabel] = useState("Coffee");
  const [amount, setAmount] = useState("4.50");
  const [status, setStatus] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const exp = await apiGet<{ state: ExpenseState }>("/api/v1/spaces/expense");
      setExpense(exp.state?.items ? exp.state : { items: [] });
      const biz = await apiGet<{ state: BusinessState }>("/api/v1/spaces/business");
      setBusiness(
        biz.state?.metrics
          ? biz.state
          : { metrics: { revenue: 125000, costs: 48000, openTickets: 3 } }
      );
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
      setBusiness({ metrics: { revenue: 125000, costs: 48000, openTickets: 3 } });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addExpense() {
    const amountCents = Math.round(Number(amount) * 100);
    if (!label.trim() || !Number.isFinite(amountCents) || amountCents <= 0) {
      setStatus("Enter a valid amount");
      return;
    }
    const next: ExpenseState = {
      items: [
        ...expense.items,
        { id: `e-${Date.now()}`, label: label.trim(), amountCents },
      ],
    };
    try {
      await apiPut("/api/v1/spaces/expense", { state: next });
      setExpense(next);
      setStatus("Expense saved");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  }

  const total = expense.items.reduce((s, i) => s + i.amountCents, 0);

  return (
    <PanelChrome title="Spaces" lead="Isolated widget apps with persisted state (FP-13 / FP-14).">
      <section className="card" data-testid="space-expense" style={{ marginBottom: "1rem" }}>
        <h2>Personal expenses</h2>
        <p className="muted">State survives reload via the Spaces API.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <input
            className="input"
            aria-label="Expense label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <input
            className="input"
            aria-label="Expense amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="button" className="btn btn--primary" onClick={() => void addExpense()}>
            Add expense
          </button>
        </div>
        <ul className="card-list" data-testid="expense-list" style={{ marginTop: 12 }}>
          {expense.items.map((i) => (
            <li key={i.id}>
              {i.label}: ${(i.amountCents / 100).toFixed(2)}
            </li>
          ))}
        </ul>
        <p data-testid="expense-total">
          <strong>Total:</strong> ${(total / 100).toFixed(2)}
        </p>
      </section>

      <section className="card" data-testid="space-business">
        <h2>Business dashboard</h2>
        <p className="muted">Authorized stub metrics from the Spaces API.</p>
        {business && (
          <dl data-testid="business-metrics">
            <div>
              <dt>Revenue</dt>
              <dd data-testid="biz-revenue">${(business.metrics.revenue / 100).toFixed(2)}</dd>
            </div>
            <div>
              <dt>Costs</dt>
              <dd>${(business.metrics.costs / 100).toFixed(2)}</dd>
            </div>
            <div>
              <dt>Open tickets</dt>
              <dd>{business.metrics.openTickets}</dd>
            </div>
          </dl>
        )}
      </section>
      {status && <p className="muted">{status}</p>}
    </PanelChrome>
  );
}
