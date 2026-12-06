import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../../api/api";
import { euro } from "../../utils/format";

const MONTHS = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

type MonthlyTotal = { month: number; total: number };
type Props = { year: number; refreshKey: number };

export default function MonthlyBarChart({ year, refreshKey }: Props) {
  const [data, setData] = useState<{ name: string; total: number }[]>([]);

  useEffect(() => {
    api<MonthlyTotal[]>(`/api/stats/monthly?year=${year}`)
      .then((rows) =>
        setData(rows.map((r) => ({ name: MONTHS[r.month - 1], total: r.total })))
      )
      .catch(() => setData([]));
  }, [year, refreshKey]);

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(value) => euro(Number(value))} />
          <Bar dataKey="total" fill="#4e79a7" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}