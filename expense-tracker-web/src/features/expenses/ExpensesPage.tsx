import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api/api";
import type { Category, Expense } from "../../types/types";

const euro = (n: number) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });

// "sv-SE" restituisce la data locale nel formato AAAA-MM-GG
const today = () => new Date().toLocaleDateString("sv-SE");

export default function ExpensesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  // filtri
  const [month, setMonth] = useState(today().slice(0, 7));
  const [filterCategory, setFilterCategory] = useState("");

  // form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");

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

  function resetForm() {
    setEditingId(null);
    setAmount("");
    setDescription("");
    setDate(today());
  }

  function startEdit(e: Expense) {
    setEditingId(e.id);
    setAmount(String(e.amount));
    setDate(e.date);
    setDescription(e.description);
    setCategoryId(String(e.categoryId));
  }

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCategory }),
      });
      setNewCategory("");
      reload();
    } catch (err) {
      showError(err);
    }
  }

  async function saveExpense(e: FormEvent) {
    e.preventDefault();
    setError("");
    const body = JSON.stringify({
      amount: Number(amount),
      date,
      description,
      categoryId: Number(categoryId),
    });
    try {
      if (editingId === null) {
        await api("/api/expenses", { method: "POST", body });
      } else {
        await api(`/api/expenses/${editingId}`, { method: "PUT", body });
      }
      resetForm();
      reload();
    } catch (err) {
      showError(err);
    }
  }

  async function deleteExpense(id: number) {
    setError("");
    try {
      await api(`/api/expenses/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      reload();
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

      <h2>{editingId === null ? "Nuova spesa" : "Modifica spesa"}</h2>
      {categories.length === 0 ? (
        <p>Crea prima una categoria.</p>
      ) : (
        <form onSubmit={saveExpense}>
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
          <button type="submit">
            {editingId === null ? "Aggiungi spesa" : "Salva modifiche"}
          </button>
          {editingId !== null && (
            <button type="button" onClick={resetForm}>
              Annulla
            </button>
          )}
        </form>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2>Spese</h2>
      <div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <button type="button" onClick={() => setMonth("")}>
          Tutti i mesi
        </button>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">Tutte le categorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {expenses.length === 0 ? (
        <p>Nessuna spesa per i filtri scelti.</p>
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
                  <button onClick={() => startEdit(e)}>Modifica</button>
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