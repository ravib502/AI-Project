
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Auth';

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
isLoggedIn$ = this.isLoggedInSubject.asObservable();

setLoginStatus(status: boolean): void {
  this.isLoggedInSubject.next(status);
}

  private userRoleSubject = new BehaviorSubject<string | null>(null);
  userRole$ = this.userRoleSubject.asObservable();

  setUserRole(role: string): void {
  this.userRoleSubject.next(role);
    }

  constructor(private http: HttpClient) {}

  // Login Method
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(() => {
        // Set login status to true when login is successful
        this.isLoggedInSubject.next(true);
      })
    );
  }

  // Registration Method
  register(username: string, email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { username, email, password });
  }

  // Forgot Password Method
  forgotPassword(email: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/forgot-password`,
      email,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // Logout Method
  logout(): void {
    // Handle logout and set login status to false
    this.isLoggedInSubject.next(false);
  }
}


