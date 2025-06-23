import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ews-packaging',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './ews-packaging.component.html',
  styleUrls: ['./ews-packaging.component.css']
})
export class EwsPackagingComponent implements OnInit {
  ewsPackagingForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.ewsPackagingForm = this.fb.group({
      apiappServiceName: ['', Validators.required],
      appServicePlanName: ['', Validators.required],
      uiAppServiceName: ['', Validators.required],
      keyVaultName: ['', Validators.required],
      serverInstance: ['', Validators.required],
      database: ['', Validators.required],
      sqlUsername: ['', Validators.required],
      sqlPassword: ['', Validators.required],
      location: ['', Validators.required],
      clientIDValue: ['', Validators.required],
      tenantIdKey: ['', Validators.required],
      clientSecretValue: ['', Validators.required],
      storageAccountName: ['', Validators.required],
      emailApiKey: ['', Validators.required],
      organizationName: ['', Validators.required],
      sendEmailApiGrid: ['', Validators.required],
      mcbAdmin: ['', Validators.required]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.ewsPackagingForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || field.dirty));
  }

  enforceLowercase(fieldKey: string): void {
  const lowercaseFields = ['apiappServiceName', 'uiAppServiceName', 'keyVaultName'];
  if (lowercaseFields.includes(fieldKey)) {
    const control = this.ewsPackagingForm.get(fieldKey);
    if (control && control.value) {
      control.setValue(control.value.toLowerCase(), { emitEvent: false });
    }
  }
}

  submitForm(): void {
    if (this.ewsPackagingForm.valid) {
      console.log('Submitted Data:', this.ewsPackagingForm.value);
      alert('Form submitted successfully!');
      // Additional logic here (e.g., send data to API)
    } else {
      this.ewsPackagingForm.markAllAsTouched();
    }
  }
}
