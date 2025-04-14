import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; 
import { CommonModule } from '@angular/common'; // Import CommonModule if needed

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'] // Corrected property name
})
export class HomeComponent {
  role: string | null = null;
  constructor(private router: Router,private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.userRole$.subscribe((role) => {
      this.role = role;
    });
  }
  isAdminRole(): boolean {
    return Number(this.role) === 1;
  }  
  
  navigateToRequirementGathering(): void {
    this.router.navigate(['/requirement-gathering']);
  }

  navigateToProvisioning(): void {
    this.router.navigate(['/provisioning']);
  }

  navigateToAdminDashboard(): void {
    this.router.navigate(['/admin-dashboard']);
  }

  navigateToDevelopment(): void {
    this.router.navigate(['/developement']);
  }
}