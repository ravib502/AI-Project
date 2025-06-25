import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EwsPackagingService {

  //private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Ews'; // Update with your actual API URL

        private apiUrl ='https://localhost:7183/api/EwsPackaging';
  private subscriptions: Subscription[] = [];
  constructor(private http: HttpClient) { }

  generateEwsZip(data: string): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/Download`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json' // <-- this might be missing or wrong
      }),
      responseType: 'blob' // if downloading a file
    });
  }

 
}
