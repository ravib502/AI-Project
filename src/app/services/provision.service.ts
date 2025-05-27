import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProvisionService {

  private apiUrl = 'https://localhost:7183/api/Provision'; //'https://evoke-ai-framework-api-app.azurewebsites.net/api/Provision'; // Update with your actual API URL

  private subscriptions: Subscription[] = [];
  constructor(private http: HttpClient) { }

  generateZip(data: string): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/Download`, data, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json' // <-- this might be missing or wrong
      }),
      responseType: 'blob' // if downloading a file
    });
  }

  /**
  * Makes the form control related to the service type readonly and updates its value
  * based on the project name.
  * @param formGroup - The form group containing the form controls.
  * @param projectNameControlName - The name of the project name control.
  * @param serviceName - The name of the service control (e.g., 'resourceGroup', 'storageAccount').
  */
  makeControlReadonly(formGroup: FormGroup, projectNameControlName: string, serviceName: string): void {
    const projectNameControl = formGroup.get(projectNameControlName);
    const serviceControl = formGroup.get(serviceName);

    if (projectNameControl && serviceControl) {
      // Subscribe to projectName value changes
      const subscription = projectNameControl.valueChanges.subscribe((value: string) => {
        if (value && value.trim() !== '') {
          // Set the service control value when project name changes
          serviceControl.setValue(`${value}-${serviceName}-rg`);
        } else {
          // Clear the service control value if project name is empty
          serviceControl.setValue('');
        }
      });

      this.subscriptions.push(subscription);
    }
  }
  clearSubscriptions(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
    this.subscriptions = [];
  }
}
