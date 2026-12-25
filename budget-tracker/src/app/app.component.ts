import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title: string = 'budget-tracker';

  constructor(public auth: AuthService, private router: Router) {}

  get userName(): string {
    const user = this.auth.getCurrentUser();
    return user !== null ? user.name : '';
  }

  onLogout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
