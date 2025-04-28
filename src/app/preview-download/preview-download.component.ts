import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom } from 'rxjs';
import * as docx from 'docx';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-preview-download',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preview-download.component.html',
  styleUrls: ['./preview-download.component.css']
})
export class PreviewDownloadComponent implements OnInit {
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
    private dataService: RequirementDataService
  ) {}

  ngOnInit() {
    const requirementData = this.dataService.getRequirementData();
    const selectedUseCase = requirementData.selectedUseCase;
    const useCaseInput = requirementData.manualInput;
    this.blobUrls = requirementData.documents || [];
    this.isDocumentsPreview = requirementData.isDocumentsPreview || false;

    if (selectedUseCase?.includes('Generate Test Cases for Use Case')) {
      this.fetchMessageContent(useCaseInput, false, true);
    } else if (selectedUseCase?.includes('Generate Requirements from Project Goal')) {
      this.fetchMessageContent(useCaseInput, true, false);
    } else if (selectedUseCase?.includes('Generate user stories')) {
      this.fetchMessageContent(useCaseInput, false, false);
    } else {
      // Files uploaded but not yet analyzed
      this.isLoaded = true;
      console.log('isDocumentsPreview:', this.blobUrls, this.isDocumentsPreview );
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
        const message = data?.choices?.[0]?.message?.content || 'No content available.';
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

  async analyzeDocuments() {
    try {
      if (this.blobUrls.length > 0) {
        this.isLoaded = false;
        //const blobUrl = "TestCases (2).docx"; // later Replace with the actual blob URL from your documents array
        //const analyzed = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
       // const content = JSON.stringify(analyzed); // Convert analyzed object into string input
        this.fetchMessageContent("Generate requirements for application security of banking application", true, false); // Now generate requirements from analyzed document
      }
    } catch (error) {
      console.error('Error analyzing documents:', error);
      this.isLoaded = true;
    }
  }

  downloadDocument() {
    if (!this.messageContent) {
      console.error('No message content available to download.');
      return;
    }

    try {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = this.messageContent;

      const styleElements = tempDiv.querySelectorAll('style');
      styleElements.forEach((style) => style.remove());
      const scriptElements = tempDiv.querySelectorAll('script');
      scriptElements.forEach((script) => script.remove());

      const formattedContent: docx.Paragraph[] = [];
      tempDiv.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          formattedContent.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: node.nodeValue?.trim() || '', size: 24 })]
          }));
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          const tagName = element.tagName.toLowerCase();
          const text = element.innerText?.trim() || '';

          if (tagName === 'b' || tagName === 'strong') {
            formattedContent.push(new docx.Paragraph({
              children: [new docx.TextRun({ text, bold: true, size: 24 })]
            }));
          } else if (tagName === 'i' || tagName === 'em') {
            formattedContent.push(new docx.Paragraph({
              children: [new docx.TextRun({ text, italics: true, size: 24 })]
            }));
          } else {
            formattedContent.push(new docx.Paragraph({
              children: [new docx.TextRun({ text, size: 24 })]
            }));
          }
        }
      });

      const doc = new docx.Document({
        sections: [{ properties: {}, children: formattedContent }]
      });

      docx.Packer.toBlob(doc).then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'GeneratedDocument.docx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.documentDownloaded.emit();
      }).catch((error) => {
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
}
