import { Injectable } from '@angular/core';
import { Income } from '../models/income';
import { Expense } from '../models/expense';
import { Budget } from '../models/budget';
import { Goal } from '../models/goal';

export interface VarianceRow {
  category: string;
  limit: number;
  spent: number;
  variance: number;
  overBudget: boolean;
}

export interface GoalProgressRow {
  name: string;
  targetAmount: number;
  savedAmount: number;
  remaining: number;
  percent: number;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  total(items: { amount: number }[]): number {
    let sum: number = 0;
    for (const item of items) {
      sum += item.amount;
    }
    return sum;
  }

  filterByMonth<T extends { date: string }>(items: T[], month?: string): T[] {
    if (month === undefined || month === '') {
      return items;
    }
    return items.filter((item) => item.date.startsWith(month));
  }

  expensesByCategory(expenses: Expense[]): { [category: string]: number } {
    const result: { [category: string]: number } = {};
    for (const expense of expenses) {
      if (result[expense.category] === undefined) {
        result[expense.category] = 0;
      }
      result[expense.category] += expense.amount;
    }
    return result;
  }

  incomeVsExpenses(incomes: Income[], expenses: Expense[], month?: string) {
    const totalIncome: number = this.total(this.filterByMonth(incomes, month));
    const totalExpenses: number = this.total(this.filterByMonth(expenses, month));
    return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses };
  }

  budgetVariance(budget: Budget, expenses: Expense[]): VarianceRow[] {
    const spentByCategory = this.expensesByCategory(this.filterByMonth(expenses, budget.month));
    const rows: VarianceRow[] = [];
    for (const item of budget.categories) {
      const spent: number = spentByCategory[item.category] ?? 0;
      rows.push({
        category: item.category,
        limit: item.limit,
        spent: spent,
        variance: item.limit - spent,
        overBudget: spent > item.limit,
      });
    }
    return rows;
  }

  goalProgress(goals: Goal[]): GoalProgressRow[] {
    const rows: GoalProgressRow[] = [];
    for (const goal of goals) {
      rows.push({
        name: goal.name,
        targetAmount: goal.targetAmount,
        savedAmount: goal.savedAmount,
        remaining: Math.max(goal.targetAmount - goal.savedAmount, 0),
        percent: this.percent(goal.savedAmount, goal.targetAmount),
      });
    }
    return rows;
  }

  percent(value: number, max: number): number {
    if (max <= 0) {
      return 0;
    }
    return Math.min(Math.round((value / max) * 100), 100);
  }

  monthlyTotals(incomes: Income[], expenses: Expense[]): { months: string[]; income: number[]; expenses: number[] } {
    const months: string[] = [];
    for (const item of [...incomes, ...expenses]) {
      const month: string = item.date.slice(0, 7);
      if (!months.includes(month)) {
        months.push(month);
      }
    }
    months.sort();

    const incomeTotals: number[] = [];
    const expenseTotals: number[] = [];
    for (const month of months) {
      incomeTotals.push(this.total(this.filterByMonth(incomes, month)));
      expenseTotals.push(this.total(this.filterByMonth(expenses, month)));
    }
    return { months, income: incomeTotals, expenses: expenseTotals };
  }
}
