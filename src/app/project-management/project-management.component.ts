import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-management.component.html',
  styleUrl: './project-management.component.css'
})
export class ProjectManagementComponent {
  selectedFiles: File[] = [];
  currentStep: number = 1;
    progress: number = 33;
    constructor(private router: Router) {}
  
    requirementData: any = {
      projectName: '',
      ProjectManager: '',
      projectType: '',
      priorityLevel: '',
      projectDeadline: '',
      summary: '',
      documents: null,
      manualInput:'',
    };
  
    nextStep() {
      if (this.currentStep < 3) {
        this.currentStep++;
        this.updateProgress();
      }
  
    }
  
    previousStep() {
      if (this.currentStep > 1) {
        this.currentStep--;
        this.updateProgress();
      }
    }
  
    updateProgress() {
      this.progress = (this.currentStep / 3) * 100;
    }
  
    onFileSelect(event: Event) {
      const input = event.target as HTMLInputElement;
      if (input.files) {
        this.selectedFiles = Array.from(input.files); // Convert FileList to an array
      }
    }
    goToStep(step: number) {
      if (step >= 1 && step <= 3) {
        this.currentStep = step;
        this.updateProgress();
      } else {
        console.error('Invalid step:', step);
      }
    }
  
    submitForm() {
      console.log('Form submitted:', this.requirementData);
    }

}
