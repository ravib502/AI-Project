import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProvisionService {
  
    private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Terraform/'; // Update with your actual API URL

  constructor(private http: HttpClient) { }

  generateZip(data: any): Observable<Blob> {
    return this.http.post(`${this.apiUrl}Provision/Download`, data, { responseType: 'blob' });
  }
}
