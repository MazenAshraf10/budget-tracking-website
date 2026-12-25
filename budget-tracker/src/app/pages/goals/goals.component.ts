import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Goal } from '../../models/goal';
import { AuthService } from '../../services/auth.service';
import { GoalService } from '../../services/goal.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-goals',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './goals.component.html',
  styleUrl: './goals.component.css',
})
export class GoalsComponent implements OnInit {
  goals: Goal[] = [];
  loading: boolean = true;
  editingId: number | null = null;

  addAmounts: { [goalId: number]: number | null } = {};

  goalForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    targetAmount: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    savedAmount: new FormControl<number | null>(0, [Validators.required, Validators.min(0)]),
    deadline: new FormControl(''),
  });

  constructor(
    private auth: AuthService,
    private goalService: GoalService,
    private notify: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    this.goalService.getGoals().subscribe({
      next: (data: Goal[]) => {
        this.goals = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.notify.error();
      },
    });
  }

  isReached(goal: Goal): boolean {
    return goal.savedAmount >= goal.targetAmount;
  }

  remaining(goal: Goal): number {
    return Math.max(goal.targetAmount - goal.savedAmount, 0);
  }

  onSubmit(): void {
    if (this.goalForm.invalid) {
      this.goalForm.markAllAsTouched();
      return;
    }

    const value = this.goalForm.value;
    const goal: Goal = {
      userId: this.auth.getUserId(),
      name: (value.name ?? '').trim(),
      targetAmount: Number(value.targetAmount),
      savedAmount: Number(value.savedAmount),
    };
    if (value.deadline) {
      goal.deadline = value.deadline;
    }

    const request =
      this.editingId === null ? this.goalService.addGoal(goal) : this.goalService.updateGoal({ ...goal, id: this.editingId });
    const message: string = this.editingId === null ? 'Goal created.' : 'Goal updated.';

    request.subscribe({
      next: () => {
        this.notify.success(message);
        this.resetForm();
        this.loadGoals();
      },
      error: () => this.notify.error(),
    });
  }

  addMoney(goal: Goal): void {
    if (goal.id === undefined) {
      return;
    }
    const amount: number = Number(this.addAmounts[goal.id] ?? 0);
    if (amount <= 0) {
      this.notify.error('Enter an amount greater than 0.');
      return;
    }
    const updated: Goal = { ...goal, savedAmount: goal.savedAmount + amount };
    this.goalService.updateGoal(updated).subscribe({
      next: () => {
        this.notify.success(`Added ${amount} EGP to "${goal.name}".`);
        this.addAmounts[goal.id as number] = null;
        this.loadGoals();
      },
      error: () => this.notify.error(),
    });
  }

  startEdit(goal: Goal): void {
    this.editingId = goal.id ?? null;
    this.goalForm.setValue({
      name: goal.name,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      deadline: goal.deadline ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteGoal(goal: Goal): void {
    if (goal.id === undefined || !confirm(`Delete the goal "${goal.name}"?`)) {
      return;
    }
    this.goalService.deleteGoal(goal.id).subscribe({
      next: () => {
        this.notify.success('Goal deleted.');
        if (this.editingId === goal.id) {
          this.resetForm();
        }
        this.loadGoals();
      },
      error: () => this.notify.error(),
    });
  }

  private resetForm(): void {
    this.editingId = null;
    this.goalForm.reset({ name: '', targetAmount: null, savedAmount: 0, deadline: '' });
  }
}
