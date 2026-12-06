import type { Expense } from "../../types/types";
import { euro } from "../../utils/format";

type Props = {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: number) => void;
};

export default function ExpenseTable({ expenses, onEdit, onDelete }: Props) {
  if (expenses.length === 0) {
    return <p>Nessuna spesa per i filtri scelti.</p>;
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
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
              <button onClick={() => onEdit(e)}>Modifica</button>
              <button onClick={() => onDelete(e.id)}>Elimina</button>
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
  );
}