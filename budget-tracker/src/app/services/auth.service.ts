import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService extends BaseApiService {
  private readonly storageKey: string = 'budgetTrackerUser';

  private currentUser: User | null = null;

  constructor(http: HttpClient) {
    super(http);
    const saved: string | null = localStorage.getItem(this.storageKey);
    if (saved !== null) {
      this.currentUser = JSON.parse(saved);
    }
  }

  login(email: string, password: string): Observable<User | null> {
    return this.http
      .get<User[]>(`${this.baseUrl}/users?email=${encodeURIComponent(email)}`)
      .pipe(
        map((users: User[]) => {
          const user: User | undefined = users.find((u) => u.password === password);
          if (user === undefined) {
            return null;
          }
          this.saveSession(user);
          return user;
        })
      );
  }

  register(user: User): Observable<User> {
    return this.http
      .get<User[]>(`${this.baseUrl}/users?email=${encodeURIComponent(user.email)}`)
      .pipe(
        switchMap((existing: User[]) => {
          if (existing.length > 0) {
            return throwError(() => new Error('This email is already registered.'));
          }
          return this.http.post<User>(`${this.baseUrl}/users`, user);
        })
      );
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(this.storageKey);
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  getUserId(): number {
    if (this.currentUser === null || this.currentUser.id === undefined) {
      return 0;
    }
    return this.currentUser.id;
  }

  private saveSession(user: User): void {
    this.currentUser = user;
    localStorage.setItem(this.storageKey, JSON.stringify(user));
  }
}
