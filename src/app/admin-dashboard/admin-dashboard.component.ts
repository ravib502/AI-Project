import { Component, HostListener, OnInit } from '@angular/core';
import { AdminDashboardService } from '../services/admin-dashboard.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';


@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  imports: [CommonModule,ReactiveFormsModule],
  styleUrls: ['./admin-dashboard.component.css'],
})


export class AdminDashboardComponent implements OnInit {
  projects: any[] = [];
  showProjectDialog = false; // Flag for popup visibility
  isEditMode = false; // Flag to differentiate between Add and Edit mode
  projectForm!: FormGroup; // Shared form for both Add and Edit
  editingProjectId!: number; // ID of the project being edited (used for updates)
  isDropdownVisible = false;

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



  constructor(private adminService: AdminDashboardService,private formBuilder: FormBuilder  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.initializeForm();

  }
  toggleDropdown(event: MouseEvent) {
    console.log("toggleDropdown");
    //event.stopPropagation(); // Prevent closing immediately
    this.isDropdownVisible = !this.isDropdownVisible;
  }
  onOptionClick(option: string, event: MouseEvent) {
    event.stopPropagation(); // Prevent closing immediately
    alert(`${option} clicked`);
    this.isDropdownVisible = false;
  }
  @HostListener('document:click')
  closeDropdown() {
    this.isDropdownVisible = false;
  }
  // Projects
  loadProjects(userId: number = 0): void {
    this.adminService.getProjects().subscribe((response:any) => {
      this.projects = response.data;  
      console.log('Fetched projects:', this.projects);
    });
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
      //project_status: ['',Validators.required],
      //priority_level: ['', Validators.required],
     // project_type: [''],
      //team_size: ['', [Validators.required]]
    });
  }

   // Open dialog for adding a project
   openAddProjectDialog(): void {
    this.showProjectDialog = true;
    this.isEditMode = false; // Set mode to Add
    this.projectForm.reset(); // Clear the form for new project
  }

  // Open dialog for editing a project
  openEditProjectDialog(project: any): void {
    this.showProjectDialog = true;
    this.isEditMode = true; // Set mode to Edit
    this.editingProjectId = project.projectId; // Store project ID
    this.projectForm.patchValue({
      project_name: project.project_name,
      description: project.description,
      start_date: project.start_date,
      end_date: project.end_date,
      //project_status: project.project_status,
      //priority_level: project.priority_level,
      //project_type: project.project_type,
      //team_size: project.team_size,
    }); // Populate form with project data
  }

  // Close dialog
  closeProjectDialog(): void {
    this.showProjectDialog = false;
  }

  // Submit form (handle both Add and Edit)
  submitProject(): void {
    debugger;
    if (this.projectForm.valid) {
      const projectData = this.projectForm.value;

      if (this.isEditMode) {
        // Update existing project
        this.adminService.updateProject(this.editingProjectId, projectData).subscribe((response) => {
          this.loadProjects(); // Reload projects
          this.closeProjectDialog(); // Close popup
          console.log('Updated project:', response);
        });
      } else {
        // Add new project
        this.adminService.addProject(projectData).subscribe((response) => {
          this.loadProjects(); // Reload projects
          this.closeProjectDialog(); // Close popup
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
  assignUserToProject(project:number, userId: number): void {
    //this.adminService.assignUserToProject(project, userId).subscribe((response) => {
      console.log('Assigned user to project:');
    //});
  }

  addSDLCPhase(projectId: number, phaseId: number): void {  }

}
