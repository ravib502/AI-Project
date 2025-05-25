import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom } from 'rxjs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun } from 'docx';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-preview-download',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preview-download.component.html',
  styleUrls: ['./preview-download.component.css']
})
export class PreviewDownloadComponent implements OnInit {
   fromPage: string | null = null;
  @Output() documentDownloaded = new EventEmitter<void>();
  isLoaded: boolean = false;
  isDocumentsPreview: boolean = false;
  previewContent: SafeResourceUrl | null = null;
  messageContent: string = '';
  blobUrls: string[] = [];
  documents: any[] = [];

  constructor(
    private sanitizer: DomSanitizer,
    private requirementService: RequirementService,
    private dataService: RequirementDataService,
     private router: Router
  ) { }

  ngOnInit() {

    const requirementData = this.dataService.getRequirementData();
    const selectedUseCase = requirementData.selectedUseCase;
    const useCaseInput = requirementData.manualInput;
    this.fromPage = requirementData.fromPage || null;
    this.blobUrls = requirementData.documents || [];
    this.isDocumentsPreview = requirementData.isDocumentsPreview || false;

    if (selectedUseCase?.includes('Generate Test Cases for Use Case')) {
      this.fetchMessageContent(useCaseInput, false, true);
    } else if (selectedUseCase?.includes('Generate Requirement Document')) {
      this.fetchMessageContent(useCaseInput, true, false);
    } else if (selectedUseCase?.includes('Generate User stories')) {
      this.fetchMessageContent(useCaseInput, false, false);
    } else {
      // Files uploaded but not yet analyzed
      this.isLoaded = true;
      console.log('isDocumentsPreview:', this.blobUrls, this.isDocumentsPreview);
    }
  }

  onIframeLoad(): void {
    console.log('Iframe has loaded successfully.');
    this.isLoaded = true;
  }

  fetchMessageContent(input: string, isRequirements: boolean, isTestCases: boolean) {
    this.isLoaded = false;
    this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
        const message = rawMessage.replace(/```html|```/g, '').trim();
        this.messageContent = message;
        this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(
          'data:text/html;charset=utf-8,' + encodeURIComponent(message)
        );
        this.isDocumentsPreview = false; // Now we are showing preview
        this.isLoaded = true;
      },
      error: (error) => {
        console.error('Error fetching requirements:', error);
        this.isLoaded = true;
      }
    });
  }

  generateRequirementForMultipleDocuments(input: string, isRequirements: boolean, isTestCases: boolean, pendingDocuments: number) {
    this.isLoaded = false;
    this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
        const message = rawMessage.replace(/```html|```/g, '').trim();
        this.messageContent += message; // Append the message content
        if (pendingDocuments == 0) {
          this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(
            'data:text/html;charset=utf-8,' + encodeURIComponent(this.messageContent)
          );
          this.isDocumentsPreview = false; // Now we are showing preview
          this.isLoaded = true;
        }
      },
      error: (error) => {
        console.error('Error fetching requirements:', error);
        this.isLoaded = true;
      }
    });
  }

  async analyzeAllDocuments() {
    try {
      if (this.blobUrls.length > 0) {
        var pendingDocuments = this.blobUrls.length;
        this.isLoaded = false;
        this.blobUrls.forEach(async element => {
          const blobUrl = element;
          const analyzed = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
          const content = JSON.stringify(analyzed); // Convert analyzed object into string input
          pendingDocuments = pendingDocuments - 1;
          this.generateRequirementForMultipleDocuments(content, true, false, pendingDocuments);
        });
      }
    }
    catch (error) {
      console.error('Error analyzing documents:', error);
      this.isLoaded = true;
    }
  }

  async analyzeSingleDocument(blobUrl: string) {
    try {
      if (blobUrl) {
        this.isLoaded = false;
        const analyzed = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
        const content = JSON.stringify(analyzed); // Convert analyzed object into string input
        this.fetchMessageContent(content, true, false);
      }
    }
    catch (error) {
      console.error('Error analyzing documents:', error);
      this.isLoaded = true;
    }
  }

  async downloadDocument() {
    if (!this.messageContent) {
      console.error('No message content available to download.');
      return;
    }

    try {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = this.messageContent;

      // Remove <style> and <script> tags
      tempDiv.querySelectorAll('style, script').forEach(el => el.remove());

      const formattedContent: Paragraph[] = [];

      const processNode = (node: ChildNode) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim();
          if (text) {
            formattedContent.push(
              new Paragraph({
                children: [new TextRun({ text, size: 24 })],
              })
            );
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          const tag = el.tagName.toLowerCase();
          const text = el.innerText.trim();

          if (!text) return;

          let paragraph;
          switch (tag) {
            case 'h1':
              paragraph = new Paragraph({ text, heading: HeadingLevel.HEADING_1 });
              break;
            case 'h2':
              paragraph = new Paragraph({ text, heading: HeadingLevel.HEADING_2 });
              break;
            case 'h3':
              paragraph = new Paragraph({ text, heading: HeadingLevel.HEADING_3 });
              break;
            case 'ul':
            case 'ol':
              el.querySelectorAll('li').forEach(li => {
                formattedContent.push(
                  new Paragraph({
                    text: li.textContent || '',
                    bullet: { level: 0 },
                  })
                );
              });
              return;
            case 'p':
              paragraph = new Paragraph({ text });
              break;
            case 'b':
            case 'strong':
              paragraph = new Paragraph({
                children: [new TextRun({ text, bold: true, size: 24 })],
              });
              break;
            case 'i':
            case 'em':
              paragraph = new Paragraph({
                children: [new TextRun({ text, italics: true, size: 24 })],
              });
              break;
            default:
              paragraph = new Paragraph({ text });
          }

          formattedContent.push(paragraph);
          node.childNodes.forEach(processNode);
        }
      };

      tempDiv.childNodes.forEach(processNode);

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: formattedContent,
            // Removed invalid margins property
          },
        ],
      });

      Packer.toBlob(doc)
        .then(blob => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'UseCase_Document.docx';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          if (this.documentDownloaded) {
            this.documentDownloaded.emit();
          }
        })
        .catch(error => {
          console.error('Error generating the document:', error);
        });
    } catch (error) {
      console.error('Unexpected error during document creation:', error);
    }
  }

  syncToDevOps() {
    // Here you can implement API call to sync to Azure DevOps
    console.log('Syncing document to Azure DevOps...');
    alert('Sync to DevOps functionality coming soon!');
  }
  back() {
    console.log(this.fromPage);
    if (this.fromPage === 'testing') {
      this.router.navigate(['/testing']);
    } else {
      this.router.navigate(['/requirements']);
    }
  }
}
