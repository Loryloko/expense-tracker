import type { Category } from "../../types/types";

type Props = {
  categories: Category[];
  month: string;
  onMonthChange: (value: string) => void;
  categoryId: string;
  onCategoryChange: (value: string) => void;
};

export default function ExpenseFilters({
  categories,
  month,
  onMonthChange,
  categoryId,
  onCategoryChange,
}: Props) {
  return (
    <div className="filters">
      <input
        type="month"
        value={month}
        onChange={(e) => onMonthChange(e.target.value)}
      />
      <button type="button" className="secondary" onClick={() => onMonthChange("")}>
        Tutti i mesi
      </button>
      <select
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">Tutte le categorie</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}