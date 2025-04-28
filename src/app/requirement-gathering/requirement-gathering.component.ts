import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequirementDataService } from '../services/requirement-data.service';
import { RequirementService } from '../services/requirement.service';
import { firstValueFrom } from 'rxjs';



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

  constructor( private dataService: RequirementDataService,private router: Router,private requirementService: RequirementService) {}
  selectedFiles: File[] = [];
  requirementData: any = {
    documents: null,
    manualInput:'',
    selectedUseCase: [] as string[],
  };
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories', 'Generate Test Cases for Use Case'];

onUseCaseChange(event: Event): void {
  const checkbox = event.target as HTMLInputElement;
  if (checkbox.checked) {
    this.requirementData.selectedUseCase.push(checkbox.value);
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

  async submitForm() {
    console.log('Form submitted:', this.requirementData);
    if (!this.requirementData.selectedUseCase.includes('Generate Requirements from Documents')) {
    this.dataService.setRequirementData(this.requirementData);
    this.router.navigate(['/preview-download']);
    }
    else{
      if(this.selectedFiles.length > 0){
        const blobUrls: string[] = [];
        for (const file of this.selectedFiles) {
          const res = await firstValueFrom(this.requirementService.uploadDocument(file));
          if (res && res.url) {
            blobUrls.push(res.url);
          }
      }
      this.requirementData.documents = blobUrls;
      this.requirementData.isDocumentsPreview = true;
      this.dataService.setRequirementData(this.requirementData);
      this.router.navigate(['/preview-download']);
    }
  } 
}
}