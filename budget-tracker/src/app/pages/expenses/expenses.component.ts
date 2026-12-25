import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Expense } from '../../models/expense';
import { EXPENSE_CATEGORIES } from '../../models/categories';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { ReportService } from '../../services/report.service';
import { NotificationService } from '../../services/notification.service';
import { todayIso } from '../../utils/date-utils';

@Component({
  selector: 'app-expenses',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './expenses.component.html',
  styleUrl: './expenses.component.css',
})
export class ExpensesComponent implements OnInit {
  expenses: Expense[] = [];
  categories: string[] = EXPENSE_CATEGORIES;
  loading: boolean = true;
  editingId: number | null = null;

  filterCategory: string = '';
  recurringOnly: boolean = false;

  expenseForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.minLength(2)]),
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    category: new FormControl('', [Validators.required]),
    date: new FormControl(todayIso(), [Validators.required]),
    recurring: new FormControl(false),
  });

  constructor(
    private auth: AuthService,
    private transactionService: TransactionService,
    private reportService: ReportService,
    private notify: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadExpenses();
  }

  loadExpenses(): void {
    this.transactionService.getExpenses().subscribe({
      next: (data: Expense[]) => {
        this.expenses = [...data].sort((a, b) => b.date.localeCompare(a.date));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }

  get filteredExpenses(): Expense[] {
    return this.expenses.filter((expense) => {
      const categoryOk: boolean = this.filterCategory === '' || expense.category === this.filterCategory;
      const recurringOk: boolean = !this.recurringOnly || expense.recurring;
      return categoryOk && recurringOk;
    });
  }

  get total(): number {
    return this.reportService.total(this.filteredExpenses);
  }

  onSubmit(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }

    const value = this.expenseForm.value;
    const expense: Expense = {
      userId: this.auth.getUserId(),
      title: (value.title ?? '').trim(),
      amount: Number(value.amount),
      category: value.category ?? 'Other',
      date: value.date ?? todayIso(),
      recurring: value.recurring === true,
    };

    const request =
      this.editingId === null
        ? this.transactionService.addExpense(expense)
        : this.transactionService.updateExpense({ ...expense, id: this.editingId });
    const message: string = this.editingId === null ? 'Expense added.' : 'Expense updated.';

    request.subscribe({
      next: () => {
        this.notify.success(message);
        this.resetForm();
        this.loadExpenses();
      },
      error: () => this.notify.error(),
    });
  }

  startEdit(expense: Expense): void {
    this.editingId = expense.id ?? null;
    this.expenseForm.setValue({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      recurring: expense.recurring,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteExpense(expense: Expense): void {
    if (expense.id === undefined || !confirm(`Delete "${expense.title}"?`)) {
      return;
    }
    this.transactionService.deleteExpense(expense.id).subscribe({
      next: () => {
        this.notify.success('Expense deleted.');
        if (this.editingId === expense.id) {
          this.resetForm();
        }
        this.loadExpenses();
      },
      error: () => this.notify.error(),
    });
  }

  private resetForm(): void {
    this.editingId = null;
    this.expenseForm.reset({ title: '', amount: null, category: '', date: todayIso(), recurring: false });
  }
}
