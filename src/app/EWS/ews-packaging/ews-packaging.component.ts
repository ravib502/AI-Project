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
  readonlyFields: string[] = 
  [ 'apiappServiceName', 
    'uiappServicePlanName',
    'subscriptionIDName',
    'uiAppServiceName',
    'keyVaultName', 
    'apiappServicePlanName',
    'storageAccountName',
    'serverInstance',
    'database',
    'openAIName',
    'tenantIDName', 
    'clientIDName',
    'managedIdentityName',
    'resourceGroupName',
    'searchServiceName',    
  ];

  ngOnInit(): void {

 this.ewsPackagingForm = this.fb.group({
  projectName: [{ value: '', disabled: false }, Validators.required],
  environment: [{ value: '', disabled: false }, Validators.required],
  apiappServiceName: [{ value: '', disabled: false }, Validators.required],
  subscriptionIDName: [{ value: '', disabled: false }, Validators.required],
  subscriptionID: [{ value: '', disabled: false }, Validators.required],
  tenantIDName: [{ value: '', disabled: false }, Validators.required],
  clientName: [{ value: '', disabled: false }, Validators.required],
  clientSecret: [{ value: '', disabled: false }, Validators.required],
  clientIDName: [{ value: '', disabled: false }, Validators.required],
  clientID: [{ value: '', disabled: false }, Validators.required],
  tenantID: [{ value: '', disabled: false }, Validators.required],
  managedIdentityName: [{ value: '', disabled: false }, Validators.required],
  apiappServicePlanName: [{ value: '', disabled: false }, Validators.required],
  uiappServicePlanName: [{ value: '', disabled: false }, Validators.required],
  uiAppServiceName: [{ value: '', disabled: false }, Validators.required],
  keyVaultName: [{ value: '', disabled: false }, Validators.required],
  searchServiceName: [{ value: '', disabled: false }, Validators.required],
  searchServiceAPIKey: [{ value: '', disabled: false }, Validators.required],
  serverInstance: [{ value: '', disabled: false }, Validators.required],
  database: [{ value: '', disabled: false }, Validators.required],
  sqlUsername: [{ value: '', disabled: false }, Validators.required],
  sqlPassword: [{ value: '', disabled: false }, Validators.required],
  resourceGroupName: [{ value: '', disabled: false }, Validators.required],
  storageAccountName: [{ value: '', disabled: false }, Validators.required],
  location: [{ value: '', disabled: false }, Validators.required],
  openAIName: [{ value: '', disabled: false }, Validators.required]
});

}

  isFieldInvalid(fieldName: string): boolean {
    const field = this.ewsPackagingForm.get(fieldName);
    return !!(field && field.invalid && (field.touched || field.dirty));
  }

  enforceLowercase(fieldKey: string): void {
  const lowercaseFields = 
 [ 'apiappServiceName', 
    'uiappServicePlanName',
    'subscriptionIDName',
    'uiAppServiceName',
    'keyVaultName', 
    'apiappServicePlanName',
    'storageAccountName',
    'serverInstance',
    'database',
    'openAIName',
    'tenantIDName', 
    'clientIDName',
    'managedIdentityName',
    'resourceGroupName',
    'searchServiceName',    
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
      apiappServiceName: `${projectName}-apiappsvc`.toLowerCase(),
      apiappServicePlanName: `${projectName}-apiappsvcpln`.toLowerCase(),
      uiappServicePlanName: `${projectName}-uiappsvcpln`.toLowerCase(),
      uiAppServiceName: `${projectName}-uiappsvc`.toLowerCase(),
      keyVaultName: `${projectName}-kv`.toLowerCase(),
      storageAccountName: `${projectName}-sa`.toLowerCase(),
      appServicePlanName: `${projectName}-asp`.toLowerCase(),
      serverInstance : `${projectName}-si`.toLowerCase(),
      database: `${projectName}-db`.toLowerCase(),
      openAIName: `${projectName}-openai`.toLowerCase(),
      tenantIDName: `${projectName}-tenantid`.toLowerCase(),
      clientIDName: `${projectName}-clientid`.toLowerCase(),
      managedIdentityName: `${projectName}-mi`.toLowerCase(),
      resourceGroupName: `${projectName}-rg`.toLowerCase(),
      searchServiceName: `${projectName}-searchsvc`.toLowerCase(),
      subscriptionIDName: `${projectName}-subid`.toLowerCase(),
    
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
