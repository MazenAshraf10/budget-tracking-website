import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ChartDataset } from 'chart.js';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { BudgetService } from '../../services/budget.service';
import { GoalService } from '../../services/goal.service';
import { GoalProgressRow, ReportService } from '../../services/report.service';
import { NotificationService } from '../../services/notification.service';
import { currentMonth } from '../../utils/date-utils';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  userName: string = '';
  month: string = currentMonth();
  loading: boolean = true;

  monthIncome: number = 0;
  monthExpenses: number = 0;
  balance: number = 0;
  overBudgetCount: number = 0;
  budgetCategoryCount: number = 0;
  hasBudget: boolean = false;

  categoryLabels: string[] = [];
  categoryDatasets: ChartDataset[] = [];
  monthLabels: string[] = [];
  monthDatasets: ChartDataset[] = [];

  goalRows: GoalProgressRow[] = [];

  constructor(
    private auth: AuthService,
    private transactionService: TransactionService,
    private budgetService: BudgetService,
    private goalService: GoalService,
    private reportService: ReportService,
    private notify: NotificationService
  ) {}

  ngOnInit(): void {
    this.userName = this.auth.getCurrentUser()?.name ?? '';

    forkJoin({
      incomes: this.transactionService.getIncomes(),
      expenses: this.transactionService.getExpenses(),
      budgets: this.budgetService.getBudgets(),
      goals: this.goalService.getGoals(),
    }).subscribe({
      next: ({ incomes, expenses, budgets, goals }) => {
        const summary = this.reportService.incomeVsExpenses(incomes, expenses, this.month);
        this.monthIncome = summary.totalIncome;
        this.monthExpenses = summary.totalExpenses;
        this.balance = summary.balance;

        const budget = budgets.find((b) => b.month === this.month);
        this.hasBudget = budget !== undefined;
        if (budget !== undefined) {
          const rows = this.reportService.budgetVariance(budget, expenses);
          this.budgetCategoryCount = rows.length;
          this.overBudgetCount = rows.filter((row) => row.overBudget).length;
        }

        const byCategory = this.reportService.expensesByCategory(this.reportService.filterByMonth(expenses, this.month));
        this.categoryLabels = Object.keys(byCategory);
        this.categoryDatasets = [
          {
            label: 'Expenses',
            data: Object.values(byCategory),
            backgroundColor: ['#0f766e', '#dc2626', '#2563eb', '#f59e0b', '#7c3aed', '#16a34a', '#db2777', '#64748b', '#0891b2'],
          },
        ];

        const totals = this.reportService.monthlyTotals(incomes, expenses);
        this.monthLabels = totals.months;
        this.monthDatasets = [
          { label: 'Income', data: totals.income, backgroundColor: '#16a34a' },
          { label: 'Expenses', data: totals.expenses, backgroundColor: '#dc2626' },
        ];

        this.goalRows = this.reportService.goalProgress(goals);

        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }
}
