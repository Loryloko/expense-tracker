export type Category = {
  id: number;
  name: string;
};

export type Expense = {
  id: number;
  amount: number;
  date: string;
  description: string;
  categoryId: number;
  categoryName: string;
};