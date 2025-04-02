import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  projects: any[] = [
    { id: 1, name: 'Project AI ', description: 'Project AI',start_date:'01/12/2024',end_date:'01/08/2025',status:'In Devevelopment', manager: 'Manager A' },
    { id: 2, name: 'Project Timesheet', description: 'Project Timesheet',start_date:'01/12/2024',end_date:'01/05/2025',status:'In UAT', manager: 'Manager A' }
  ];

  users: any[] = [
    { id: 1, name: 'User A', email: 'usera@example.com', role: 'Developer' },
    { id: 2, name: 'User B', email: 'userb@example.com', role: 'Tester' },
    { id: 2, name: 'User B', email: 'userb@example.com', role: 'Business Analyst' }
  ];

  sdlcPhases: { id: number, phase: string }[] = [
    { id: 1, phase: 'Requirements Gathering' },
    { id: 2, phase: 'Analysis & Design' },
    { id: 3, phase: 'Development' },
    { id: 4, phase: 'Testing' },
    { id: 5, phase: 'Provisioning' },
    { id: 6, phase: 'UAT' },
    { id: 7, phase: 'Release' },
    { id: 8, phase: 'Support' }
  ];

  selectedPhases: { [userId: number]: number[] } = {}; // Tracks selected phases for each user

  constructor() {}

  ngOnInit(): void {}

  getProjects(): void {
    console.log('Fetching projects:', this.projects);
  }

  addProject(): void {
    const newProject = { id: this.projects.length + 1, name: 'New Project', description: 'New Description',start_date:'01/05/2024',end_date:'01/12/2025',status:'In Analysis', manager: 'New Manager' };
    this.projects.push(newProject);
    console.log('Added project:', newProject);
  }

  editProject(projectId: number): void {
    const project = this.projects.find(p => p.id === projectId);
    if (project) {
      project.name = 'Updated Name';
      project.description = 'Updated Description';
      project.start_date = '01/05/2024';
      project.end_date = '01/12/2025';  
      project.status = 'In Analysis';
      project.manager = 'Updated Manager';
      console.log('Updated project:', project);
    }
  }

  deleteProject(projectId: number): void {
    this.projects = this.projects.filter(p => p.id !== projectId);
    console.log('Deleted project with ID:', projectId);
  }

  getUsers(): void {
    console.log('Fetching users:', this.users);
  }

  addUser(): void {
    const newUser = { id: this.users.length + 1, name: 'New User', email: 'newuser@example.com', role: 'New Role' };
    this.users.push(newUser);
    console.log('Added user:', newUser);
  }

  editUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      user.name = 'Updated User';
      user.email = 'updated@example.com';
      user.role = 'Updated Role';
      console.log('Updated user:', user);
    }
  }

  deleteUser(userId: number): void {
    this.users = this.users.filter(u => u.id !== userId);
    console.log('Deleted user with ID:', userId);
  }

  togglePhase(userId: number, phaseId: number, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (!this.selectedPhases[userId]) {
      this.selectedPhases[userId] = [];
    }
    if (isChecked) {
      this.selectedPhases[userId].push(phaseId);
    } else {
      this.selectedPhases[userId] = this.selectedPhases[userId].filter(id => id !== phaseId);
    }
    console.log(`User ID ${userId} phases:`, this.selectedPhases[userId]);
  }

  savePhaseAssignment(userId: number): void {
    const assignedPhases = this.selectedPhases[userId] || [];
    console.log(`Assigned phases for User ID ${userId}:`, assignedPhases);
  }
}
