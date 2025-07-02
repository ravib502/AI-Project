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
  readonlyFields: string[] = ['apiappServiceName', 'uiAppServiceName', 'keyVaultName',   'appServicePlanName',
    'storageAccountName',
  'serverInstance',
  'database'];

  ngOnInit(): void {
    this.ewsPackagingForm = this.fb.group({
      projectName: [{ value: '', disabled: false }, Validators.required],
      environment: [{ value: '', disabled: false }, Validators.required],
      apiappServiceName: [{ value: '', disabled: true }, Validators.required],
      appServicePlanName: [{ value: '', disabled: true }, Validators.required],
      uiAppServiceName: [{ value: '', disabled: true }, Validators.required],
      keyVaultName: [{ value: '', disabled: true }, Validators.required],
      serverInstance: [{ value: '', disabled: true }, Validators.required],
      database: [{ value: '', disabled: true }, Validators.required],
      sqlUsername: [{ value: '', disabled: false }, Validators.required],
      sqlPassword: [{ value: '', disabled: false }, Validators.required],
      location: [{ value: '', disabled: false }, Validators.required],
      clientIDName: [{ value: '', disabled: false }, Validators.required],
      clientIDValue: [{ value: '', disabled: false }, Validators.required],
      tenantIdKey: [{ value: '', disabled: false }, Validators.required],
      clientSecretName: [{ value: '', disabled: false }, Validators.required],
      clientSecretValue: [{ value: '', disabled: false }, Validators.required],
      storageAccountName: [{ value: '', disabled: true }, Validators.required],
      emailApiKey: [{ value: '', disabled: false }, Validators.required],
      organizationName: [{ value: '', disabled: false }, Validators.required],
      sendEmailApiGrid: [{ value: '', disabled: false }, Validators.required],
      mcbAdmin: [{ value: '', disabled: false }, Validators.required]
    });
}

  isFieldInvalid(fieldName: string): boolean {
    const field = this.ewsPackagingForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || field.dirty));
  }

  enforceLowercase(fieldKey: string): void {
  const lowercaseFields = ['apiappServiceName', 
    'uiAppServiceName', 
    'keyVaultName',
    'appServicePlanName',
    'storageAccountName',
  'serverInstance',
  'database'
];
  if (lowercaseFields.includes(fieldKey)) {
    const control = this.ewsPackagingForm.get(fieldKey);
    if (control && control.value) {
      control.setValue(control.value.toLowerCase(), { emitEvent: false });
    }
  }
}

updateAutoFields(): void {
  const projectName = this.ewsPackagingForm.get('projectName')?.value?.trim();
  const env = this.ewsPackagingForm.get('environment')?.value?.trim();

  if (projectName && env) {
    this.ewsPackagingForm.patchValue({
      apiappServiceName: `${projectName}-${env}-apiappsvc`.toLowerCase(),
      uiAppServiceName: `${projectName}-${env}-uiappsvc`.toLowerCase(),
      keyVaultName: `${projectName}${env}kv`.toLowerCase(),
      storageAccountName: `${projectName}${env}sa`.toLowerCase(),
      appServicePlanName: `${projectName}-${env}-asp`.toLowerCase(),
      serverInstance : `${projectName}-${env}-si`.toLowerCase(),
      database: `${projectName}${env}-db`.toLowerCase(),
    });
  }
}

  submitForm(): void {
          this.loader.show();
        const newformData = this.ewsPackagingForm.getRawValue();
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
