import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  @Input() userName: string = '';

  @Output() logout = new EventEmitter<void>();

  links: { label: string; path: string }[] = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Income', path: '/income' },
    { label: 'Expenses', path: '/expenses' },
    { label: 'Budgets', path: '/budgets' },
    { label: 'Goals', path: '/goals' },
    { label: 'Reports', path: '/reports' },
  ];

  onLogoutClick(): void {
    this.logout.emit();
  }
}
