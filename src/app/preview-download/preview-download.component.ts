import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import * as docx from 'docx';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';


@Component({
  selector: 'app-preview-download',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preview-download.component.html',
  styleUrls: ['./preview-download.component.css']
})
export class PreviewDownloadComponent implements OnInit {
  isLoaded: boolean = false; 
  @Input() previewContent: SafeResourceUrl | null = null;
  @Output() documentDownloaded = new EventEmitter<void>();

  messageContent: string = ''; // Bind the `message.content` here

  constructor(
    private sanitizer: DomSanitizer,
    private requirementService: RequirementService,
    private dataService: RequirementDataService
  ) {}

  onIframeLoad(): void {
    console.log('Iframe has loaded successfully.');
    this.isLoaded = true; 
}
  ngOnInit() {
    const requirementData = this.dataService.getRequirementData();
    const selectedUseCase = requirementData.selectedUseCase;
    if(selectedUseCase!=='Generate Requirements from Documents'){
    const UsecaseInput = requirementData.manualInput;
    if(selectedUseCase==='Generate Test Cases for Use Case'){
    this.fetchMessageContent(UsecaseInput,false,true);
    }
    else{
      this.fetchMessageContent(UsecaseInput,true,false);
    }
    }
    else{
      // const UsecaseInput = requirementData.documents;
      //this.fetchMessageContent(selectedUseCase,UsecaseInput,true,false);
    }
  }

  fetchMessageContent(UsecaseInput: string,isReq:boolean,isTestcase:boolean) {
    this.isLoaded = false;
    this.requirementService
      .generateRequirements(UsecaseInput, isReq, isTestcase)
      .subscribe({
      next: (data) => {
        // Safely extract the `message.content`
        let message = data?.choices?.[0]?.message?.content || 'No content available.';
        console.log('Fetched message content before sanitization:', message);

        // Replace `<html>` and `</html>` tags with an empty string
        message = message.replace('```html', '');
        console.log('Fetched message content after sanitization:', message);

        this.messageContent = message; // Assign to component property
        this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(
        'data:text/html;charset=utf-8,' + encodeURIComponent(message)
        );
          this.isLoaded = true;
        },
        error: (error) => {
          console.error('Error fetching requirements:', error);
          this.isLoaded = true;
        }
      });
  }

  downloadDocument() {
    if (!this.messageContent) {
      console.error('No message content available to download.');
      return;
    }

    try {
      // Create a temporary element and sanitize the content
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = this.messageContent;

      // Remove unwanted elements such as <style> or <script> tags
      const styleElements = tempDiv.querySelectorAll('style');
      styleElements.forEach((style) => style.remove());
      const scriptElements = tempDiv.querySelectorAll('script');
      scriptElements.forEach((script) => script.remove());

      // Traverse sanitized nodes and build document content
      const formattedContent: docx.Paragraph[] = [];
      tempDiv.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          formattedContent.push(
            new docx.Paragraph({
              children: [new docx.TextRun({ text: node.nodeValue?.trim() || '', size: 24 })],
            })
          );
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          const tagName = element.tagName.toLowerCase();
          const text = element.innerText?.trim() || '';

          if (tagName === 'b' || tagName === 'strong') {
            formattedContent.push(
              new docx.Paragraph({
                children: [new docx.TextRun({ text, bold: true, size: 24 })],
              })
            );
          } else if (tagName === 'i' || tagName === 'em') {
            formattedContent.push(
              new docx.Paragraph({
                children: [new docx.TextRun({ text, italics: true, size: 24 })],
              })
            );
          } else {
            // Default paragraph for other valid elements
            formattedContent.push(
              new docx.Paragraph({
                children: [new docx.TextRun({ text, size: 24 })],
              })
            );
          }
        }
      });

      // Create the document
      const doc = new docx.Document({
        sections: [
          {
            properties: {},
            children: formattedContent,
          },
        ],
      });

      docx.Packer.toBlob(doc).then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'TestCases.docx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('Document downloaded successfully.');

        // Emit the event after successful download
        this.documentDownloaded.emit();
      }).catch((error) => {
        console.error('Error generating the document:', error);
      });
    } catch (error) {
      console.error('Unexpected error during document creation:', error);
    }
  }
}
