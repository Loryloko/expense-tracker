import { useEffect, useState } from "react";
import { api } from "../../api/api";
import type { Category, Expense, ExpenseInput } from "../../types/types";
import { today } from "../../utils/format";
import CategoryForm from "../categories/CategoryForm";
import ExpenseFilters from "./ExpenseFilters";
import ExpenseForm from "./ExpenseForm";
import ExpenseTable from "./ExpenseTable";
import CategoryPieChart from "../stats/CategoryPieChart";
import MonthlyBarChart from "../stats/MonthlyBarChart";
import BudgetPanel from "../budget/BudgetPanel";
import { downloadCsv, expensesToCsv } from "../../utils/csv";

export default function ExpensesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [month, setMonth] = useState(today().slice(0, 7));
  const [filterCategory, setFilterCategory] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);

  function showError(err: unknown) {
    setError(err instanceof Error ? err.message : "Errore sconosciuto");
  }

  useEffect(() => {
    async function load() {
      const params = new URLSearchParams();
      if (month) {
        const [y, m] = month.split("-");
        params.set("year", y);
        params.set("month", String(Number(m)));
      }
      if (filterCategory) params.set("categoryId", filterCategory);

      try {
        const [cats, exps] = await Promise.all([
          api<Category[]>("/api/categories"),
          api<Expense[]>(`/api/expenses?${params}`),
        ]);
        setCategories(cats);
        setExpenses(exps);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Errore sconosciuto");
      }
    }
    load();
  }, [month, filterCategory, refresh]);

  function reload() {
    setRefresh((r) => r + 1);
  }

  async function addCategory(name: string): Promise<boolean> {
    setError("");
    try {
      await api("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      reload();
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  }

  async function saveExpense(data: ExpenseInput): Promise<boolean> {
    setError("");
    const body = JSON.stringify(data);
    try {
      if (editing === null) {
        await api("/api/expenses", { method: "POST", body });
      } else {
        await api(`/api/expenses/${editing.id}`, { method: "PUT", body });
      }
      setEditing(null);
      reload();
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  }

  async function deleteExpense(id: number) {
    setError("");
    try {
      await api(`/api/expenses/${id}`, { method: "DELETE" });
      if (editing?.id === id) setEditing(null);
      reload();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <div>
      <section className="card">
        <CategoryForm onAdd={addCategory} />
      </section>

      <section className="card">
        <ExpenseForm
          key={editing?.id ?? "new"}
          categories={categories}
          editing={editing}
          onSubmit={saveExpense}
          onCancel={() => setEditing(null)}
        />
        {error && <p className="error">{error}</p>}
      </section>

      <section className="card">
        <BudgetPanel month={month} refreshKey={refresh} />
      </section>

      <section className="card">
        <h2>Spese</h2>
        <div className="toolbar">
          <ExpenseFilters
            categories={categories}
            month={month}
            onMonthChange={setMonth}
            categoryId={filterCategory}
            onCategoryChange={setFilterCategory}
          />
          <button
            type="button"
            className="secondary"
            disabled={expenses.length === 0}
            onClick={() =>
              downloadCsv(`spese-${month || "tutti"}.csv`, expensesToCsv(expenses))
            }
          >
            Esporta CSV
          </button>
        </div>
        <ExpenseTable
          expenses={expenses}
          onEdit={setEditing}
          onDelete={deleteExpense}
        />
      </section>

      <section className="card">
        <h2>Statistiche</h2>
        <h3>Spese per categoria (secondo i filtri)</h3>
        <CategoryPieChart expenses={expenses} />
        <h3>Totale per mese</h3>
        <MonthlyBarChart
          year={month ? Number(month.slice(0, 4)) : new Date().getFullYear()}
          refreshKey={refresh}
        />
      </section>
    </div>
  );
}
