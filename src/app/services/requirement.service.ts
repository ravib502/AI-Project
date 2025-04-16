import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})


export class RequirementService {
  private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Requirement/'; // Update with your actual API URL

  constructor(private http: HttpClient) {}

  generateRequirements(content: string, isRequirements: boolean, isTestCases: boolean): Observable<any> {
    console.log('Generating requirements with content:', content,isRequirements,isTestCases);
    const endpoint = `${this.apiUrl}GenerateRequirements`;
    const params = new HttpParams()
      .set('content', content)
      .set('isRequirements', isRequirements.toString())
      .set('isTestCases', isTestCases.toString());
      return this.http.post<any>(endpoint, null, { params, responseType: 'json' });
  }
}