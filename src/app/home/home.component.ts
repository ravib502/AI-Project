import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'] // Corrected property name
})
export class HomeComponent {
  constructor(private router: Router) {}

  navigateToRequirementGathering(): void {
    this.router.navigate(['/requirement-gathering']);
    //window.location.href = 'https://evoke-ai-delivery-app.azurewebsites.net';

  }

  navigateToProvisioning(): void {
    this.router.navigate(['/provisioning']);
  }

  navigateToAdminDashboard(): void {
    this.router.navigate(['/admin-dashboard']);
  }
}