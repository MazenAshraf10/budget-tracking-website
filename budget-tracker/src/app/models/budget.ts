export interface BudgetCategory {
  category: string;
  limit: number;
}

export interface Budget {
  id?: number;
  userId: number;
  month: string;
  categories: BudgetCategory[];
}
