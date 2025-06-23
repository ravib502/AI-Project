import { CommonModule } from '@angular/common';
import { Component, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequirementDataService } from '../services/requirement-data.service';
import { RequirementService } from '../services/requirement.service';
import { firstValueFrom } from 'rxjs';
import { BoardsService } from '../services/boards.service';
import { AdminDashboardService } from '../services/admin-dashboard.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-requirement-gathering',
  templateUrl: './requirement-gathering.component.html',
  styleUrls: ['./requirement-gathering.component.css']
})
export class RequirementGatheringComponent {
  projects: string[] = [];
  contentTypes: string[] = ['Text', 'Audio', 'Documents'];
  selectedContentTypes: { [key: string]: boolean } = {
    Text: false,
    Audio: false,
    Documents: false
  };
  acceptedDocTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  acceptedDocExtensions = ['.pdf', '.docx', '.txt'];
  displayDocuments = false;
  recognition: any;
  constructor(private adminService: AdminDashboardService, private dataService: RequirementDataService, private router: Router,
    private requirementService: RequirementService,
    private ngZone: NgZone) {
    const { webkitSpeechRecognition }: any = window as any;
    this.recognition = new webkitSpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.lang = 'en-US';
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;
    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      this.ngZone.run(() => {
        if (this.requirementData.manualInput) {
          // Append with a space
          this.requirementData.manualInput += ' ' + transcript;
        } else {
          // Set it directly if it's empty or undefined
          this.requirementData.manualInput = transcript;
        }
      });
    };
    this.recognition.onerror = (event: any) => {
      console.error(event.error);
      this.ngZone.run;
    };
    this.recognition.onend = () => {
      this.ngZone.run;
    };
  }
  startListening(): void {
    this.recognition.start();
  }


  selectedFiles: { file: File; name: string; size: number; progress: number }[] = [];
  requirementData: any = {
    documents: null,
    manualInput: '',
    selectedUseCase: [] as string[],
    fromPage: `requirement-gathering`
  };
  isDragOver = false;
  get selectedTypes(): string[] {
    return Object.keys(this.selectedContentTypes).filter(key => this.selectedContentTypes[key]);
  }
  onContentTypeChange() {
    // You can perform actions based on selectedTypes
    console.log('Selected Content Types:', this.selectedTypes);
  }
  useCases: string[] = ['Generate Requirement Document', 'Generate User stories'];
  audios: { fileName: string; url: string; isStatic: boolean; isActive: boolean; file: File | null }[] = [
  ];

  selectedFile: File | null = null;
  fileData: ArrayBuffer | null = null;
  functionalOptions: string[] = [
    'User Access Management',
    'CRUD Operations',
    'Role-Based Access Control',
    'Reporting & Analytics',
    'Data Entry & Validation',
    'External API Integration',
    'Workflow Management',
    'Notifications & Alerts'
  ];

  nonFunctionalOptions: string[] = [
    'Performance',
    'Security',
    'Usability / Accessibility',
    'Scalability',
    'Availability / Uptime',
    'Reliability / Fault Tolerance',
    'Maintainability',
    'Compliance & Regulatory Requirements'
  ];

  projectContextOptions: string[] = [
    'Project Overview',
    'System Architecture',
    'Support & Maintenance',
    'Stakeholder Identification',
    'Glossary / Terminology'
  ];

  technicalDetailsOptions: string[] = [
    'Data Requirements',
    'Build & Release Setup',
    'Backup & Disaster Recovery',
    'Audit & Logging Requirements'
  ];

  selectedFunctional: { [key: string]: boolean } = {};
  selectedNonFunctional: { [key: string]: boolean } = {};
  selectedProjectContext: { [key: string]: boolean } = {};
  selectTechnicalDetails: { [key: string]: boolean } = {};
  selectionError = false;

  customRequirementEnabled: boolean = false;
  customRequirementText: string = '';

  ngOnInit(): void {
    this.adminService.getProjects().subscribe((data: any) => {
      this.projects = Array.isArray(data)
        ? data.map(project => project.project_name)
        : Array.isArray(data?.data)
          ? data.data.map((project: { project_name: any; }) => project.project_name)
          : [];
    });
  }
  onChangeToClear(_: any): void {
    this.selectedFunctional = {};
    this.selectedNonFunctional = {};
    this.selectedProjectContext = {};
    this.selectTechnicalDetails = {};
    this.customRequirementEnabled = false;
    this.customRequirementText = '';
  }
  onUseCaseChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const selectedValue = (event.target as HTMLSelectElement).value;
    this.requirementData.selectedUseCase = [selectedValue];
    if (selectedValue === 'Generate User stories') {
      this.requirementData.manualInput = 'Generate user stories for ';
    }
    else {
      this.requirementData.manualInput = 'Generate requirement document for ';
    }

    // Clear checkbox selections if not "Generate Requirement Document"
    if (selectedValue !== 'Generate Requirement Document') {
      this.clearRequirementSelections();
    }
  }

  removeHTMLTagsUsingTextContent(html: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  documents: Array<{
    file: File;
    fileName: string;
    size: number;
    uploading?: boolean;
    progress?: number;
    isStatic?: boolean;
    isActive?: boolean;
  }> = [];
  onDragOver(event: DragEvent): void {
    event.preventDefault(); // Prevent default to allow drop
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    this.isDragOver = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault(); // Prevent default to stop browser from opening file
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files) {
      this.handleFiles(files);
    }
  }

  onUploadSelected(event: any): void {
    const files: FileList = event.target.files;
    if (files) {
      this.handleFiles(files);
    }
    event.target.value = '';
  }

  handleFiles(files: FileList): void {
    Array.from(files).forEach((file: File) => {
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (
        this.acceptedDocTypes.includes(file.type) ||
        this.acceptedDocExtensions.includes(ext)
      ) {
        const doc = {
          file,
          fileName: file.name,
          size: Math.round(file.size / 1024),
          uploading: true,
          progress: 0,
          isStatic: false,
          isActive: true,
          intervalRef: null // track interval so we can cancel
        };
        this.documents.push(doc);
        this.simulateUploadProgress(doc);
      } else {
        alert('Invalid file format. Only PDF, DOCX, and TXT files are allowed.');
      }
    });
  }

  simulateUploadProgress(doc: any): void {
    const interval = setInterval(() => {
      if (doc.progress >= 100) {
        doc.uploading = false;
        clearInterval(interval);
      } else {
        doc.progress += 10 + Math.random() * 15;
        if (doc.progress > 100) doc.progress = 100;
      }
    }, 200);

    doc.intervalRef = interval;
  }
  cancelUpload(doc: any): void {
    if (doc.intervalRef) {
      clearInterval(doc.intervalRef);
    }
    // Remove the document from the documents array
    const index = this.documents.indexOf(doc);
    if (index > -1) {
      this.documents.splice(index, 1);
    }
  }

  clearRequirementSelections(): void {
    this.selectedFunctional = {};
    this.selectedNonFunctional = {};
    this.selectionError = false;
  }

  async submitForm(): Promise<void> {
    const selectedUseCase = this.requirementData.selectedUseCase?.[0];
    const uploadedUrls: string[] = [];

    if (selectedUseCase === 'Generate Requirement Document') {
      const selectedFunc = Object.keys(this.selectedFunctional).filter(k => this.selectedFunctional[k]);
      const selectedNonFunc = Object.keys(this.selectedNonFunctional).filter(k => this.selectedNonFunctional[k]);
      const selectedContext = Object.keys(this.selectedProjectContext).filter(k => this.selectedProjectContext[k]);
      const selectedTech = Object.keys(this.selectTechnicalDetails).filter(k => this.selectTechnicalDetails[k]);

      //const hasCustomText = this.customRequirementEnabled && this.customRequirementText?.trim().length > 0;

      // If customRequirementText is a comma-separated string, treat each as a separate custom requirement
      let hasCustomText = false;
      if (this.customRequirementEnabled && this.customRequirementText?.trim().length > 0) {
        // Split by comma, trim each, and filter out empty strings
        const customItems = this.customRequirementText
          .split(',')
          .map(item => item.trim())
          .filter(item => item.length > 0);
        hasCustomText = customItems.length > 0;
        // Optionally, join back as a single string for summary
        this.customRequirementText = customItems.join(', ');
      }

      // Validation: Require at least one selection or custom text
      if (
        this.selectedTypes.includes('Text') &&
        selectedFunc.length + selectedNonFunc.length + selectedContext.length + selectedTech.length === 0 &&
        !hasCustomText
      ) {
        this.selectionError = true;
        return;
      } else {
        this.selectionError = false;
      }

      // Build summary text
      const selectedSummary = [
        selectedFunc.length ? `Functional Requirements include ${selectedFunc.join(', ')}` : '',
        selectedNonFunc.length ? `Non-Functional Requirements include ${selectedNonFunc.join(', ')}` : '',
        selectedContext.length ? `Project Context includes ${selectedContext.join(', ')}` : '',
        selectedTech.length ? `Technical Details include ${selectedTech.join(', ')}` : '',
        hasCustomText ? `Other Requirements: ${this.customRequirementText.trim()}` : ''
      ].filter(Boolean).join('\n\n');

      this.requirementData.manualInput += `\n\n${selectedSummary}`;
    }

    // Handle custom requirement for other use cases
    else if (
      this.selectedTypes.includes('Text') &&
      this.customRequirementEnabled &&
      this.customRequirementText?.trim().length > 0
    ) {
      this.requirementData.manualInput += `\n\nCustom Requirement: ${this.customRequirementText.trim()}`;
    }

    // Save basic data and proceed
    this.dataService.setRequirementData(this.requirementData);
    console.log('Form submitted:', this.requirementData);

    // Audio upload path
    if (this.selectedTypes.includes('Audio')) {
      if (!this.selectedFile || !this.fileData) return;

      try {
        const res = await firstValueFrom(this.requirementService.uploadDocument(this.selectedFile));
        if (res) {
          uploadedUrls.push(this.selectedFile.name);
          const parsedResp = JSON.parse(res.data);
          if (parsedResp.combinedPhrases?.[0]?.text) {
            this.requirementData.documentText = parsedResp.combinedPhrases[0].text;
          }
          this.requirementData.isDocumentsPreview = true;
        }
      } catch (error) {
        console.error(`Upload failed for ${this.selectedFile.name}:`, error);
      }

      this.requirementData.documents = uploadedUrls;
    }
    // Handle virtual text document if present
    if (this.selectedTypes.includes('Text') && this.requirementData.manualInput?.trim()) {
      const virtualDocName = 'manual-text-input.txt';
      uploadedUrls.push(virtualDocName);
      this.requirementData.virtualTextDocument = {
        fileName: virtualDocName,
        content: this.requirementData.manualInput.trim()
      };
    }

    for (const doc of this.documents) {
      if (!doc.file) {
        uploadedUrls.push(doc.fileName);
        continue;
      }

      try {
        const res = await firstValueFrom(this.requirementService.uploadDocument(doc.file));
        if (res?.url) {
          uploadedUrls.push(doc.fileName);
        }
      } catch (error) {
        console.error(`Upload failed for ${doc.fileName}:`, error);
      }
    }

    this.requirementData.documents = uploadedUrls;
    this.requirementData.isDocumentsPreview = true;
    this.dataService.setRequirementData(this.requirementData);
    this.router.navigate(['/preview-download']);
  }


  redirectToHome() {
    this.router.navigate(['/home']);
  }

  onUploadAudio(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) {
      this.selectedFile = null;
      this.fileData = null;
      return;
    }

    Array.from(input.files).forEach(file => {
      const url = URL.createObjectURL(file);
      this.audios.push({ fileName: file.name, url, isStatic: false, isActive: true, file });
    });
    // if (!this.projectNameIsPractice) {
    //   this.audios = this.audios.filter(a => !a.isStatic);
    // }
    this.selectedFile = input.files[0];
    // Read the file as ArrayBuffer (raw binary)
    const reader = new FileReader();
    reader.onload = () => {
      this.fileData = reader.result as ArrayBuffer;
      console.log('WAV file loaded, size:', this.fileData.byteLength);
    };
    reader.readAsArrayBuffer(this.selectedFile);
  }

  removeDocument(index: number): void {
    this.documents.splice(index, 1);
  }
  removeAudio(index: number): void {
    this.audios.splice(index, 1);
  }

  // Returns true if all checkboxes in all categories are selected
  areAllSectionsSelected(): boolean {
    const allFunctional = this.functionalOptions.every(opt => this.selectedFunctional[opt]);
    const allNonFunctional = this.nonFunctionalOptions.every(opt => this.selectedNonFunctional[opt]);
    const allProjectContext = this.projectContextOptions.every(opt => this.selectedProjectContext[opt]);
    const allTechnical = this.technicalDetailsOptions.every(opt => this.selectTechnicalDetails[opt]);
    return allFunctional && allNonFunctional && allProjectContext && allTechnical;
  }

  // Selects or deselects all checkboxes in all categories
  toggleSelectAllSections(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.functionalOptions.forEach(opt => this.selectedFunctional[opt] = checked);
    this.nonFunctionalOptions.forEach(opt => this.selectedNonFunctional[opt] = checked);
    this.projectContextOptions.forEach(opt => this.selectedProjectContext[opt] = checked);
    this.technicalDetailsOptions.forEach(opt => this.selectTechnicalDetails[opt] = checked);
  }

}