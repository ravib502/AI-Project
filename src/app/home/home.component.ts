import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service'; 
import { CommonModule } from '@angular/common'; // Import CommonModule if needed

@Component({
  standalone: true, // Required for standalone component
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule, RouterModule] // <-- FIX: Import CommonModule for *ngIf, *ngFor
})
export class HomeComponent {
  catalogues = [
    {
      title: 'Requirement Gathering',
      description: 'Capturing complete requirements to drive successful project outcomes.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToRequirementGathering()
    },
    {
      title: 'Provisioning',
      description: 'Configuring systems and resources to enable smooth operations.',
      image: 'assets/icons/ipod.png',
      background: 'pink-bg',
      action: () => this.navigateToProvisioning()
    },
    {
      title: 'Development',
      description: 'Define system behavior and designs for effective implementation.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToDevelopment()
    },
    {
      title: 'Testing',
      description: 'Ensure quality and reliability through rigorous testing.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToTesting()
    },
    {
      title: 'Analysis & Design',
      description: 'Analyze and design systems for optimal performance.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToAnalysis()
    },
    {
      title: 'UAT',
      description: 'User Acceptance Testing for final validation.',
      image: 'assets/icons/ipod.png',
      background: 'pink-bg',
      action: () => this.navigateToUAT()
    },
    {
      title: 'Release',
      description: 'Plan and execute seamless releases.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToRelease()
    },
    {
      title: 'Support',
      description: 'Provide ongoing support and maintenance.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToSupport()
    }
  ];
  role: string | null = null;
  showLogout: boolean = false;
  username: string | null = null; // Username to display
  visibleCatalogues: {
background: any;
image: any; title: string; description: string; action: () => void; 
}[] = [];
  currentIndex = 0;
  visibleCount = 3; 
  constructor(private router: Router,private authService: AuthService) {
    this.updateVisibleCatalogues();
  }

  updateVisibleCatalogues(): void {
    this.visibleCatalogues = this.catalogues.slice(this.currentIndex, this.currentIndex + this.visibleCount);
  }

  scrollLeft(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.updateVisibleCatalogues();
    }
  }

  scrollRight(): void {
    if (this.currentIndex + this.visibleCount < this.catalogues.length) {
      this.currentIndex++;
      this.updateVisibleCatalogues();
    }
  }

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

  navigateToProvisioning() {
    this.router.navigate(['/provisioning']);
  }

  navigateToDevelopment() {
    this.router.navigate(['/development']);
  }

  navigateToDevelopment(): void {
    this.router.navigate(['/developement']);
  }

  
  navigateToTesting(): void {
    console.log('Navigate to Testing');
  }

  navigateToAnalysis(): void {
    console.log('Navigate to Analysis & Design');
  }

  navigateToUAT(): void {
    console.log('Navigate to UAT');
  }

  navigateToRelease(): void {
    console.log('Navigate to Release');
  }

  navigateToSupport(): void {
    console.log('Navigate to Support');
  }
  
  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
}
