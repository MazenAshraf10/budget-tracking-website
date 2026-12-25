import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { AuthService } from './auth.service';
import { Income } from '../models/income';
import { Expense } from '../models/expense';

@Injectable({ providedIn: 'root' })
export class TransactionService extends BaseApiService {
  constructor(http: HttpClient, private auth: AuthService) {
    super(http);
  }

  getIncomes(): Observable<Income[]> {
    return this.http.get<Income[]>(`${this.baseUrl}/incomes?userId=${this.auth.getUserId()}`);
  }

  addIncome(income: Income): Observable<Income> {
    return this.http.post<Income>(`${this.baseUrl}/incomes`, income);
  }

  updateIncome(income: Income): Observable<Income> {
    return this.http.put<Income>(`${this.baseUrl}/incomes/${income.id}`, income);
  }

  deleteIncome(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/incomes/${id}`);
  }

  getExpenses(): Observable<Expense[]> {
    return this.http.get<Expense[]>(`${this.baseUrl}/expenses?userId=${this.auth.getUserId()}`);
  }

  addExpense(expense: Expense): Observable<Expense> {
    return this.http.post<Expense>(`${this.baseUrl}/expenses`, expense);
  }

  updateExpense(expense: Expense): Observable<Expense> {
    return this.http.put<Expense>(`${this.baseUrl}/expenses/${expense.id}`, expense);
  }

  deleteExpense(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/expenses/${id}`);
  }
}
