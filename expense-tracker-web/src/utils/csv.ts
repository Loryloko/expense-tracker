import type { Expense } from "../types/types";

// Excel interpreta come formule i testi che iniziano con = + - @:
// li neutralizziamo con un apice iniziale
const neutralize = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);

// Racchiude il campo tra virgolette se contiene separatore, virgolette o a capo
function escapeField(v: string): string {
  return /[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = ["Data", "Descrizione", "Categoria", "Importo"];
  const rows = expenses.map((e) => [
    e.date,
    neutralize(e.description),
    neutralize(e.categoryName),
    e.amount.toFixed(2).replace(".", ","),
  ]);
  return [header, ...rows]
    .map((row) => row.map(escapeField).join(";"))
    .join("\r\n");
}

export function downloadCsv(filename: string, content: string) {
  // "\uFEFF" fa riconoscere a Excel la codifica UTF-8 (accenti, €)
  const blob = new Blob(["\uFEFF" + content], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}