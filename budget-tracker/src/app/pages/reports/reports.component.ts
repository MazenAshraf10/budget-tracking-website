import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ChartDataset } from 'chart.js';
import { forkJoin } from 'rxjs';
import { Income } from '../../models/income';
import { Expense } from '../../models/expense';
import { Budget } from '../../models/budget';
import { Goal } from '../../models/goal';
import { TransactionService } from '../../services/transaction.service';
import { BudgetService } from '../../services/budget.service';
import { GoalService } from '../../services/goal.service';
import { GoalProgressRow, ReportService, VarianceRow } from '../../services/report.service';
import { NotificationService } from '../../services/notification.service';
import { currentMonth } from '../../utils/date-utils';

@Component({
  selector: 'app-reports',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css',
})
export class ReportsComponent implements OnInit {
  selectedMonth: string = currentMonth();

  reportMonth: string = '';
  loading: boolean = true;

  totalIncome: number = 0;
  totalExpenses: number = 0;
  balance: number = 0;
  savingsRate: number = 0;
  chartLabels: string[] = [];
  chartDatasets: ChartDataset[] = [];

  varianceRows: VarianceRow[] | null = null;
  totalLimit: number = 0;
  totalSpentInBudget: number = 0;

  goalRows: GoalProgressRow[] = [];

  private incomes: Income[] = [];
  private expenses: Expense[] = [];
  private budgets: Budget[] = [];
  private goals: Goal[] = [];

  constructor(
    private transactionService: TransactionService,
    private budgetService: BudgetService,
    private goalService: GoalService,
    private reportService: ReportService,
    private notify: NotificationService
  ) {}

  ngOnInit(): void {
    forkJoin({
      incomes: this.transactionService.getIncomes(),
      expenses: this.transactionService.getExpenses(),
      budgets: this.budgetService.getBudgets(),
      goals: this.goalService.getGoals(),
    }).subscribe({
      next: (result) => {
        this.incomes = result.incomes;
        this.expenses = result.expenses;
        this.budgets = result.budgets;
        this.goals = result.goals;
        this.loading = false;
        this.generate();
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }

  generate(): void {
    if (this.selectedMonth === '') {
      this.notify.error('Please choose a month.');
      return;
    }
    this.reportMonth = this.selectedMonth;

    const summary = this.reportService.incomeVsExpenses(this.incomes, this.expenses, this.reportMonth);
    this.totalIncome = summary.totalIncome;
    this.totalExpenses = summary.totalExpenses;
    this.balance = summary.balance;
    this.savingsRate = this.totalIncome > 0 ? this.balance / this.totalIncome : 0;
    this.chartLabels = ['Income', 'Expenses'];
    this.chartDatasets = [
      { label: 'EGP', data: [this.totalIncome, this.totalExpenses], backgroundColor: ['#16a34a', '#dc2626'] },
    ];

    const budget: Budget | undefined = this.budgets.find((b) => b.month === this.reportMonth);
    if (budget === undefined) {
      this.varianceRows = null;
      this.totalLimit = 0;
      this.totalSpentInBudget = 0;
    } else {
      this.varianceRows = this.reportService.budgetVariance(budget, this.expenses);
      this.totalLimit = 0;
      this.totalSpentInBudget = 0;
      for (const row of this.varianceRows) {
        this.totalLimit += row.limit;
        this.totalSpentInBudget += row.spent;
      }
    }

    this.goalRows = this.reportService.goalProgress(this.goals);
  }

  print(): void {
    window.print();
  }
}
