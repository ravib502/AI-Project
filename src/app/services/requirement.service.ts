import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class RequirementService {
  private apiUrl = 'https://evoke-ai-framework-api-app.azurewebsites.net/api/Requirement/'; // Update with your actual API URL
  
  constructor(private http: HttpClient) {}

  generateRequirements(content: string, selection:string, isRequirements: boolean, isTestCases: boolean, isRFP: boolean): Observable<any> {
    const endpoint = `${this.apiUrl}GenerateRequirements`;
    const body = {
      content,
      selection,
      isRequirements,
      isTestCases,
      isRFP
    };

    return this.http.post<any>(endpoint, body, { responseType: 'json' });
  }

  getAzureBlobs(): Observable<any> {
    return this.http.get(`${this.apiUrl}AzureBlobs`);
  }

  uploadDocument(file: File): Observable<any> {
    const formData = new FormData();
    const extension = this.getFileExtension(file);
    formData.append('file', file);
    if (extension === "wav" || extension === "mp3") {
      formData.append('ShouldConvertSpeech', 'true');
    } else {
      formData.append('ShouldConvertSpeech', 'false');
    }
    return this.http.post(`${this.apiUrl}UploadDocument`, formData);
  }

  getFileExtension(file: File): string {
    const name = file.name;
    const index = name.lastIndexOf('.');
    return index !== -1 ? name.substring(index + 1).toLowerCase() : '';
  }

  analyzeDocument(blobFileUrl: string): Observable<any> {
    var params = new HttpParams().set('blobFileUrl', blobFileUrl);
    return this.http.post(`${this.apiUrl}AnalyzeDocumentUsingIntelligenceNew`, null, { params });
  }

  calculateSimilarityScore(inputText: string, outputText: string): Observable<any> {
    const endpoint = `${this.apiUrl}CalculateSimilarityScore`;
    const body = {
      inputText,
      outputText
    };

    return this.http.post<any>(endpoint, body, { responseType: 'json' });
  }

  getTextFileContent(url: string): Observable<string> {
    return this.http.get(url, { responseType: 'text' });
  }
}