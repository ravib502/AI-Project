import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class BoardsService {
  private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Boards/';

  constructor(private http: HttpClient) {}

  getBoards(): Observable<any> {
    return this.http.get(`${this.apiUrl}`);
  }

  getUserStoriesfromAzureBoard(board: string): Observable<any> {
    const params = new HttpParams().set('project', board);
    return this.http.get(`${this.apiUrl}userstories`, { params });
  }

getTasksfromAzureBoard(userStoryId: number): Observable<any> {
  const params = new HttpParams().set('userStoryId', userStoryId);
  return this.http.get(`${this.apiUrl}tasks`, { params });
}
}