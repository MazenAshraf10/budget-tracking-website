export interface Expense {
  id?: number;
  userId: number;
  title: string;
  amount: number;
  category: string;
  date: string;
  recurring: boolean;
}
