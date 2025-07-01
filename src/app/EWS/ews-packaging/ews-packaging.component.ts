import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { EwsPackagingService } from '../../services/ews-packaging.service';
import { LoaderComponent } from "../../loader/loader.component";
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-ews-packaging',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LoaderComponent],
  templateUrl: './ews-packaging.component.html',
  styleUrls: ['./ews-packaging.component.css']
})
export class EwsPackagingComponent implements OnInit {
  ewsPackagingForm!: FormGroup;
    loadingText: string = 'Downloading... Please wait';

  constructor(private fb: FormBuilder,private ewsService: EwsPackagingService,private loader: LoaderService) {

  }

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
      clientIDName: ['', Validators.required],
      clientIDValue: ['', Validators.required],
      tenantIdKey: ['', Validators.required],
      clientSecretName: ['', Validators.required],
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
          this.loader.show();
        const newformData = this.ewsPackagingForm.value;
    if (this.ewsPackagingForm.valid) {
      this.ewsService.generateEwsZip(newformData).subscribe(
        (response: Blob) => {
          console.log("Response from BackEnd APi", response);
          const url = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'ews_workspace.zip';
          a.click();
          window.URL.revokeObjectURL(url);
          console.log('Download initiated successfully');
                this.loader.hide();

        })
      // Additional logic here (e.g., send data to API)
    } else {
      this.ewsPackagingForm.markAllAsTouched();
              this.loader.hide();
    }
  }
  isLoading(): boolean {
    return this.loader.loading();
  }
}
