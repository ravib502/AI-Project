import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequirementDataService } from '../services/requirement-data.service';
import { RequirementService } from '../services/requirement.service';
import { firstValueFrom } from 'rxjs';
import { BoardsService } from '../services/boards.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-requirement-gathering',
  templateUrl: './requirement-gathering.component.html',
  styleUrls: ['./requirement-gathering.component.css']
})
export class RequirementGatheringComponent {
  startVoiceInput() {
    throw new Error('Method not implemented.');
  }

  constructor(private dataService: RequirementDataService, private router: Router, private requirementService: RequirementService, private boardsService: BoardsService) { }

  selectedFiles: File[] = [];
  isAzureDialogOpen = false; // State to control modal visibility
  boards: string[] = []; // List of boards
  userStories: string[] = []; // List of user stories based on selected board
  selectedBoard: string | null = null; // Selected board
  selectedUserStory: string | null = null; // Selected user story
  requirementData: any = {
    documents: null,
    manualInput: '',
    selectedUseCase: [] as string[],
  };
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories', 'Generate Test Cases for Use Case'];

  getBoards(): void {
    this.boardsService.getBoards().subscribe((data) => {
      this.boards = data.map((board: { project: any; }) => board.project);
    });
  }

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
    this.getBoards();
    this.isAzureDialogOpen = true;
    document.body.classList.add('modal-open');
    this.userStories = []; // Clear user stories when opening the dialog
    this.selectedBoard = null;
    this.selectedUserStory = null;
    this.requirementData.manualInput = ''; // Clear manual input when opening the dialog
  }

  // Close the Azure dialog
  closeAzureDialog(): void {
    this.isAzureDialogOpen = false;
    document.body.classList.remove('modal-open');
  }

  // Handle board selection change
  onBoardChange(): void {
    this.userStories = [];
    if (this.selectedBoard) {
      this.boardsService.getUserStoriesfromAzureBoard(this.selectedBoard).subscribe((data) => {
        this.userStories = data.map((board: { fields: { 'System.Title': any; }; }) => board.fields['System.Title']);
      });
    } else {
      this.userStories = []; // Clear user stories if no board is selected
    }
  }

  removeHTMLTagsUsingTextContent(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  // Confirm the selection
  confirmAzureSelection(): void {
    if (this.selectedBoard && this.selectedUserStory) {
      // Populate the "Provide Input" field with pre-filled text
      this.boardsService.getUserStoriesfromAzureBoard(this.selectedBoard).subscribe((data) => {
        var userStory = data.filter((board: { fields: { 'System.Title': any; }; }) => board.fields['System.Title'] === this.selectedUserStory);
        if(userStory[0].fields['System.Description'] == null || userStory[0].fields['System.Description'] == undefined) {
          this.requirementData.manualInput = '';
        }
        else {
          this.requirementData.manualInput = this.removeHTMLTagsUsingTextContent(userStory[0].fields['System.Description']);
        }
      });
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
    else {
      if (this.selectedFiles.length > 0) {
        const blobUrls: string[] = [];
        for (const file of this.selectedFiles) {
          const res = await firstValueFrom(this.requirementService.uploadDocument(file));
          if (res && res.url) {
            blobUrls.push(file.name);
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