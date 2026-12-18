export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id?: number;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
}
