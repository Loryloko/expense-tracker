import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api/api";
import { euro } from "../../utils/format";

type Props = { month: string; refreshKey: number };
type BudgetResponse = { monthlyBudget: number | null };
type MonthlyTotal = { month: number; total: number };

export default function BudgetPanel({ month, refreshKey }: Props) {
  const [budget, setBudget] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [spent, setSpent] = useState(0);
  const [error, setError] = useState("");

  // budget salvato (una sola volta)
  useEffect(() => {
    api<BudgetResponse>("/api/budget")
      .then((b) => {
        setBudget(b.monthlyBudget);
        setInput(b.monthlyBudget?.toString() ?? "");
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Errore sconosciuto")
      );
  }, []);

  // speso nel mese scelto (tutte le categorie)
  useEffect(() => {
    if (!month) return;
    const [y, m] = month.split("-").map(Number);
    api<MonthlyTotal[]>(`/api/stats/monthly?year=${y}`)
      .then((rows) => setSpent(rows.find((r) => r.month === m)?.total ?? 0))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Errore sconosciuto")
      );
  }, [month, refreshKey]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await api<BudgetResponse>("/api/budget", {
        method: "PUT",
        body: JSON.stringify({ monthlyBudget: input === "" ? null : Number(input) }),
      });
      setBudget(res.monthlyBudget);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore sconosciuto");
    }
  }

  const percent = budget ? (spent / budget) * 100 : 0;
  const exceeded = budget !== null && spent > budget;

  return (
    <div>
      <h2>Budget mensile</h2>
      <form onSubmit={save}>
        <input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Budget mensile (€)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Salva</button>
        <small> Lascia vuoto e salva per rimuoverlo</small>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!month ? (
        <p>Seleziona un mese per vedere il budget.</p>
      ) : budget === null ? (
        <p>Nessun budget impostato.</p>
      ) : (
        <>
          <p>
            Speso: {euro(spent)} su {euro(budget)} ({Math.round(percent)}%)
          </p>
          <div style={{ background: "#ddd", height: 16, borderRadius: 8 }}>
            <div
              style={{
                width: `${Math.min(percent, 100)}%`,
                height: "100%",
                borderRadius: 8,
                background: exceeded ? "#e15759" : percent >= 80 ? "#edc948" : "#59a14f",
              }}
            />
          </div>
          {exceeded && (
            <p style={{ color: "red" }}>
              Hai superato il budget di {euro(spent - budget)}.
            </p>
          )}
          {!exceeded && percent >= 80 && (
            <p>Attenzione: hai usato oltre l'80% del budget.</p>
          )}
        </>
      )}
    </div>
  );
}