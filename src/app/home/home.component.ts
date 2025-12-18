import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service'; 
import { CommonModule } from '@angular/common'; // Import CommonModule if needed
import { AdminDashboardService } from '../services/admin-dashboard.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions, ChartTypeRegistry, ChartType  } from 'chart.js';
import { Subject, takeUntil } from 'rxjs';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,RouterModule,NgChartsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'] // Corrected property name
})
export class HomeComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  catalogues = [
    {
      title: 'Requirements',
      description: 'Capturing complete requirements to drive successful project outcomes.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToRequirementGathering(),
      allowedRoles: [1,2,3,5,6]
    },
    {
      title: 'Development',
      description: 'Define system behavior and designs for effective implementation.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToDevelopment(),
          allowedRoles: [1,2,3,6]
    },
    {
      title: 'Testing',
      description: 'Ensure quality and reliability through rigorous testing.',
      image: 'assets/icons/ipod.png',
      background: 'pink-bg',
      action: () => this.navigateToTesting(),
          allowedRoles: [1,2,4,5,6]
    },
    {
      title: 'Provisioning',
      description: 'Configuring systems and resources to enable smooth operations.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToProvisioning(),
          allowedRoles: [1,2,3,6]
    },
    {
      title: 'Analysis & Design',
      description: 'Analyze and design systems for optimal performance.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToAnalysis(),
          allowedRoles: [1,2,3,5,6]
    },
    {
      title: 'UAT',
      description: 'User Acceptance Testing for final validation.',
      image: 'assets/icons/ipod.png',
      background: 'pink-bg',
      action: () => this.navigateToUAT(),
          allowedRoles: [1,2,4,5,6]
    },
    {
      title: 'Release',
      description: 'Plan and execute seamless releases.',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToRelease(),
          allowedRoles: [1,2,4,3,6]
    },
    {
      title: 'Support',
      description: 'Provide ongoing support and maintenance.',
      image: 'assets/icons/analysis.png',
      background: 'green-bg',
      action: () => this.navigateToSupport(),
          allowedRoles: [1,2,4,5,3,6]
    },
       {
      title: 'EWS Dashboard',
      description: 'Evoke Workspace Dashboard',
      image: 'assets/icons/folder.png',
      background: 'yellow-bg',
      action: () => this.navigateToEWS(),
          allowedRoles: [1,2,6]
    }
  ];
  role: string | null = null;
  showLogout: boolean = false;
  username: string | null = null; // Username to display
  isAdmin: boolean = false;
  visibleCatalogues: {
background: any;
image: any; title: string; description: string; action: () => void; 
}[] = [];
  currentIndex = 0;
  visibleCount = 3;
  filteredCatalogues: any[] = []; 
  projectStatusCounts: { [key: string]: number } = {};

   pieChartType: 'pie' = 'pie';

  pieChartData: ChartData<'pie', number[], string> = {
    labels: [],
    datasets: []
  };

  pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
   plugins: {
    legend: {
      position: 'right',
      labels: {
        boxWidth: 20,
        padding: 15
      }
    }
  }
  };

userDonutChartData = {
  labels: ['Assigned', 'Unassigned'],
  datasets: [
    { data: [10, 5], backgroundColor: ['#20C997', '#E5E7EB'] }
  ]
};

userDonutChartLabels = ['Assigned', 'Unassigned'];

userDonutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '60%',
  plugins: {
    legend: {
      position: 'right' as const,
      labels: {
        boxWidth: 30,
        padding: 15
      }
    },
    tooltip: {
      enabled: true
    }
  }
};

userProjectDonutChartData = {
  labels: ['Not Started', 'Inprogress', 'Completed'],
  datasets: [
    { data: [2, 5, 3], backgroundColor: ['#F59E42', '#20C997', '#6366F1'] }
  ]
};

userProjectDonutChartLabels = ['Not Started', 'Inprogress', 'Completed'];

userProjectDonutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '60%',
  plugins: {
    legend: {
      position: 'right' as const,
      labels: {
        boxWidth: 30,
        padding: 15
      }
    },
    tooltip: {
      enabled: true
    }
  }
};

  constructor(private router: Router,private authService: AuthService,private adminService: AdminDashboardService) {
    this.updateVisibleCatalogues();
  }

updateVisibleCatalogues(): void {
  this.filteredCatalogues = this.catalogues.filter(catalogue =>
    Array.isArray(catalogue.allowedRoles) && catalogue.allowedRoles.includes(Number(this.role))
  );

  // Ensure currentIndex doesn't exceed filtered catalogue bounds
  if (this.currentIndex >= this.filteredCatalogues.length) {
    this.currentIndex = Math.max(0, this.filteredCatalogues.length - this.visibleCount);
  }

  this.visibleCatalogues = this.filteredCatalogues.slice(
    this.currentIndex,
    Math.min(this.currentIndex + this.visibleCount, this.filteredCatalogues.length)
  );
}

  scrollLeft(): void {
    if (this.currentIndex > 0) {
      this.currentIndex = Math.max(0, this.currentIndex - this.visibleCount);
      this.updateVisibleCatalogues();
    }
  }
 
  scrollRight(): void {
    const maxIndex = Math.max(0, this.filteredCatalogues.length - this.visibleCount);
    
    if (this.currentIndex < maxIndex) {
      this.currentIndex = Math.min(this.currentIndex + this.visibleCount, maxIndex);
      this.updateVisibleCatalogues();
    }
  }

  getEmptySlots(): any[] {
  const missing = this.visibleCount - this.visibleCatalogues.length;
  return Array(missing > 0 ? missing : 0).fill(null);
  }

  ngOnInit(): void {
    this.authService.userRole$.pipe(takeUntil(this.destroy$)).subscribe((role) => {
      this.role = role;
      this.updateVisibleCatalogues();
      this.loadProjectStatusData();
    });

    this.authService.username$.pipe(takeUntil(this.destroy$)).subscribe((username) => {
      this.username = username;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  isAdminRole(): boolean {
    return Number(this.role) === 1;
  }  

  navigateToRequirementGathering(): void {
    this.router.navigate(['/requirements']);
  }

  navigateToProvisioning(): void {
    this.router.navigate(['/provisioning']);
  }

  navigateToAdminDashboard(): void {
    this.router.navigate(['/admin-dashboard']);
  }
    navigateToUserDashboard(): void {
    this.router.navigate(['/user-dashboard']);
  }

  navigateToDevelopment(): void {
    this.router.navigate(['/developement']);
  }


  navigateToTesting(): void {
      this.router.navigate(['/testing']);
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

   navigateToEWS(): void {
     this.router.navigate(['/ews-packaging']);
  }
  
  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
  //  countProjectStatuses() {
  //   this.adminService.getProjects().subscribe((response:any) => {
  //     this.projectStatusCounts = response.data.reduce((acc: any, project:any) => {
  //     let status = project.project_status;
  //     acc[status] = (acc[status] || 0) + 1;
  //     return acc;
  //   }, {} as { [key: string]: number });
  //   });     
  // }

  loadProjectStatusData() {
    this.adminService.getProjects().pipe(takeUntil(this.destroy$)).subscribe((response: any) => {
      const projects = response.data;

      // Count projects per status
      const statusCounts = projects.reduce((acc: any, project: any) => {
        const status = project.project_status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Update pie chart data dynamically
      this.pieChartData = {
        labels: Object.keys(statusCounts),
        datasets: [{
          data: Object.values(statusCounts)
        }]
      };
    });
  }

}