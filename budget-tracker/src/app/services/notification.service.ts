import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  success(message: string): void {
    this.snackBar.open(message, 'OK', { duration: 2500 });
  }

  error(message: string = 'Something went wrong. Is json-server running (npm run api)?'): void {
    this.snackBar.open(message, 'Close', { duration: 4000 });
  }
}
