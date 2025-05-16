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
  displayProvideInputTextBox = true;
  displayDocuments= false;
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
  useCases: string[] = ['Generate Requirements from Project Goal', 'Generate Requirements from Documents', 'Generate User stories'];


  onUseCaseChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const selectedValue = (event.target as HTMLSelectElement).value;
    this.requirementData.selectedUseCase = [selectedValue];
    if (selectedValue === 'Generate Requirements from Documents') {
      this.displayProvideInputTextBox = false;
      this.displayDocuments= true;
    } else {
      this.displayProvideInputTextBox = true;
           this.displayDocuments= false;
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.selectedFiles = Array.from(input.files); // Convert FileList to an array
    }
  }

  removeHTMLTagsUsingTextContent(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }


  async submitForm() {
    console.log('Form submitted:', this.requirementData);
    if (!this.requirementData.selectedUseCase.includes('Generate Requirements from Documents')) {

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

    redirectToHome() {
    this.router.navigate(['/home']);
  }

 documents = [
    {
      name: 'file1.pdf',
      createdBy: 'test1',
      createdDate: new Date('2025-05-16'),
      modifiedBy: 'test1',
      modifiedDate: new Date('2025-05-16'),
      url: 'assets/evoke_ai_prompts_library.pdf'
    },
    {
      name: 'file2.pdf',
      createdBy: 'user2',
      createdDate: new Date('2025-05-10'),
      modifiedBy: 'user2',
      modifiedDate: new Date('2025-05-12'),
      url: '/path/to/file2.pdf'
    }
  ];

  downloadDocument(doc: any) {
    // Use FileSaver or simple anchor download
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.name;
    link.click();
    fetch(doc.url)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Failed to fetch the file: ${response.statusText}`);
        }
        return response.blob(); // Convert the response to a Blob
      })
      .then(blob => {
        // Create a temporary anchor element to trigger the download
        const anchor = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        anchor.href = objectUrl;
        anchor.download = 'evoke_ai_prompts_library.pdf'; // Name the file
        anchor.click();
        URL.revokeObjectURL(objectUrl); // Cleanup after download
      })
      .catch(error => {
        console.error('Error downloading the file:', error);
      });

  }

  deleteDocument(doc: any) {
    const confirmed = confirm(`Are you sure you want to delete "${doc.name}"?`);
    if (confirmed) {
      this.documents = this.documents.filter(d => d !== doc);
      // Optionally call backend to delete the file as well
    }
  }


  // downloadPromptLibrary(): void {
  //   const fileUrl = 'assets/evoke_ai_prompts_library.pdf'; // Path to the PDF file
  
  //   // Fetch the file using Fetch API
  //   fetch(fileUrl)
  //     .then(response => {
  //       if (!response.ok) {
  //         throw new Error(`Failed to fetch the file: ${response.statusText}`);
  //       }
  //       return response.blob(); // Convert the response to a Blob
  //     })
  //     .then(blob => {
  //       // Create a temporary anchor element to trigger the download
  //       const anchor = document.createElement('a');
  //       const objectUrl = URL.createObjectURL(blob);
  //       anchor.href = objectUrl;
  //       anchor.download = 'evoke_ai_prompts_library.pdf'; // Name the file
  //       anchor.click();
  //       URL.revokeObjectURL(objectUrl); // Cleanup after download
  //     })
  //     .catch(error => {
  //       console.error('Error downloading the file:', error);
  //     });
  // }
}