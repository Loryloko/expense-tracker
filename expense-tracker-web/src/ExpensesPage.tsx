import { useEffect, useState, type FormEvent } from "react";
import { api } from "./api";
import type { Category, Expense } from "./types";

const euro = (n: number) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });

// "sv-SE" restituisce la data locale nel formato AAAA-MM-GG
const today = () => new Date().toLocaleDateString("sv-SE");

export default function ExpensesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState("");

  const [newCategory, setNewCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");

  function showError(err: unknown) {
    setError(err instanceof Error ? err.message : "Errore sconosciuto");
  }

  async function load() {
    try {
      const [cats, exps] = await Promise.all([
        api<Category[]>("/api/categories"),
        api<Expense[]>("/api/expenses"),
      ]);
      setCategories(cats);
      setExpenses(exps);
    } catch (err) {
      showError(err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCategory }),
      });
      setNewCategory("");
      await load();
    } catch (err) {
      showError(err);
    }
  }

  async function addExpense(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/expenses", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          date,
          description,
          categoryId: Number(categoryId),
        }),
      });
      setAmount("");
      setDescription("");
      await load();
    } catch (err) {
      showError(err);
    }
  }

  async function deleteExpense(id: number) {
    setError("");
    try {
      await api(`/api/expenses/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      showError(err);
    }
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div>
      <h2>Nuova categoria</h2>
      <form onSubmit={addCategory}>
        <input
          placeholder="Nome categoria"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          required
        />
        <button type="submit">Aggiungi</button>
      </form>

      <h2>Nuova spesa</h2>
      {categories.length === 0 ? (
        <p>Crea prima una categoria.</p>
      ) : (
        <form onSubmit={addExpense}>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Importo"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <input
            placeholder="Descrizione"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="" disabled>
              Categoria
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="submit">Aggiungi spesa</button>
        </form>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Spese</h2>
      {expenses.length === 0 ? (
        <p>Nessuna spesa registrata.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrizione</th>
              <th>Categoria</th>
              <th>Importo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{e.date}</td>
                <td>{e.description}</td>
                <td>{e.categoryName}</td>
                <td>{euro(e.amount)}</td>
                <td>
                  <button onClick={() => deleteExpense(e.id)}>Elimina</button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>Totale</td>
              <td>{euro(total)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      )}
    </div>
  );
}