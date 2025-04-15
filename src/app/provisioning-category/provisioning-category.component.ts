import { Component } from '@angular/core';
import { Router,ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-provisioning-category',
  imports: [],
  templateUrl: './provisioning-category.component.html',
  styleUrl: './provisioning-category.component.css'
})
export class ProvisioningCategoryComponent {

  category: string | null = null;
  downloadLink: string | null = null;

  constructor(private router: Router,private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Retrieve the category from query parameters
    this.route.queryParams.subscribe(params => {
      this.category = params['category'];

      // Set the download link based on the category
      if (this.category === 'Gold') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-gold/Evoke-AI-Framework-Gold-Terraform-Modules/Evoke-AI-Framework-Gold-Terraform-Modules.zip';
      } else if (this.category === 'Silver') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-silver/Evoke-AI-Framework-Silver-Terraform-Modules/Evoke-AI-Framework-Silver-Terraform-Modules.zip';
      } else if (this.category === 'Bronze') {
        this.downloadLink = 'https://evokeaiframeworksg.blob.core.windows.net/evoke-ai-framework-bronze/Evoke-AI-Framework-Bronze-Terraform-Modules/Evoke-AI-Framework-Bronze-Terraform-Modules.zip';
      }
    });
  }
  
  // Method to handle "Download Terraform Script" button click
  downloadTerraformScript(): void {
    if (this.downloadLink) {
      const anchor = document.createElement('a');
      anchor.href = this.downloadLink;
      anchor.download = `${this.category}_provisioning.pdf`;
      anchor.click();
    }
  }

  // Method to handle "Provision to DevOps" button click
  provisionToDevOps(): void {
    console.log('Provisioning to DevOps...');
    // Logic to trigger provisioning to DevOps
    alert('Provisioning to DevOps has been initiated!');
  }

}
