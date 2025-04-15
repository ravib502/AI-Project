import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequirementDataService } from '../services/requirement-data.service';


@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-requirement-gathering',
  templateUrl: './requirement-gathering.component.html',
  styleUrls: ['./requirement-gathering.component.css'] 
})
export class RequirementGatheringComponent  {
startVoiceInput() {
throw new Error('Method not implemented.');
}

  constructor( private dataService: RequirementDataService,private router: Router) {}
  selectedFiles: File[] = [];
  requirementData: any = {
    documents: null,
    manualInput:'',
  };
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories', 'Generate Test Cases for Use Case'];
  selectedUseCase: string = '';
manualInput: any;


 
onUseCaseChange(event: Event): void {
  const checkbox = event.target as HTMLInputElement;
  if (checkbox.checked) {
    this.requirementData.selectedUseCases.push(checkbox.value);
  } else {
    this.requirementData.selectedUseCase = this.requirementData.selectedUseCase.filter(
      (useCase: string) => useCase !== checkbox.value
    );
  }
}


  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedFiles = Array.from(input.files); // Convert FileList to an array
    }
  }

  submitForm() {
    console.log('Form submitted:', this.requirementData);
    this.dataService.setRequirementData(this.requirementData);
    this.router.navigate(['/preview-download']);

  }
}
