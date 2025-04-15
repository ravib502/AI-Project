import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-provisioning',
  imports: [],
  templateUrl: './provisioning.component.html',
  styleUrls: ['./provisioning.component.css'],
  standalone: true,
})
export class ProvisioningComponent {

  constructor( private router: Router) {}

  navigateToCategory(category: string): void {
    // Navigate to the ProvisioningCategoryComponent with the selected category
    this.router.navigate(['/provisioning-category'], { queryParams: { category } });

  }

}
