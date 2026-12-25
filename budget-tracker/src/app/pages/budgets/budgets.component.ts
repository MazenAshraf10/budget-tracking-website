import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Budget, BudgetCategory } from '../../models/budget';
import { Expense } from '../../models/expense';
import { EXPENSE_CATEGORIES } from '../../models/categories';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { TransactionService } from '../../services/transaction.service';
import { ReportService, VarianceRow } from '../../services/report.service';
import { NotificationService } from '../../services/notification.service';
import { currentMonth } from '../../utils/date-utils';

type CategoryRowForm = FormGroup<{
  category: FormControl<string | null>;
  limit: FormControl<number | null>;
}>;

interface BudgetView {
  budget: Budget;
  rows: VarianceRow[];
  totalLimit: number;
  totalSpent: number;
}

function noDuplicateCategories(control: AbstractControl): ValidationErrors | null {
  const rows = (control as FormArray).controls;
  const seen: string[] = [];
  for (const row of rows) {
    const category: string = row.get('category')?.value ?? '';
    if (category !== '' && seen.includes(category)) {
      return { duplicateCategory: true };
    }
    seen.push(category);
  }
  return null;
}

@Component({
  selector: 'app-budgets',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.css',
})
export class BudgetsComponent implements OnInit {
  categories: string[] = EXPENSE_CATEGORIES;
  budgetViews: BudgetView[] = [];
  loading: boolean = true;
  editingId: number | null = null;
  errorMessage: string = '';

  private budgets: Budget[] = [];
  private expenses: Expense[] = [];

  budgetForm = new FormGroup({
    month: new FormControl(currentMonth(), [Validators.required]),
    categories: new FormArray<CategoryRowForm>([this.createRow()], [Validators.minLength(1), noDuplicateCategories]),
  });

  constructor(
    private auth: AuthService,
    private budgetService: BudgetService,
    private transactionService: TransactionService,
    private reportService: ReportService,
    private notify: NotificationService
  ) {}

  get rows(): FormArray<CategoryRowForm> {
    return this.budgetForm.controls.categories;
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    forkJoin({
      budgets: this.budgetService.getBudgets(),
      expenses: this.transactionService.getExpenses(),
    }).subscribe({
      next: (result) => {
        this.budgets = result.budgets;
        this.expenses = result.expenses;
        this.buildViews();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }

  private buildViews(): void {
    const sorted: Budget[] = [...this.budgets].sort((a, b) => b.month.localeCompare(a.month));
    this.budgetViews = sorted.map((budget) => {
      const rows: VarianceRow[] = this.reportService.budgetVariance(budget, this.expenses);
      let totalLimit: number = 0;
      let totalSpent: number = 0;
      for (const row of rows) {
        totalLimit += row.limit;
        totalSpent += row.spent;
      }
      return { budget, rows, totalLimit, totalSpent };
    });
  }

  createRow(category: string = '', limit: number | null = null): CategoryRowForm {
    return new FormGroup({
      category: new FormControl(category, [Validators.required]),
      limit: new FormControl<number | null>(limit, [Validators.required, Validators.min(1)]),
    });
  }

  addRow(): void {
    this.rows.push(this.createRow());
  }

  removeRow(index: number): void {
    if (this.rows.length > 1) {
      this.rows.removeAt(index);
    }
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (this.budgetForm.invalid) {
      this.budgetForm.markAllAsTouched();
      return;
    }

    const month: string = this.budgetForm.value.month ?? currentMonth();

    const exists: boolean = this.budgets.some((b) => b.month === month && b.id !== this.editingId);
    if (exists) {
      this.errorMessage = 'You already have a budget for this month. Edit it instead.';
      return;
    }

    const categories: BudgetCategory[] = this.rows.controls.map((row) => ({
      category: row.value.category ?? '',
      limit: Number(row.value.limit),
    }));
    const budget: Budget = { userId: this.auth.getUserId(), month, categories };

    const request =
      this.editingId === null
        ? this.budgetService.addBudget(budget)
        : this.budgetService.updateBudget({ ...budget, id: this.editingId });
    const message: string = this.editingId === null ? 'Budget created.' : 'Budget updated.';

    request.subscribe({
      next: () => {
        this.notify.success(message);
        this.resetForm();
        this.loadData();
      },
      error: () => this.notify.error(),
    });
  }

  startEdit(budget: Budget): void {
    this.errorMessage = '';
    this.editingId = budget.id ?? null;
    this.rows.clear();
    for (const item of budget.categories) {
      this.rows.push(this.createRow(item.category, item.limit));
    }
    this.budgetForm.controls.month.setValue(budget.month);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteBudget(budget: Budget): void {
    if (budget.id === undefined || !confirm(`Delete the budget for ${budget.month}?`)) {
      return;
    }
    this.budgetService.deleteBudget(budget.id).subscribe({
      next: () => {
        this.notify.success('Budget deleted.');
        if (this.editingId === budget.id) {
          this.resetForm();
        }
        this.loadData();
      },
      error: () => this.notify.error(),
    });
  }

  private resetForm(): void {
    this.editingId = null;
    this.errorMessage = '';
    this.rows.clear();
    this.rows.push(this.createRow());
    this.budgetForm.reset({ month: currentMonth() });
  }
}
