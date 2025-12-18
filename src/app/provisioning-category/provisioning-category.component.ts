import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnInit, OnDestroy, ViewChild, computed, inject } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router,ActivatedRoute, Route } from '@angular/router';
import { ProvisionService } from '../services/provision.service';
import { LoaderService } from '../services/loader.service';
import { LoaderComponent } from '../loader/loader.component';


@Component({
  selector: 'app-provisioning-category',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './provisioning-category.component.html',
  styleUrl: './provisioning-category.component.css'
})
export class ProvisioningCategoryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @ViewChild('top') top!: ElementRef;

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
  loadingText: string = 'Loading... Please wait';
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private provision: ProvisionService, private router: Router, private loader: LoaderService) {}
  isLoading(): boolean {
    return this.loader.loading();
  }

  ngOnInit(): void {
    
    // Retrieve the category from query parameters
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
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
    this.provisioningForm = this.createProvisioningForm();

    // Initialize logic that was previously in makeReadonly
    this.provisioningForm.get('projectDetails.projectName')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value: any) => {
        const env = this.environmentSelected();
        const resourceGroupControl = this.provisioningForm.get('resourceGroup.name');
        if (value && value.trim() !== '') {
          resourceGroupControl?.setValue(`${value}-${env}-rg`);
        } else {
          resourceGroupControl?.setValue('');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  

  scrollToTop(): void {
    this.top?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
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

  createServiceName(serviceName: string) {
    const projectName = this.provisioningForm.get('projectDetails.projectName')?.value ?? '';
    const env = this.environmentSelected();

    const serviceNameMap = new Map<string, () => void>([
      ['storageAccount', () => {
        this.provisioningForm.get('storageAccount.accountName')?.setValue(`${projectName}${env}sa`.toLowerCase());
      }],
      ['appService', () => {
        this.provisioningForm.get('appService.appName')?.setValue(`${projectName}-${env}-appsvc`);
      }],
      ['appServicePlan', () => {
        this.provisioningForm.get('appServicePlan.appPlanName')?.setValue(`${projectName}-${env}-plan`);
      }],
      ['aks', () => {
        this.provisioningForm.get('aks.clusterName')?.setValue(`${projectName}-${env}-aks`);
        this.provisioningForm.get('aks.dns')?.setValue(`${projectName}aksdns`);
      }],
      ['registryName', () => {
        this.provisioningForm.get('acr.registryName')?.setValue(`${projectName}${env}acr`.toLowerCase());
      }],
      ['keyVault', () => {
        this.provisioningForm.get('keyVault.vaultName')?.setValue(`${projectName}${env}kv`.toLowerCase());
      }],
      ['appInsights', () => {
        this.provisioningForm.get('appInsights.name')?.setValue(`${projectName}-${env}-ai`);
      }],
      ['monitor', () => {
        this.provisioningForm.get('monitor.workspaceName')?.setValue(`${projectName}-${env}-monitor`);
      }],
      ['cognitiveSearch', () => {
        this.provisioningForm.get('cognitiveSearch.searchName')?.setValue(`${projectName}${env}search`.toLowerCase());
      }],
      ['cosmosDb', () => {
        this.provisioningForm.get('cosmosDb.accountName')?.setValue(`${projectName}${env}cosmos`.toLowerCase());
      }],
      ['redisCache', () => {
        this.provisioningForm.get('redisCache.cacheName')?.setValue(`${projectName}-${env}-redis`);
      }],
      ['serviceBus', () => {
        this.provisioningForm.get('serviceBus.namespaceName')?.setValue(`${projectName}-${env}-sbus`);
      }],
    ]);

    const fn = serviceNameMap.get(serviceName);
    if (fn) {
      fn();
    } else {
      console.warn('Unknown Service Name:', serviceName);
    }
  }


  // Method to handle "Download Terraform Script" button click
  downloadTerraformScript(): void {
    const newformData = this.provisioningForm.value;
    console.log("converted Json data ", JSON.stringify(newformData))
    if (this.downloadLink) {
      this.loader.show();
      this.provision.generateZip(newformData).pipe(takeUntil(this.destroy$)).subscribe(
        (response: Blob) => {
          console.log("Response from BackEnd APi", response);
          const url = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'terraform_workspace.zip';
          a.click();
          window.URL.revokeObjectURL(url);
          this.provisioningForm = this.createProvisioningForm();
          this.isCustomEnv = false;
          this.selectedValue = '';
          this.serviceOpted = 1;
          this.selectedServices = [];
          this.loader.hide();
        })
    }  
  }
  ServicesValueReset(unCheckedService: string):void {
    const resetMap = new Map<string, () => void>([
      ['Storage Account', () => {
        this.provisioningForm.get('storageAccount.sku')?.reset('');
        this.provisioningForm.get('storageAccount.replication')?.reset('');
      }],
      ['appServicePlan', () => {
        this.provisioningForm.get('appServicePlan.planSku')?.reset('');
      }],
      ['AppService', () => {
        this.provisioningForm.get('appService.os')?.reset('');
        this.provisioningForm.get('appService.languageStack')?.reset('');
        this.provisioningForm.get('appService.planSku')?.reset('');
        this.provisioningForm.get('appService.deploytype')?.reset('');
      }],
      ['Azure Kubernetes Service (AKS)', () => {
        this.provisioningForm.get('aks.nodeCount')?.reset('');
      }],
      ['Azure Container Registry', () => {
        this.provisioningForm.get('acr.registryName')?.reset('');
        this.provisioningForm.get('acr.sku')?.reset('');
      }],
      ['Azure Key Vault', () => {
        this.provisioningForm.get('keyVault.vaultName')?.reset('');
      }],
      ['Application Insights', () => {
        this.provisioningForm.get('appInsights.name')?.reset('');
      }],
      ['Azure Monitor', () => {
        this.provisioningForm.get('monitor.workspaceName')?.reset('');
      }],
      ['Azure Cognitive Search', () => {
        this.provisioningForm.get('cognitiveSearch.sku')?.reset('');
      }],
      ['Cosmos DB', () => {
        this.provisioningForm.get('cosmosDb.api')?.reset('');
        this.provisioningForm.get('cosmosDb.offertype')?.reset('');
        this.provisioningForm.get('cosmosDb.policy')?.reset('');
      }],
      ['Azure Redis Cache', () => {
        this.provisioningForm.get('redisCache.sku')?.reset('');
        this.provisioningForm.get('redisCache.cache')?.reset('');
      }],
      ['Azure Service Bus', () => {
        this.provisioningForm.get('serviceBus.sku')?.reset('');
      }]
    ]);

    const resetFn = resetMap.get(unCheckedService);
    if (resetFn) {
      resetFn();
    } else {
      console.warn('Unknown Service Name:', unCheckedService);
    }
  }

  provisionToDevOps(): void {
    console.log('Provisioning to DevOps...');
    this.provisioningForm.markAllAsTouched();
    // Logic to trigger provisioning to DevOps
    alert('Provisioning to DevOps has been initiated!');
  }

  navigateToProvision() {
    this.router.navigate(['/provisioning']);
  }
  private createProvisioningForm(): FormGroup {
    return this.fb.group({
      projectDetails: this.fb.group({
        projectName: ['', [Validators.required, Validators.minLength(3)]],
        subscriptionId: ['', Validators.required],
        tenantId: ['', Validators.required],
        environment: ['', Validators.required],
        customEnvironment: ['']
      }),
      resourceGroup: this.fb.group({
        name: [''],
        region: ['', Validators.required]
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
        dns: ['', Validators.required],
        nodevmsize: ['', Validators.required]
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
        sku: ['', Validators.required],
        cache: [0, [Validators.required, Validators.min(0), Validators.max(5), Validators.pattern("^[0-9]*$")]]
      }),
      serviceBus: this.fb.group({
        namespaceName: [''],
        sku: ['', Validators.required]
      })
    });
  }
}
