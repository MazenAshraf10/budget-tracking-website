import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Income } from '../../models/income';
import { AuthService } from '../../services/auth.service';
import { TransactionService } from '../../services/transaction.service';
import { ReportService } from '../../services/report.service';
import { NotificationService } from '../../services/notification.service';
import { todayIso } from '../../utils/date-utils';

@Component({
  selector: 'app-income',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './income.component.html',
  styleUrl: './income.component.css',
})
export class IncomeComponent implements OnInit {
  incomes: Income[] = [];
  loading: boolean = true;

  filterText: string = '';

  editingId: number | null = null;

  incomeForm = new FormGroup({
    source: new FormControl('', [Validators.required, Validators.minLength(2)]),
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    date: new FormControl(todayIso(), [Validators.required]),
  });

  constructor(
    private auth: AuthService,
    private transactionService: TransactionService,
    private reportService: ReportService,
    private notify: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadIncomes();
  }

  loadIncomes(): void {
    this.transactionService.getIncomes().subscribe({
      next: (data: Income[]) => {
        this.incomes = [...data].sort((a, b) => b.date.localeCompare(a.date));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }

  get filteredIncomes(): Income[] {
    const text: string = this.filterText.trim().toLowerCase();
    if (text === '') {
      return this.incomes;
    }
    return this.incomes.filter((income) => income.source.toLowerCase().includes(text));
  }

  get total(): number {
    return this.reportService.total(this.filteredIncomes);
  }

  onSubmit(): void {
    if (this.incomeForm.invalid) {
      this.incomeForm.markAllAsTouched();
      return;
    }

    const income: Income = {
      userId: this.auth.getUserId(),
      source: (this.incomeForm.value.source ?? '').trim(),
      amount: Number(this.incomeForm.value.amount),
      date: this.incomeForm.value.date ?? todayIso(),
    };

    if (this.editingId === null) {
      this.transactionService.addIncome(income).subscribe({
        next: () => {
          this.notify.success('Income added.');
          this.resetForm();
          this.loadIncomes();
        },
        error: () => this.notify.error(),
      });
    } else {
      this.transactionService.updateIncome({ ...income, id: this.editingId }).subscribe({
        next: () => {
          this.notify.success('Income updated.');
          this.resetForm();
          this.loadIncomes();
        },
        error: () => this.notify.error(),
      });
    }
  }

  startEdit(income: Income): void {
    this.editingId = income.id ?? null;
    this.incomeForm.setValue({ source: income.source, amount: income.amount, date: income.date });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteIncome(income: Income): void {
    if (income.id === undefined || !confirm(`Delete "${income.source}"?`)) {
      return;
    }
    this.transactionService.deleteIncome(income.id).subscribe({
      next: () => {
        this.notify.success('Income deleted.');
        if (this.editingId === income.id) {
          this.resetForm();
        }
        this.loadIncomes();
      },
      error: () => this.notify.error(),
    });
  }

  private resetForm(): void {
    this.editingId = null;
    this.incomeForm.reset({ source: '', amount: null, date: todayIso() });
  }
}
