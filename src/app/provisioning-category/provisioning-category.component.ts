import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { ProvisionService } from '../services/provision.service';


@Component({
  selector: 'app-provisioning-category',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './provisioning-category.component.html',
  styleUrl: './provisioning-category.component.css'
})
export class ProvisioningCategoryComponent implements OnInit{

  category: string | null = null;
  downloadLink: string | null = null;
  form: any
  selectedOption!: string;
  options: any[]=[]
  // Default provisioning variables text
  defaultProvisioningVariables: string =
   `acr_name  = "evokeaiframeworkacr"
    aks_name = "evoke-aiframework-aks"
    servicebus_name = "evoke-aiframework-servicebus"
    app_service_name = "evoke-aiframework-appservice"
    cognitive_search_name = "evoke-aiframework-cognitive-search"
    cognitive_search_sku = "standard"
    cosmosdb_account_name = "cosmosdb-default"
    cosmosdb_kind = "GlobalDocumentDB"
    cosmosdb_offer_type = "Standard"
    monitor_name = "monitor-default"
    insights_name = "evoke-aiframework-insights-default"
    redis_name = "evoke-aiframework-redis"
    capacity = 1
    family = "C"
    sku_name = "Basic"`;
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private provision: ProvisionService) {}

  ngOnInit(): void {
    form: FormGroup;

    // Retrieve the category from query parameters
    this.route.queryParams.subscribe(params => {
      this.category = params['category'];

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
          {label: 'Azure App Service (Single Instance)', value: 'Azure App Service (Single Instance)'},
          { label: 'Azure SQL Database, Blob Storage', value: 'Azure SQL Database, Blob Storage' },
          { label: 'API Gateway', value: 'API Gateway' },
          { label: 'Basic Firewall, RBAC', value: 'Basic Firewall, RBAC' },
          { label: 'Azure Monitor (Basic Tier)', value: 'Azure Monitor (Basic Tier)' }
        ];
        
      }
    });

    this.form = this.fb.group({
      location: [''],
      projectName: [''],
      organisation: [''],
      subscriptionId: [''],
      tenantId: [''],
      resourceGroup: [''],
      KeyOfferings: this.fb.array([]),
      provisioningVariables: [this.defaultProvisioningVariables] 
    });
  }

  onCheckboxChange(event: any) {
    const formArray: FormArray = this.form.get('KeyOfferings') as FormArray;
     
    if (event.target.checked) {
      formArray.push(new FormControl(event.target.value));      
    }
  }

  // Method to handle "Download Terraform Script" button click
  downloadTerraformScript(): void {
    const provisioningVariableArray: FormArray = this.form.get('provisioningVariables')?.value as FormArray;
    if (provisioningVariableArray!)
      this.form.provisioningVariables = provisioningVariableArray;
    const formData = this.form.value;
    console.log("Collected form data: ", formData);
    if (this.downloadLink) {

      this.provision.generateZip(formData).subscribe(
        (response: Blob) => {
          const url = window.URL.createObjectURL(response);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'terraform_workspace.zip';
          a.click();
          window.URL.revokeObjectURL(url);          
          const formArray: FormArray = this.form.get('KeyOfferings') as FormArray;
    while (formArray.length !== 0) {
      formArray.removeAt(0);
    }
          this.form.reset();
          this.form = this.fb.group({
            location: [''],
            projectName: [''],
            organisation: [''],
            subscriptionId: [''],
            tenantId: [''],
            resourceGroup: [''],
            KeyOfferings: this.fb.array([]),
            provisioningVariables: [this.defaultProvisioningVariables]
          });
        },
        error => {
          alert(`Download Failed: ${error.message}`);
        }
      );
    }
  }
  isChecked(value: string): boolean {
    const formArray: FormArray = this.form.get('KeyOfferings') as FormArray;
    return formArray.value.includes(value);
  }

  // Method to handle "Provision to DevOps" button click
  provisionToDevOps(): void {
    console.log('Provisioning to DevOps...');
    // Logic to trigger provisioning to DevOps
    alert('Provisioning to DevOps has been initiated!');
  }

 
 

}
