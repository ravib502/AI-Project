import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { ProvisionService } from '../services/provision.service';


@Component({
  selector: 'app-provisioning-category',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './provisioning-category.component.html',
  styleUrl: './provisioning-category.component.css'
})
export class ProvisioningCategoryComponent implements OnInit {

  category: string | null = null;
  downloadLink: string | null = null;
  form: any
  provisioningForm: any
  selectedServices: any[] = [];
  selectedOption!: string;
  options: { label: string, value: string }[] = [];
  // Default provisioning variables text
  isDisabled: boolean = false;
  selectedValue: string = '';
  isCustomEnv: boolean = false;
    envSelected: boolean =false;
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private provision: ProvisionService) { }

  ngOnInit(): void {

    // Retrieve the category from query parameters
    this.route.queryParams.subscribe(params => {
      this.category = params['category'];
      this.isDisabled = true;
      // Set the download link based on the category
      if (this.category === 'Gold') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-gold/Evoke-AI-Framework-Gold-Terraform-Modules/Evoke-AI-Framework-Gold-Terraform-Modules.zip';
        this.options = [
          { label: 'Azure Private Endpoint, ExpressRoute', value: 'Azure Private Endpoint, ExpressRoute' },
          { label: 'Azure Firewall Zone', value: 'Azure Firewall Zone' },
          { label: 'Azure Monitor (Premium), Prometheus & Grafana', value: 'Azure Monitor (Premium), Prometheus & Grafana' },
          { label: 'Azure App Service (Premium Tier)', value: 'Azure App Service (Premium Tier)' }
        ];
      } else if (this.category === 'Silver') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-silver/Evoke-AI-Framework-Silver-Terraform-Modules/Evoke-AI-Framework-Silver-Terraform-Modules.zip';
        this.options = [
          { label: 'Azure Key Vault', value: 'Azure Key Vault' },
          { label: 'Azure Front Door, Azure Private Link', value: 'Azure Front Door, Azure Private Link' },
          { label: 'Azure Cognitive Search, Azure AI Hub, Azure ML', value: 'Azure Cognitive Search, Azure AI Hub, Azure ML' },
          { label: 'Azure Service Mesh (Istio/OSM)', value: 'Azure Service Mesh (Istio/OSM)' },
          { label: 'Azure Monitor (Enhanced), Log Analytics', value: 'Azure Monitor (Enhanced), Log Analytics' }
        ];
      } else if (this.category === 'Bronze') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-bronze/Evoke-AI-Framework-Bronze-Terraform-Modules/Evoke-AI-Framework-Bronze-Terraform-Modules.zip';
        this.options = [
          { label: 'Storage Account', value: 'Storage Account' },
          { label: 'App Service', value: 'AppService' },
          { label: 'Azure Kubernetes Service (AKS)', value: 'Azure Kubernetes Service (AKS)' },
          { label: 'Azure Container Registry', value: 'Azure Container Registry' },
          { label: 'Azure Key Vault', value: 'Azure Key Vault' },
          { label: 'Application Insights', value: 'Application Insights' },
          { label: 'Azure Monitor', value: 'Azure Monitor' },
          { label: 'Azure Cognitive Search', value: 'Azure Cognitive Search' },
          { label: 'Cosmos DB', value: 'Cosmos DB' },
          { label: 'Azure Redis Cache', value: 'Azure Redis Cache' },
          { label: 'Azure Service Bus', value: 'Azure Service Bus' }
        ];

      }
    });
    //New form 
    this.provisioningForm = this.fb.group({
      projectDetails: this.fb.group({
        projectName: ['', [Validators.required, Validators.minLength(3)]],
        subscriptionId: ['', Validators.required],
        tenantId: ['', Validators.required],
        environment: ['', Validators.required],
        customEnvironment: ['']
      }),
      resourceGroup: this.fb.group({
        name: [''],
        region: ['', [Validators.required]]
      }),
      keyOffering: this.fb.group({
        KeyOfferings: ['']
      }),
      storageAccount: this.fb.group({
        accountName: [''],
        sku: ['', Validators.required]
      }),
      appService: this.fb.group({
        appName: [''],
        os: ['', Validators.required],
        languageStack: ['', Validators.required],
        planSku: ['', Validators.required]
      }),
      aks: this.fb.group({
        clusterName: [''],
        nodeCount: [0, Validators.required]
      }),
      acr: this.fb.group({
        registryName: ['', Validators.required]
      }),
      keyVault: this.fb.group({
        vaultName: ['']
      }),
      appInsights: this.fb.group({
        name: ['']
      }),
      monitor: this.fb.group({
        workspaceName: ['']
      }),
      cognitiveSearch: this.fb.group({
        searchName: [''],
        sku: ['', Validators.required]
      }),
      cosmosDb: this.fb.group({
        accountName: [''],
        api: ['', Validators.required]
      }),
      redisCache: this.fb.group({
        cacheName: [''],
        sku: ['', Validators.required]
      }),
      serviceBus: this.fb.group({
        namespaceName: [''],
        sku: ['', Validators.required]
      })
    });
  }
  //Environment Dropdown
  onSelectionChange(event: any) {
    this.envSelected = true;
    const selectedEnv = event.target.value;
    if (selectedEnv == 'custom') {
      this.isCustomEnv = true;
      this.provisioningForm.get('resourceGroup.name')?.setValue(`${this.provisioningForm.get('projectDetails.projectName')?.value}-${this.provisioningForm.get('projectDetails.customEnvironment')?.value}-rg`)
    }
    else {
      this.isCustomEnv = false
      this.provisioningForm.get('projectDetails.customEnvironment')?.setValue('');
      this.provisioningForm.get('resourceGroup.name')?.setValue(`${this.provisioningForm.get('projectDetails.projectName')?.value}-${selectedEnv}-rg`)
    } 
  }
  //Custom environment
  onCustomSelectionChange(event: any) {
    this.isCustomEnv = true;
    this.provisioningForm.get('resourceGroup.name')?.setValue(`${this.provisioningForm.get('projectDetails.projectName')?.value}-${this.provisioningForm.get('projectDetails.customEnvironment')?.value}-rg`)

  }
  //Resource Grop Name creation
  makeReadonly(): boolean {
      var env = this.environmentSelected()//(this.provisioningForm.get('projectDetails.environment')?.value == 'custom') ? (this.provisioningForm.get('projectDetails.customEnvironment')?.value) : null;
      console.log("selected Environment", env)
        this.provisioningForm.get('projectDetails.projectName')?.valueChanges.subscribe((value: any) => {
          const resourceGroupControl = this.provisioningForm.get('resourceGroup.name');
          if (value && value.trim() !== '') {
            // Set the resource group name if project name has a value
            resourceGroupControl?.setValue(`${value}-${env}-rg`);
          } else {
            // Clear the resource group name if project name is empty
            resourceGroupControl?.setValue('');
          }
        });
      return !!this.provisioningForm.get('projectDetails.projectName')?.value;
  }


  onCheckboxChange(event: any,value:any) {
    //const newformArray: FormArray = this.provisioningForm.get('KeyOfferings') as FormArray;
    if (event.target.checked) {
      this.selectedServices.push(event.target.value);
    }
    else {
      this.selectedServices = this.selectedServices.filter(item => item != value)
    }
  }

  environmentSelected(): string {
    var result = "null";
    if (this.provisioningForm.get('projectDetails.environment')?.value == 'custom') {
      result = this.provisioningForm.get('projectDetails.customEnvironment')?.value
    }
    else {
      result = this.provisioningForm.get('projectDetails.environment')?.value
    }
    return result;
  }

  createServiceName(ServicedName: string) {
    const ProjectName = this.provisioningForm.get('projectDetails.projectName').value;
      var env = this.environmentSelected();
      if (ServicedName == "storageAccount")
        this.provisioningForm.get('storageAccount.accountName')?.setValue(`${ProjectName}${env}sa`)
      if (ServicedName == "appService")
        this.provisioningForm.get('appService.appName')?.setValue(`${ProjectName}-${env}-appsvc`)
      if (ServicedName == "aks")
        this.provisioningForm.get('aks.clusterName')?.setValue(`${ProjectName}-${env}-aks`)
      if (ServicedName == "registryName")
        this.provisioningForm.get('acr.registryName')?.setValue(`${ProjectName}${env}acr`)
      if (ServicedName == "keyVault")
        this.provisioningForm.get('keyVault.vaultName')?.setValue(`${ProjectName}${env}kv`)
      if (ServicedName == "appInsights")
        this.provisioningForm.get('appInsights.name')?.setValue(`${ProjectName}-${env}-ai`)
      if (ServicedName == "monitor")
        this.provisioningForm.get('monitor.workspaceName')?.setValue(`${ProjectName}-${env}-monitor`)
      if (ServicedName == "cognitiveSearch")
        this.provisioningForm.get('cognitiveSearch.searchName')?.setValue(`${ProjectName}${env}search`)
      if (ServicedName == "cosmosDb")
        this.provisioningForm.get('cosmosDb.accountName')?.setValue(`${ProjectName}-${env}-appsvc`)
      if (ServicedName == "redisCache")
        this.provisioningForm.get('redisCache.cacheName')?.setValue(`${ProjectName}${env}cosmos`)
      if (ServicedName == "serviceBus")
        this.provisioningForm.get('serviceBus.namespaceName')?.setValue(`${ProjectName}-${env}-sbus`)
  }

  

  // Method to handle "Download Terraform Script" button click
  downloadTerraformScript(): void {

    this.provisioningForm.markAllAsTouched();
    const newformData = this.provisioningForm.value;
    console.log("newly created form ", newformData)
    console.log("converted Json data ", JSON.stringify(newformData))

    this.provision.generateZip(JSON.stringify(newformData)).subscribe((response: Blob) => {
      console.log("Response from BackEnd APi", response);
      if (this.downloadLink) {
        this.provision.generateZip(newformData).subscribe(
          (response: Blob) => {
            const url = window.URL.createObjectURL(response);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'terraform_workspace.zip';
            a.click();
            window.URL.revokeObjectURL(url);
            this.provisioningForm.reset();
          })
      }
    })
    //const provisioningVariableArray: FormArray = this.form.get('provisioningVariables')?.value as FormArray;
    //if (provisioningVariableArray!)
    //  this.form.provisioningVariables = provisioningVariableArray;
    //const formData = this.form.value;
    //console.log("Collected form data: ", formData);
    //if (this.downloadLink) {
    //  this.provision.generateZip(formData).subscribe(
    //    (response: Blob) => {
    //      const url = window.URL.createObjectURL(response);
    //      const a = document.createElement('a');
    //      a.href = url;
    //      a.download = 'terraform_workspace.zip';
    //      a.click();
    //      window.URL.revokeObjectURL(url);          
    //      const formArray: FormArray = this.form.get('KeyOfferings') as FormArray;
    //while (formArray.length !== 0) {
    //  formArray.removeAt(0);
    //}
    //      this.form.reset();
    //      this.form = this.fb.group({
    //        location: [''],
    //        projectName: [''],
    //        organisation: [''],
    //        subscriptionId: [''],
    //        tenantId: [''],
    //        resourceGroup: [''],
    //        KeyOfferings: this.fb.array([]),
    //        provisioningVariables: [this.defaultProvisioningVariables]
    //      });
    //    },
    //    error => {
    //      alert(`Download Failed: ${error.message}`);
    //    }
    //  );
    //}
  }
  isChecked(value: string): boolean {
    /*const formArray: FormArray = this.provisioningForm.get('KeyOfferings') as FormArray;*/
    return false; //this.provisioningForm.value.keyOffering.includes(value);
  }

  // Method to handle "Provision to DevOps" button click
  provisionToDevOps(): void {
    console.log('Provisioning to DevOps...');
    this.provisioningForm.markAllAsTouched();
    // Logic to trigger provisioning to DevOps
    alert('Provisioning to DevOps has been initiated!');
  }

 
 

}
