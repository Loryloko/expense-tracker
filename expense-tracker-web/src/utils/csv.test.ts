import { describe, expect, it } from "vitest";
import type { Expense } from "../types/types";
import { expensesToCsv } from "./csv";

const base: Expense = {
  id: 1,
  amount: 12.5,
  date: "2026-12-06",
  description: "Pizza",
  categoryId: 1,
  categoryName: "Cibo",
};

describe("expensesToCsv", () => {
  it("scrive intestazione e righe con importo a due decimali", () => {
    expect(expensesToCsv([base])).toBe(
      "Data;Descrizione;Categoria;Importo\r\n2026-12-06;Pizza;Cibo;12,50"
    );
  });

  it("racchiude tra virgolette i campi con punto e virgola", () => {
    const csv = expensesToCsv([{ ...base, description: "Pane; latte" }]);
    expect(csv).toContain('"Pane; latte"');
  });

  it("raddoppia le virgolette presenti nel testo", () => {
    const csv = expensesToCsv([{ ...base, description: 'Il "top"' }]);
    expect(csv).toContain('"Il ""top"""');
  });

  it("neutralizza i testi che sembrano formule", () => {
    const csv = expensesToCsv([{ ...base, description: "=SUM(A1)" }]);
    expect(csv).toContain("'=SUM(A1)");
  });
});