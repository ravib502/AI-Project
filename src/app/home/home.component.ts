import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  standalone: true, // Required for standalone component
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule, RouterModule] // <-- FIX: Import CommonModule for *ngIf, *ngFor
})
export class HomeComponent {
  constructor(private router: Router) {}

  isAdminRole(): boolean {
    // Replace this logic with your actual admin role check
    return true;
  }

  navigateToAdminDashboard() {
    this.router.navigate(['/admin-dashboard']);
  }

  navigateToRequirementGathering() {
    this.router.navigate(['/requirement-gathering']);
  }

  navigateToProvisioning() {
    this.router.navigate(['/provisioning']);
  }

  navigateToDevelopment() {
    this.router.navigate(['/development']);
  }

 
}
