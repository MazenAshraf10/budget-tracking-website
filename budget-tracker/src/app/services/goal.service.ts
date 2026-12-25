import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { AuthService } from './auth.service';
import { Goal } from '../models/goal';

@Injectable({ providedIn: 'root' })
export class GoalService extends BaseApiService {
  constructor(http: HttpClient, private auth: AuthService) {
    super(http);
  }

  getGoals(): Observable<Goal[]> {
    return this.http.get<Goal[]>(`${this.baseUrl}/goals?userId=${this.auth.getUserId()}`);
  }

  addGoal(goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(`${this.baseUrl}/goals`, goal);
  }

  updateGoal(goal: Goal): Observable<Goal> {
    return this.http.put<Goal>(`${this.baseUrl}/goals/${goal.id}`, goal);
  }

  deleteGoal(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/goals/${id}`);
  }
}
