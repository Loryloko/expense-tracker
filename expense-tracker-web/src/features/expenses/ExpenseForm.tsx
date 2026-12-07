import { useState, type FormEvent } from "react";
import type { Category, Expense, ExpenseInput } from "../../types/types";
import { today } from "../../utils/format";

type Props = {
  categories: Category[];
  editing: Expense | null;
  onSubmit: (data: ExpenseInput) => Promise<boolean>;
  onCancel: () => void;
};

export default function ExpenseForm({
  categories,
  editing,
  onSubmit,
  onCancel,
}: Props) {
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [date, setDate] = useState(editing?.date ?? today());
  const [description, setDescription] = useState(editing?.description ?? "");
  const [categoryId, setCategoryId] = useState(
    editing ? String(editing.categoryId) : ""
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await onSubmit({
      amount: Number(amount),
      date,
      description,
      categoryId: Number(categoryId),
    });
    if (ok && !editing) {
      setAmount("");
      setDescription("");
      setDate(today());
    }
  }

  return (
    <>
      <h2>{editing ? "Modifica spesa" : "Nuova spesa"}</h2>
      {categories.length === 0 ? (
        <p>Crea prima una categoria.</p>
      ) : (
        <form onSubmit={handleSubmit}>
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
            {editing ? "Salva modifiche" : "Aggiungi spesa"}
          </button>
          {editing && (
            <button type="button" className="secondary" onClick={onCancel}>
              Annulla
            </button>
          )}
        </form>
      )}
    </>
  );
}