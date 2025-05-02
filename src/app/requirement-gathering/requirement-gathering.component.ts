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
  isAzureDialogOpen = false; // State to control modal visibility
  boards: string[] = []; // List of boards
  userStories: string[] = []; // List of user stories based on selected board
  selectedBoard: string | null = null; // Selected board
  selectedUserStory: string | null = null; // Selected user story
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

  onIntegrationToolChange(selectedTool: string): void {
    if (selectedTool === 'JIRA') {
      window.open('https://ai-accelerator.evokeapps.com/genai-tcg', '_blank');
    }
  }

  openAzureDialog(): void {
    this.isAzureDialogOpen = true;
    document.body.classList.add('modal-open');

    // Fetch boards (mock data for now)
    this.boards = ['Practice Tasks', 'Evoke-ChatBOT', 'Evoke-AI_Framework','APEI'];
    this.userStories = []; // Clear user stories when opening the dialog
    this.selectedBoard = null;
    this.selectedUserStory = null;
  }

  // Close the Azure dialog
  closeAzureDialog(): void {
    this.isAzureDialogOpen = false;
    document.body.classList.remove('modal-open');
  }

  // Handle board selection change
  onBoardChange(): void {
    if (this.selectedBoard) {
      // Fetch user stories based on the selected board
      if (this.selectedBoard === 'Practice Tasks') {
        this.userStories = ['User Story 1.1', 'User Story 1.2'];
      } else if (this.selectedBoard === 'Evoke-ChatBOT') {
        this.userStories = ['User Story 2.1', 'User Story 2.2'];
      } else if (this.selectedBoard === 'Evoke-AI_Framework') {
        this.userStories = ['Evoke AI API Creation','Evoke AI Login Functionality', 'Evoke AI UI Creation', 'Evoke Logging Functionality'];
      } else if (this.selectedBoard === 'APEI') {
        this.userStories = ['User Story 4.1', 'User Story 4.2'];
      } else {
        this.userStories = []; // Clear user stories if no matching board is found
      }
    } else {
      this.userStories = []; // Clear user stories if no board is selected
    }
  }
  // Confirm the selection
  confirmAzureSelection(): void {

    if (this.selectedBoard && this.selectedUserStory) {
      // Populate the "Provide Input" field with pre-filled text
      this.requirementData.manualInput = `Generate test cases for login functionality of AI Framework application`;
    } else if (this.selectedBoard) {
      this.requirementData.manualInput = `Board: ${this.selectedBoard}`;
    } else {
      this.requirementData.manualInput = 'No board or user story selected.';
    }
    console.log('Selected Board:', this.selectedBoard);
    console.log('Selected User Story:', this.selectedUserStory);

    // Perform any action with the selected board and user story
    this.closeAzureDialog();
  }

  async submitForm() {
    console.log('Form submitted:', this.requirementData);
    if (!this.requirementData.selectedUseCase.includes('Generate Requirements from Documents')) {
      if (this.requirementData.integrationTool === 'Azure DevOps') {
        this.requirementData.manualInput = 'Generate Test cases for Azure DevOps integration'; // Default value for Azure DevOps
      } else {
        this.requirementData.manualInput = 'Generate Test cases for Login functionality of AI Framework application'; // Default value for other tools
      }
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