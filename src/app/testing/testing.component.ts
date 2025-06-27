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
   userStories: { id: number; title: string; description: string }[] = [];
 tasks: { id: number; title: string; state: string }[] = [];
  selectedBoard: string | null = null; // Selected board
  selectedUserStory: string | null = null; // Selected user story
  selectedUserStoryId: number | null = null;
  selectedTask: string | null = null;
requirementData: any = {
  documents: null,
  manualInput: '',
  selectedUseCase: [] as string[],
  fromPage: 'testing'
};
generateTestCases: boolean = false;
selectedTaskId: string | null = null;
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories', 'Generate Test Cases for Use Case'];
selectedTech: string = '';
  technologies: string[] = ['Angular', '.NetCore', 'Python', 'Java', 'Node.js'];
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
  this.tasks = [];
  this.selectedUserStoryId = null;
  if (this.selectedBoard) {
    this.boardsService.getUserStoriesfromAzureBoard(this.selectedBoard).subscribe((data) => {
      console.log('User stories API response:', data);
      const stories = Array.isArray(data) ? data : data?.value ?? [];
      this.userStories = stories.map((story: any) => ({
        id: story.fields['System.Id'],
        title: story.fields['System.Title'],
        description: story.fields['System.Description'] ?? ''
      }));
    });
  }
  }

  removeHTMLTagsUsingTextContent(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  // Confirm the selection
  confirmAzureSelection(): void {
const selectedStory = this.userStories.find(
    s => s.id === Number(this.selectedUserStoryId)
  );
  const selectedTask = this.tasks.find(
    t => t.id === Number(this.selectedTaskId)
  );

  if (selectedTask) {
    this.requirementData.manualInput = selectedTask.title;
  } else if (selectedStory && this.selectedBoard) {
    this.requirementData.manualInput = this.removeHTMLTagsUsingTextContent(selectedStory.description);
  } else {
    this.requirementData.manualInput = 'No board, user story, or task selected.';
  }

  this.closeAzureDialog();

  }
 onChange(event: Event) {
  const newVal = (event.target as HTMLSelectElement).value;
  console.log('Changed to:', newVal);
  this.selectedTech = newVal;
}

  async submitForm() {
    if(this.requirementData.automatedTestCase)
    { 
      this.requirementData.manualInput= 'automate for : ' + this.requirementData.manualInput + "in " + this.selectedTech;

      //this.requirementData.manualInput = 'automated:' + "Generate automated test cases for the following Python user registration flow:Implement tests for user registration that triggers a registration email with a temporary password and a login link. Verify that the login link redirects to a change password screen, and ensure that after changing the password, the user can successfully log in."
    }
    else 
    {
      this.requirementData.manualInput = 'Generate test cases for ' + this.requirementData.manualInput;
    }
    console.log('Form submitted:', this.requirementData)

      this.dataService.setRequirementData(this.requirementData);
      this.router.navigate(['/preview-download']);
  }
  
  redirectToHome() {
    this.router.navigate(['/home']);
  }

onUserStoryChange(): void {
  this.tasks = [];
  const selectedStory = this.userStories.find(
    s => s.id === Number(this.selectedUserStoryId)
  );
  console.log(selectedStory, this.selectedUserStoryId);
  if (selectedStory) {
    this.boardsService.getTasksfromAzureBoard(selectedStory.id).subscribe((taskData) => {
      console.log('Tasks API response:', taskData);
      const tasks = Array.isArray(taskData) ? taskData : taskData?.value ?? [];
      // Now each task is { Id, Title, State }
    this.tasks = tasks
      .filter((task: any) => task.title)
      .map((task: any) => ({
        id: task.id,
        title: task.title,
        state: task.state
      }));
    });
  }
}
}
