import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RegisterRequest } from '../Models/register-request.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
 private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Auth';
  private tokenKey = 'authToken';

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  
  setLoginStatus(status: boolean): void {
    this.isLoggedInSubject.next(status);
    }

  private usernameSubject = new BehaviorSubject<string | null>(null);
  username$ = this.usernameSubject.asObservable();

  private userRoleSubject = new BehaviorSubject<string | null>(null);
  userRole$ = this.userRoleSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Login Method
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response: any) => {
        // Store the token in localStorage
        localStorage.setItem(this.tokenKey, response.token);

        // Extract username and role
        const { username, role } = response;
        this.isLoggedInSubject.next(true);
        this.usernameSubject.next(username);
        this.userRoleSubject.next(role);
      })
    );
  }

   // Register Method
  //  register(username: string, email: string, password: string, roleId: number,firstName:string,lastName:string): Observable<any> {
  //   const payload = { username, email, password, roleId,firstName,lastName }; // Ensure 'role_name' matches the backend expectation
  //   console.log('Payloadservice:', { username, email, password, roleId,firstName,lastName });
  //   return this.http.post(`${this.apiUrl}/register`, payload);
  // }
  register(payload: RegisterRequest): Observable<any> {
    console.debug('Register Payload:', payload);
    return this.http.post(`${this.apiUrl}/register`, payload);
  }

  // Forgot Password Method
  forgotPassword(email: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/forgot-password`,
      JSON.stringify(email),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // Logout Method
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.isLoggedInSubject.next(false);
    this.usernameSubject.next(null);
    this.userRoleSubject.next(null);
  }

  // Get Token
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
   resetPassword(token: string, newPassword: string): Observable<any> {
      const body = {
      token:token,
      newPassword: newPassword
    };

    return this.http.post(`${this.apiUrl}/forgot-password`, body);
  }
}
