import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequirementDataService } from '../services/requirement-data.service';
import { RequirementService } from '../services/requirement.service';
import { firstValueFrom, from } from 'rxjs';
import { BoardsService } from '../services/boards.service';
import { AdminDashboardService } from '../services/admin-dashboard.service';

@Component({
  selector: 'app-testing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './testing.component.html',
  styleUrl: './testing.component.css'
})
export class TestingComponent {

 startVoiceInput() {
    throw new Error('Method not implemented.');
  }
  displayProvideInputTextBox = true;
  displayDocuments= false;
  constructor(private adminService:AdminDashboardService,private dataService: RequirementDataService, private router: Router, private requirementService: RequirementService, private boardsService: BoardsService) { }
 projects: string[] = [];
  isAzureDialogOpen = false; // State to control modal visibility
  boards: string[] = []; // List of boards
  userStories: string[] = []; // List of user stories based on selected board
  selectedBoard: string | null = null; // Selected board
  selectedUserStory: string | null = null; // Selected user story
  requirementData: any = {
    documents: null,
    manualInput: '',
    selectedUseCase: [] as string[],
    fromPage: 'testing'
  };
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories', 'Generate Test Cases for Use Case'];

ngOnInit(): void {
  this.adminService.getProjects().subscribe((data: any) => {
    console.log('Projects API response:', data);
    // Now inspect the structure in the browser console
    // For example, if data is { data: [...] }
    this.projects = Array.isArray(data)
      ? data.map(project => project.project_name)
      : Array.isArray(data?.data)
        ? data.data.map((project: { project_name: any; }) => project.project_name)
        : [];
  });
}

  getBoards(): void {
    this.boardsService.getBoards().subscribe((data) => {
      this.boards = data.map((board: { project: any; }) => board.project);
    });
  }


  onIntegrationToolChange(selectedTool: string): void {
    if (selectedTool === 'JIRA') {
      window.open('https://ai-accelerator.evokeapps.com/genai-tcg', '_blank');
    }
  }

  openAzureDialog(): void {
     this.requirementData.selectedUseCase = 'Generate Test Cases for Use Case';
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
        if (userStory[0].fields['System.Description'] == null || userStory[0].fields['System.Description'] == undefined) {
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
    console.log('Form submitted:', this.requirementData)

      this.dataService.setRequirementData(this.requirementData);
      this.router.navigate(['/preview-download']);
  }
  
  redirectToHome() {
    this.router.navigate(['/home']);
  }
}
