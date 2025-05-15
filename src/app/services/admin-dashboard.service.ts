import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {
  //private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/'; 
  private apiUrl = 'https://localhost:44361/api/';

  constructor(private http: HttpClient) {}

  getProjects(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}Projects/get`);
  }
  
  addProject(project: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}Projects/add`, project);
  }

  updateProject(projectId: number, project: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}Projects/update/${projectId}`, project);
  }

  deleteProject(projectId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}Projects/delete/${projectId}`);
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`);
  }

  addUser(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/users`, user);
  }

  updateUser(userId: number, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/users/${userId}`, user);
  }

  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${userId}`);
  }
  getProjectDetailsById(projectId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}Projects/edit/${projectId}`);
  }
}
