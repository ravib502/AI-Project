import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service'; 
import { CommonModule } from '@angular/common'; // Import CommonModule if needed

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'] // Corrected property name
})
export class HomeComponent {
  role: string | null = null;
  showLogout: boolean = false;
  username: string | null = null; // Username to display
  constructor(private router: Router,private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.userRole$.subscribe((role) => {
      this.role = role;
    });

    this.authService.username$.subscribe((username) => {
      this.username = username;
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
  
  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
}