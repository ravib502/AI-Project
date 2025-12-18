import { Component, ElementRef, ViewChild,QueryList, ViewChildren,HostListener, OnInit, OnDestroy, inject } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AdminDashboardService } from '../services/admin-dashboard.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-admin-dashboard,app-status-filter,app-filter-tooltip',
  templateUrl: './admin-dashboard.component.html',
  imports: [CommonModule,ReactiveFormsModule,FormsModule],
  styleUrls: ['./admin-dashboard.component.css'],
})


export class AdminDashboardComponent implements OnInit, OnDestroy { 
  private destroy$ = new Subject<void>();
  projects: any[] = [];
  showProjectDialog = false; // Flag for popup visibility
  showUserDialog = false; 
  isEditMode: boolean = false; // Flag to differentiate between Add and Edit mode
  projectForm!: FormGroup; // Shared form for both Add and Edit
  editingProjectId!: number; // ID of the project being edited (used for updates)
  isDropdownVisible = false;
  dropdownVisibleIndex: number | null = null;
  tooltipStyles: { [key: string]: string } = {};
  currentPage = 1;
  itemsPerPage = 5 ;
  totalRecords = 50;
  projectStatusCounts: { [key: string]: number } = {};
  statuses = ['Completed', 'In Progress', 'On Hold', 'Not Started'];
  selectedStatuses: string[] = [];
  showTooltip = false;
  startDate: string = '';
  endDate: string = '';
  pageSizeOptions = [5, 10, 25, 50];
  showProjectDetailsModal = false;
  selectedProject: any = {};
  @ViewChild('icon', { static: false }) iconRef!: ElementRef;
  @ViewChild('tooltip', { static: false }) tooltipRef!: ElementRef;
  
  toggleTooltip1() {
    this.showTooltip = !this.showTooltip;
  }

  toggleStatus(status: string, checked: boolean) {
    if (checked) {
      this.selectedStatuses.push(status);
    } else {
      this.selectedStatuses = this.selectedStatuses.filter(s => s !== status);
    }
  }
  
  onStatusChange(event: Event, status: string) {
  const isChecked = (event.target as HTMLInputElement).checked;
  this.toggleStatus(status, isChecked);
  }

  @HostListener('document:click', ['$event.target'])
  onOutsideClick(target: HTMLElement) {
    if (
      this.showTooltip &&
      !this.iconRef?.nativeElement.contains(target) &&
      !this.tooltipRef?.nativeElement.contains(target)
    ) {
      this.showTooltip = false;
    }
  }
  //toastr = inject(ToastrService); 
  @ViewChildren('tooltipRef') tooltipRefs!: QueryList<ElementRef>;
  @ViewChildren('iconRef') iconRefs!: QueryList<ElementRef>;

 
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
  constructor(private adminService: AdminDashboardService,private formBuilder: FormBuilder) {}
  searchText: string = '';
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  ngOnInit(): void {
    this.loadProjects();
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
  
    //if (!tooltipEl || !iconEl) return;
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
    this.adminService.getProjects().pipe(takeUntil(this.destroy$)).subscribe((response:any) => {
      this.projects = response.data; 
      this.totalRecords = response.data.length;
      this.countProjectStatuses(this.projects);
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
    this.adminService.addProject(this.projectForm).pipe(takeUntil(this.destroy$)).subscribe((project) => {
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

    // Open dialog for adding a project
   openAssignUserDialog(project_name: any): void {
    this.showUserDialog = true;
    this.projectForm.reset(); // Clear the form for new assignment
  }

  // Open dialog for editing a project
  openEditProjectDialog(projectId: any): void {
    this.showProjectDialog = true;
    this.isEditMode = true; // Set mode to Edit
    this.editingProjectId = projectId; // Store project ID   
     this.adminService.getProjectDetailsById(this.editingProjectId).pipe(takeUntil(this.destroy$)).subscribe((response:any) => {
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
    const option = this.projectStatusOptions.find(opt => opt.label === project_status);
    return option?.label || '';
  }
  // Close dialog
  closeProjectDialog(): void {
    this.showProjectDialog = false;
  }

   closeUserDialog(): void {
    this.showUserDialog = false;
  }
 closeFilterPopUp(): void {
    this.showTooltip = false;
  }

 clearFilters() {
  this.selectedStatuses = [];
  this.startDate = '';
  this.endDate = '';
}
  // Submit form (handle both Add and Edit)
  submitProject(): void {
    if (this.projectForm.valid) {
      const projectData = this.projectForm.value;

      if (this.isEditMode) {
        // Update existing project
        this.adminService.updateProject(this.editingProjectId, projectData).pipe(takeUntil(this.destroy$)).subscribe((response) => {
          this.loadProjects(); // Reload projects
          this.closeProjectDialog(); // Close popup
          this.triggerAlert(response.message);
        });
      } else {
        // Add new project
        this.adminService.addProject(projectData).pipe(takeUntil(this.destroy$)).subscribe((response) => {
          this.closeProjectDialog(); // Close popup
          this.loadProjects(); // Reload projects
          this.triggerAlert(response.message);
        });
      }
    } else {
      console.error('Form is invalid:', this.projectForm.errors);
    }
  }

  deleteProject(projectId: number): void {
    this.adminService.deleteProject(projectId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.projects = this.projects.filter((p) => p.id !== projectId);
        this.triggerAlert("Deleted project success");
        this.loadProjects(); 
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
  assignUserToProject(): void {
    //this.adminService.assignUserToProject(project, userId).subscribe((response) => {
      console.log('Assigned user to project:');
    //});
  }

    onCheckboxChange(event: any) {
  }

  addSDLCPhase(projectId: number, phaseId: number): void {  }
  get paginatedProjects() {
     const start = (this.currentPage - 1) * this.itemsPerPage;
   
return this.filteredProjects.filter(project => {
      const statusMatch =
        this.selectedStatuses.length === 0 ||
        this.selectedStatuses.includes(project.project_status);

      const dateMatch =
        (!this.startDate || project.start_date >= this.startDate) &&
        (!this.endDate || project.end_date <= this.endDate);

      return statusMatch && dateMatch;
    }).slice(start, start + this.itemsPerPage);
  }
  
  get totalPages() {
    const filtered = this.filteredProjects.filter(project => {
    const statusMatch =
      this.selectedStatuses.length === 0 ||
      this.selectedStatuses.includes(project.project_status);

    const dateMatch =
      (!this.startDate || project.start_date >= this.startDate) &&
      (!this.endDate || project.end_date <= this.endDate);

    return statusMatch && dateMatch;
  });
    return Math.ceil(filtered.length / this.itemsPerPage);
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
   get startEntry() {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endEntry() {
    const end = this.currentPage * this.itemsPerPage;
    return end > this.totalRecords ? this.totalRecords : end;
  }
  sortBy(column: string) {
    if (this.sortColumn === column) {
      // Toggle direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // New column, default to ascending
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.projects.sort((a, b) => {
      const valueA = a[column].toLowerCase();
      const valueB = b[column].toLowerCase();

      if (this.sortDirection === 'asc') {
        return valueA.localeCompare(valueB);
      } else {
        return valueB.localeCompare(valueA);
      }
    });
  }

  cleanStatus(status: string): string {
    if (!status) return '';
    return status.replace(/\s+/g, '');
  }

  onPageSizeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.itemsPerPage = +value;
    this.currentPage = 1;
  }
  openProjectDetails(project: any){
    this.selectedProject = project;
    this.showProjectDetailsModal = true;
    console.log("projectIdprojectIdprojectIdprojectId",project);
  }

  closeModal() {
    this.showProjectDetailsModal = false;
  }

}
