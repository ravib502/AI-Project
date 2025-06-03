import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,ActivatedRoute, Route } from '@angular/router';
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
  isenable: boolean = false;
  isDisabled: boolean = false;
  selectedValue: string = '';
  isCustomEnv: boolean = false;
  envSelected: boolean = false;
  serviceOpted: number = 1;
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private provision: ProvisionService, private router: Router) { }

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
          { label: 'App Service Plan', value: 'App Service Plan' },
          { label: 'App Service', value: 'AppService' },
          { label: 'Azure Kubernetes Service', value: 'Azure Kubernetes Service (AKS)' },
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
        sku: ['', Validators.required],
        replication: ['', Validators.required]
      }),
      appServicePlan: this.fb.group({
        appPlanName: ['', Validators.required],
        planSku: ['', Validators.required]
      }),
      appService: this.fb.group({
        appName: [''],
        os: ['', Validators.required],
        languageStack: ['', Validators.required],
        planSku: ['', Validators.required],
        deploytype: ['', Validators.required]
      }),
      aks: this.fb.group({
        clusterName: [''],
        nodeCount: [0, [Validators.required, Validators.min(0), Validators.max(3), Validators.pattern("^[0-9]*$")]],
        dns: ['', [Validators.required]],
        nodevmsize: ['', [Validators.required]]
      }),
      acr: this.fb.group({
        registryName: ['', Validators.required],
        sku: ['', Validators.required]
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
        api: ['', Validators.required],
        offertype: ['', Validators.required],
      }),
      redisCache: this.fb.group({
        cacheName: [''],
        sku: ['', Validators.required] ,
        cache: [0, [Validators.required, Validators.min(0), Validators.max(5), Validators.pattern("^[0-9]*$")]]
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

  isenableKeyOffer():boolean {
    const projectName = this.provisioningForm.get('projectDetails.projectName')?.value;
    const environment = this.provisioningForm.get('projectDetails.environment')?.value;

    return !!(projectName && environment);
  }

  //Custom environment
  onCustomSelectionChange(event: any) {
    this.isCustomEnv = true;
    this.provisioningForm.get('resourceGroup.name')?.setValue(`${this.provisioningForm.get('projectDetails.projectName')?.value}-${this.provisioningForm.get('projectDetails.customEnvironment')?.value}-rg`)

  }

  //Resource Grop Name creation
  makeReadonly(): boolean {
    var env = this.environmentSelected();
      console.log("selected Environment", env)
        this.provisioningForm.get('projectDetails.projectName')?.valueChanges.subscribe((value: any) => {
          const resourceGroupControl = this.provisioningForm.get('resourceGroup.name');
          if (value && value.trim() !== '') {
            resourceGroupControl?.setValue(`${value}-${env}-rg`);
          } else {
            resourceGroupControl?.setValue('');
          }
        });
      return !!this.provisioningForm.get('projectDetails.projectName')?.value;
  }

  onCheckboxChange(event: any,value:any) {
    if (event.target.checked) {
      this.serviceOpted = this.serviceOpted+1;
      this.selectedServices.push(event.target.value);
      
    }
    else {
      this.selectedServices = this.selectedServices.filter(item => item != value)
      this.serviceOpted = this.serviceOpted-1;
      this.ServicesValueReset(value);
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
    const env = this.environmentSelected();

    switch (ServicedName) {
      case 'storageAccount':
        this.provisioningForm.get('storageAccount.accountName')?.setValue(`${ProjectName}${env}sa`.toLowerCase());
        break;
      case 'appService':
        this.provisioningForm.get('appService.appName')?.setValue(`${ProjectName}-${env}-appsvc`);
        break;
      case 'appServicePlan':
        this.provisioningForm.get('appServicePlan.appPlanName')?.setValue(`${ProjectName}-${env}-appsvcplan`);
        break;
      case 'aks':
        this.provisioningForm.get('aks.clusterName')?.setValue(`${ProjectName}-${env}-aks`);
        this.provisioningForm.get('aks.dns')?.setValue(`${ProjectName}aksdns`);
        break;
      case 'registryName':
        this.provisioningForm.get('acr.registryName')?.setValue(`${ProjectName}${env}acr`.toLowerCase());
        break;
      case 'keyVault':
        this.provisioningForm.get('keyVault.vaultName')?.setValue(`${ProjectName}${env}kv`.toLowerCase());
        break;
      case 'appInsights':
        this.provisioningForm.get('appInsights.name')?.setValue(`${ProjectName}-${env}-ai`);
        break;
      case 'monitor':
        this.provisioningForm.get('monitor.workspaceName')?.setValue(`${ProjectName}-${env}-monitor`);
        break;
      case 'cognitiveSearch':
        this.provisioningForm.get('cognitiveSearch.searchName')?.setValue(`${ProjectName}${env}search`.toLowerCase());
        break;
      case 'cosmosDb':
        this.provisioningForm.get('cosmosDb.accountName')?.setValue(`${ProjectName}-${env}-appsvc`.toLowerCase());
        break;
      case 'redisCache':
        this.provisioningForm.get('redisCache.cacheName')?.setValue(`${ProjectName}${env}cosmos`);
        break;
      case 'serviceBus':
        this.provisioningForm.get('serviceBus.namespaceName')?.setValue(`${ProjectName}-${env}-sbus`);
        break;
      default:
        // Optional: Handle unknown service name case
        console.warn('Unknown Service Name:', ServicedName);
        break;
    }

  }

  // Method to handle "Download Terraform Script" button click
  downloadTerraformScript(): void {
    const newformData = this.provisioningForm.value;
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
              this.isCustomEnv = false;
              this.selectedValue = '';
              this.serviceOpted = 1;
              console.log("selected services values before", this.selectedServices);
              this.selectedServices = [];
              console.log("selected services values after", this.selectedServices);
            })
        }
      })
  }

  ServicesValueReset(unCheckedService: string) {
    switch (unCheckedService) {
      case 'Storage Account':
        this.provisioningForm.get('storageAccount.sku')?.reset('');
        this.provisioningForm.get('storageAccount.replication')?.reset('');
        break;
      case 'appServicePlan':
        this.provisioningForm.get('appServicePlan.planSku')?.reset('');
        break;
      case 'AppService':
        this.provisioningForm.get('appService.os')?.reset('');
        this.provisioningForm.get('appService.languageStack')?.reset('');
        this.provisioningForm.get('appService.planSku')?.reset('');
        this.provisioningForm.get('appService.deploytype')?.reset('');
        break;
      case 'Azure Kubernetes Service (AKS)':
        this.provisioningForm.get('aks.nodeCount')?.reset('');
        break;
      case 'Azure Container Registry':
        this.provisioningForm.get('acr.registryName') ?.reset('');
        this.provisioningForm.get('acr.sku') ?.reset('');
        break;
      case 'Azure Key Vault':
        this.provisioningForm.get('keyVault.vaultName')?.reset('');
        break;
      case 'Application Insights':
        this.provisioningForm.get('appInsights.name')?.reset('');
        break;
      case 'Azure Monitor':
        this.provisioningForm.get('monitor.workspaceName')?.reset('');
        break;
      case 'Azure Cognitive Search':
        this.provisioningForm.get('cognitiveSearch.sku')?.reset('');
        break;
      case 'Cosmos DB':
        this.provisioningForm.get('cosmosDb.api')?.reset('');
        this.provisioningForm.get('cosmosDb.offertype')?.reset('');
        this.provisioningForm.get('cosmosDb.policy')?.reset('');
        break;
      case 'Azure Redis Cache':
        this.provisioningForm.get('redisCache.sku')?.reset('');
        this.provisioningForm.get('redisCache.cache')?.reset('');
        break;
      case 'Azure Service Bus':
        this.provisioningForm.get('serviceBus.sku')?.reset('');
        break;
      default:
        // Optional: You can add a default case if needed
        console.warn('Unknown Service Name:', unCheckedService);
        break;
    }

  }

  isChecked(value: string): boolean {
    return false; //this.provisioningForm.value.keyOffering.includes(value);
  }

  // Method to handle "Provision to DevOps" button click
  provisionToDevOps(): void {
    console.log('Provisioning to DevOps...');
    this.provisioningForm.markAllAsTouched();
    // Logic to trigger provisioning to DevOps
    alert('Provisioning to DevOps has been initiated!');
  }

  navigateToProvision() {
    this.router.navigate(['/provisioning']);
  }
}
