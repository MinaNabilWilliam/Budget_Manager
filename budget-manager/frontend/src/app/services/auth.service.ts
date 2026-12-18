import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface AuthResponse { token: string; username: string; }
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:8080/api/auth';
  private readonly tokenKey = 'budget_manager_token';
  private readonly usernameKey = 'budget_manager_username';
  private loggedInSubject = new BehaviorSubject<boolean>(!!localStorage.getItem(this.tokenKey));
  loggedIn$ = this.loggedInSubject.asObservable();
  constructor(private http: HttpClient) {}
  get token(): string | null { return localStorage.getItem(this.tokenKey); }
  get username(): string { return localStorage.getItem(this.usernameKey) || ''; }
  get isLoggedIn(): boolean { return !!this.token; }
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { username, password }).pipe(tap(r => this.saveSession(r)));
  }
  register(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { username, password }).pipe(tap(r => this.saveSession(r)));
  }
  logout(): void { localStorage.removeItem(this.tokenKey); localStorage.removeItem(this.usernameKey); this.loggedInSubject.next(false); }
  private saveSession(r: AuthResponse): void { localStorage.setItem(this.tokenKey, r.token); localStorage.setItem(this.usernameKey, r.username); this.loggedInSubject.next(true); }
}
