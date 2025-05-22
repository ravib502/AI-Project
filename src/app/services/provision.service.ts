import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProvisionService {
  
  private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Provision'; // Update with your actual API URL

  constructor(private http: HttpClient) { }

  generateZip(data: any): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/Download`, data, { responseType: 'blob' });
  }
}
