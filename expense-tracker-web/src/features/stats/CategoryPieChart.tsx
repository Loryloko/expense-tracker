import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { Expense } from "../../types/types";
import { euro } from "../../utils/format";

const COLORS = [
  "#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f",
  "#edc948", "#b07aa1", "#ff9da7", "#9c755f", "#bab0ac",
];

type Props = { expenses: Expense[] };

export default function CategoryPieChart({ expenses }: Props) {
  const totals = new Map<string, number>();
  for (const e of expenses) {
    totals.set(e.categoryName, (totals.get(e.categoryName) ?? 0) + e.amount);
  }
  const data = [...totals].map(([name, value]) => ({ name, value }));

  if (data.length === 0) return <p>Nessun dato da mostrare.</p>;

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={100}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => euro(Number(value))} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}