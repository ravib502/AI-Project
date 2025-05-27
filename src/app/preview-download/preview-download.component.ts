import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom } from 'rxjs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Header } from 'docx';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute } from '@angular/router';
import { marked } from 'marked';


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

        const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim(); // Remove code fences

      // Append the message to cumulative HTML content
      this.messageContent += `\n\n${cleanMessage}`;

      // IMPORTANT: The GPT output contains HTML, so do NOT run marked.parse() again
      // Just use rawMessage as HTML content in your preview

      // Construct iframe-safe HTML preview page with custom CSS
      const previewHTML = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 24px;
              line-height: 1.6;
              color: #333;
            }
            h1, h2, h3 {
              margin-top: 24px;
              color: #222;
            }
            p {
              margin: 12px 0;
            }
            ul, ol {
              margin: 12px 0 12px 24px;
              padding: 0;
            }
            li {
              margin-bottom: 6px;
            }
            pre {
              background: #f4f4f4;
              padding: 12px;
              border-radius: 6px;
              overflow-x: auto;
            }
            code {
              background: #f2f2f2;
              padding: 2px 6px;
              border-radius: 4px;
              font-family: monospace;
            }
            /* Custom GPT-like highlight style */
            .highlight {
              background-color: #dbeafe; /* light blue background */
              font-weight: 600;
              padding: 0 4px;
              border-radius: 2px;
            }
            .section {
              margin-bottom: 30px;
            }
          </style>
        </head>
        <body>${cleanMessage}</body>
        </html>
      `;

      // Create a Blob URL and trust it
      const blob = new Blob([previewHTML], { type: 'text/html' });
      const blobUrl = URL.createObjectURL(blob);

      this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
      this.isDocumentsPreview = false;
      this.isLoaded = true;
    },
    error: (error) => {
      console.error('Error fetching requirements:', error);
      this.isLoaded = true;
    }
  });
}
  
  generateRequirementForMultipleDocuments(
  input: string,
  isRequirements: boolean,
  isTestCases: boolean,
  pendingDocuments: number
) {
  this.isLoaded = false;

  this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
    next: (data) => {
      const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
      const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim(); // Remove code fences

      // Append the message to cumulative HTML content
      this.messageContent += `\n\n${cleanMessage}`;

      if (pendingDocuments === 0) {
        // Embed the full HTML in an iframe
        const fullHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
              .section { margin-bottom: 20px; }
              h2 { color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              ul, ol { margin-left: 20px; }
            </style>
          </head>
          <body>
            ${this.messageContent}
          </body>
          </html>
        `;

        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);

        this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.isDocumentsPreview = false;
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
    // Assume messageContent contains safe HTML from GPT (not markdown)
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = this.messageContent;

    const formattedContent: Paragraph[] = [];

    const processNode = (node: ChildNode) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim();
        if (text) {
          formattedContent.push(
            new Paragraph({
              children: [new TextRun({ text, size: 24 })],
              spacing: { after: 200 },
            })
          );
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();
        const text = el.innerText.trim();
        if (!text) return;

        let paragraph: Paragraph;

        switch (tag) {
          case 'h1':
            paragraph = new Paragraph({
              text,
              heading: HeadingLevel.HEADING_1,
              spacing: { after: 200 },
            });
            break;
          case 'h2':
            paragraph = new Paragraph({
              text,
              heading: HeadingLevel.HEADING_2,
              spacing: { after: 160 },
            });
            break;
          case 'h3':
            paragraph = new Paragraph({
              text,
              heading: HeadingLevel.HEADING_3,
              spacing: { after: 120 },
            });
            break;
          case 'ul':
          case 'ol':
            el.querySelectorAll('li').forEach(li => {
              const liText = li.textContent?.trim();
              if (liText) {
                formattedContent.push(
                  new Paragraph({
                    text: liText,
                    bullet: { level: 0 },
                    spacing: { after: 100 },
                  })
                );
              }
            });
            return;
          case 'b':
          case 'strong':
            paragraph = new Paragraph({
              children: [new TextRun({ text, bold: true, size: 24 })],
              spacing: { after: 150 },
            });
            break;
          case 'i':
          case 'em':
            paragraph = new Paragraph({
              children: [new TextRun({ text, italics: true, size: 24 })],
              spacing: { after: 150 },
            });
            break;
          case 'span':
            if (el.classList.contains('highlight')) {
              paragraph = new Paragraph({
                children: [new TextRun({ text, bold: true, color: '1D4ED8', size: 26 })], // Highlight: blue, bold
                spacing: { after: 150 },
              });
            } else {
              paragraph = new Paragraph({ text, spacing: { after: 150 } });
            }
            break;
          default:
            paragraph = new Paragraph({ text, spacing: { after: 150 } });
        }

        formattedContent.push(paragraph);

        // Recursively process child nodes
        node.childNodes.forEach(processNode);
      }
    };

    tempDiv.childNodes.forEach(processNode);

    // Load logo image
    const imageUrl = 'assets/logos/logo2.png';
    const response = await fetch(imageUrl);
    const imageBlob = await response.blob();
    const imageArrayBuffer = await imageBlob.arrayBuffer();
    const imageUint8Array = new Uint8Array(imageArrayBuffer);

    const logoParagraph = new Paragraph({
  children: [
    new ImageRun({
      data: imageUint8Array,
      transformation: { width: 120, height: 120 },
      type: 'png',
    }),
  ],
  spacing: { after: 300 },
});

    const doc = new Document({
      sections: [
        {
           properties: {
        // Enable different headers for first and default pages
      },
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  children: [
                    new ImageRun({
                      data: imageUint8Array,
                      transformation: { width: 120, height: 100 },
                      type: 'png',
                    }),
                  ],
                }),
              ],
            }),
          },
          children: formattedContent,
      // Removed invalid properties.headerType as HeaderReferenceType does not exist in docx
        },
      ],
    });

    // Export and download the document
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
      .catch(err => {
        console.error('Error generating document:', err);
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
