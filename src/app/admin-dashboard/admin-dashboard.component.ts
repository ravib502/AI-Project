import { Component, ElementRef, ViewChild,QueryList, ViewChildren,HostListener, OnInit, inject } from '@angular/core';
import { AdminDashboardService } from '../services/admin-dashboard.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  imports: [CommonModule,ReactiveFormsModule,FormsModule],
  styleUrls: ['./admin-dashboard.component.css'],
})


export class AdminDashboardComponent implements OnInit {
  projects: any[] = [];
  showProjectDialog = false; // Flag for popup visibility
  isEditMode: boolean = false; // Flag to differentiate between Add and Edit mode
  projectForm!: FormGroup; // Shared form for both Add and Edit
  editingProjectId!: number; // ID of the project being edited (used for updates)
  isDropdownVisible = false;
  dropdownVisibleIndex: number | null = null;
  tooltipStyles: { [key: string]: string } = {};
  currentPage = 1;
  itemsPerPage = 5;
  projectStatusCounts: { [key: string]: number } = {};
  //toastr = inject(ToastrService); 
  @ViewChildren('tooltipRef') tooltipRefs!: QueryList<ElementRef>;
  @ViewChildren('iconRef') iconRefs!: QueryList<ElementRef>;
  sdlcPhases = [
    { id: 1, phase: 'Requirements Gathering' },
    { id: 2, phase: 'Analysis & Design' },
    { id: 3, phase: 'Development' },
    { id: 4, phase: 'Testing' },
    { id: 5, phase: 'Provisioning' },
    { id: 6, phase: 'UAT' },
    { id: 7, phase: 'Release' },
    { id: 8, phase: 'Support' },
  ];
  selectedPhases: { [userId: number]: number[] } = {};
  teamSizes: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  showSuccess = false;
  messageToUser : string = '';
  project: any;
  projectStatusOptions = [
    { value: 'not_started', label: 'Not Started' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'on_hold', label: 'On Hold' },
  ];
  constructor(private adminService: AdminDashboardService,private formBuilder: FormBuilder) {}
  searchText: string = '';
  ngOnInit(): void {
    this.loadProjects();
    this.initializeForm();

  }
  toggleDropdown(event: Event, index: number): void {
    event.stopPropagation();
    this.dropdownVisibleIndex = this.dropdownVisibleIndex === index ? null : index;
  }
  toggleTooltip(index: number, event: MouseEvent): void {
    event.stopPropagation();
  
    // Toggle
    if (this.dropdownVisibleIndex === index) {
      this.dropdownVisibleIndex = null;
      return;
    }
  
    this.dropdownVisibleIndex = index;
  
    // Wait for Angular to render the tooltip
    setTimeout(() => this.positionTooltip(index), 0);
  }
  
  positionTooltip(index: number): void {
    const tooltipEl = this.tooltipRefs.toArray()[index]?.nativeElement;
    const iconEl = this.iconRefs.toArray()[index]?.nativeElement;
  
    if (!tooltipEl || !iconEl) return;
    this.tooltipStyles = {
      position: 'fixed',
      zIndex: '1000'
    };
  }

  @HostListener('document:click')
    closeTooltip(): void {
    this.dropdownVisibleIndex = null;
  }
  
  
  // Projects
  loadProjects(userId: number = 0): void {
    this.adminService.getProjects().subscribe((response:any) => {
      this.projects = response.data;  
      console.log('Fetched projects:', this.projects);
      this.countProjectStatuses(this.projects);
       console.log('Project Status Counts :', this.projectStatusCounts);
    });
  }
  get filteredProjects() {
    return this.projects.filter(project =>
      project.project_name.toLowerCase().includes(this.searchText.toLowerCase()) ||
      project.description.toLowerCase().includes(this.searchText.toLowerCase()) ||
      project.project_status.toLowerCase().includes(this.searchText)
    );
  }

exportTableToExcel(): void {
  const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.projects);
  const workbook: XLSX.WorkBook = {
    Sheets: { 'Projects': worksheet },
    SheetNames: ['Projects'],
  };

  const excelBuffer: any = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  });

  const blob: Blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  saveAs(blob, 'Project-data.xlsx');
}
  addProject(): void {
    this.adminService.addProject(this.projectForm).subscribe((project) => {
      this.projects.push(project);
      console.log('Added project:', project);
    });
  }

  initializeForm(): void {
    this.projectForm = this.formBuilder.group({
      project_name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
       project_status: [this.project?.project_status || '', Validators.required],
       onSite_teamSize: [''],
       offShore_teamSize: [''],
       project_manager: ['',Validators.required],
       delivery_manager: ['',Validators.required],
       client_name: ['',Validators.required],
       client_location: ['',Validators.required]
    });
  }

   // Open dialog for adding a project
   openAddProjectDialog(): void {
    this.showProjectDialog = true;
    this.isEditMode = false; // Set mode to Add
    this.projectForm.reset(); // Clear the form for new project
  }

  // Open dialog for editing a project
  openEditProjectDialog(projectId: any): void {
    this.showProjectDialog = true;
    this.isEditMode = true; // Set mode to Edit
    this.editingProjectId = projectId; // Store project ID   
     this.adminService.getProjectDetailsById(this.editingProjectId).subscribe((response:any) => {
      this.project = response; 
      this.projectForm.patchValue({
        project_name: this.project.project_name,
        description: this.project.description,
        start_date: this.formatDate(this.project.start_date),
        end_date: this.formatDate(this.project.end_date),
        project_status: this.getSelectedLabel(this.project.project_status),
        onSite_teamSize: this.project.onSite_teamSize,
        offShore_teamSize: this.project.offShore_teamSize,
        project_manager: this.project.project_manager,
        delivery_manager: this.project.delivery_manager,
        client_name: this.project.client_name,
        client_location: this.project. client_location
        }); // Populate form with project data
    });  
    this.loadProjects();  
  }
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; // returns yyyy-MM-dd
  }
  getSelectedLabel(project_status: string) {
    debugger;
    const option = this.projectStatusOptions.find(opt => opt.value === project_status);
    return option?.label || '';
  }
  // Close dialog
  closeProjectDialog(): void {
    this.showProjectDialog = false;
  }


  // Submit form (handle both Add and Edit)
  submitProject(): void {
    if (this.projectForm.valid) {
      const projectData = this.projectForm.value;

      if (this.isEditMode) {
        // Update existing project
        this.adminService.updateProject(this.editingProjectId, projectData).subscribe((response) => {
          this.loadProjects(); // Reload projects
          this.closeProjectDialog(); // Close popup
          this.triggerAlert(response.message);
          console.log('Updated project:', response);
        });
      } else {
        // Add new project
        this.adminService.addProject(projectData).subscribe((response) => {
          this.closeProjectDialog(); // Close popup
          this.loadProjects(); // Reload projects
          this.triggerAlert(response.message);
          console.log('Added project:', response);
        });
      }
    } else {
      console.error('Form is invalid:', this.projectForm.errors);
    }
  }

  deleteProject(projectId: number): void {
    this.adminService.deleteProject(projectId).subscribe({
      next: () => {
        this.projects = this.projects.filter((p) => p.id !== projectId);
        this.loadProjects(); 
        console.log('Deleted project with ID:', projectId);
      },
      error: (err) => {
        console.error('Error deleting project:', err);
        alert('Failed to delete the project. Please try again.');
      },
    });
  }
  triggerAlert(message: string) {
     Swal.fire({
      title: 'Success!',
      text: message,
      icon: 'success',
      confirmButtonText: 'OK'
    });
}
  assignUserToProject(project:number, userId: number): void {
    //this.adminService.assignUserToProject(project, userId).subscribe((response) => {
      console.log('Assigned user to project:');
    //});
  }

  addSDLCPhase(projectId: number, phaseId: number): void {  }

  get paginatedProjects() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredProjects.slice(start, start + this.itemsPerPage);
  }
  
  get totalPages() {
    return Math.ceil(this.filteredProjects.length / this.itemsPerPage);
  }
  
  goToPage(page: number) {
    this.currentPage = page;
  }

  countProjectStatuses(data: any[]) {
      this.projectStatusCounts = data.reduce((acc, project) => {
      let status = project.project_status;

      // Club "On Hold" and "Not Started" into "Upcoming"
      if (status === 'On Hold' || status === 'Not Started') {
        status = 'Upcoming';
      }

      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });
  }

}
