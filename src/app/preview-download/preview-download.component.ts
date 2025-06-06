import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom } from 'rxjs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Header } from 'docx';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute } from '@angular/router';
import { marked } from 'marked';
import 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';

declare const Prism: any;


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
  isautomated: boolean = false;
  result: any = null;
  requirementData: any;
  selectedUseCase: string = '';
  documentText: string = '';

  constructor(
    private sanitizer: DomSanitizer,
    private requirementService: RequirementService,
    private dataService: RequirementDataService,
     private router: Router
  ) { }

  ngOnInit() {
      this.requirementData = this.dataService.getRequirementData();
      this.selectedUseCase = this.requirementData.selectedUseCase || '';
    const useCaseInput = this.requirementData.manualInput;
    this.isautomated = this.requirementData.automatedTestCase;
    this.fromPage = this.requirementData.fromPage || null;
    this.blobUrls = this.requirementData.documents || [];
    this.isDocumentsPreview = this.requirementData.isDocumentsPreview || false;
    this.documentText = this.requirementData.documentText || null;

    if( this.blobUrls.length === 0) {
      if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
        this.fetchMessageContent(useCaseInput, false, true);
      } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
        this.fetchMessageContent(useCaseInput, true, false);
      } else if (this.selectedUseCase?.includes('Generate User stories')) {
        this.fetchMessageContent(useCaseInput, false, false);
      } }else {
        // Files uploaded but not yet analyzed
        this.isLoaded = true;
      }
    }

  onIframeLoad(): void {
    console.log('Iframe has loaded successfully.');
    this.isLoaded = true;
  }

 
fetchMessageContent(input: string, isRequirements: boolean, isTestCases: boolean) {
 // this.isLoaded = false;

  this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
    next: (data) => {
      const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
      if(this.isautomated) {

this.result=rawMessage;

  this.isDocumentsPreview = false;
      this.isLoaded = true;

      }
      else{

   

    const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim(); // Remove code fences

      this.messageContent += `\n\n${cleanMessage}`;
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
      }
    },
    error: (error) => {
      console.error('Error fetching requirements:', error);
      this.isLoaded = true;
    }
  });
}


get formattedResult(): SafeHtml {
  if (!this.result) return '';

  let blockIdCounter = 0;
  
  const cleanedResult = this.result
    .replace(/```[a-zA-Z]*\n?/g, '')
    .replace(/```/g, '');

  const enhancedHtml = cleanedResult.replace(
    /<pre>\s*<code(?: class="([^"]*)")?>([\s\S]*?)<\/code>\s*<\/pre>/g,
    (match: string, langClass = '', codeContent: string) => {
      const uniqueId = `code-block-${blockIdCounter++}`;
      return `
        <div class="code-wrapper" style="position: relative;">
          <button class="copy-btn" onclick="copySingleCode1('${uniqueId}', this)" style="
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 10;
            background: white;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-size: 12px;
            padding: 4px 8px;
            cursor: pointer;
          ">📋</button>
          <pre><code id="${uniqueId}" class="${langClass}">${codeContent}</code></pre>
        </div>
      `;
    }
  );

  return this.sanitizer.bypassSecurityTrustHtml(enhancedHtml);
}

  
generateRequirementForMultipleDocuments(
  input: string,
  isRequirements: boolean,
  isTestCases: boolean
): Promise<string> {
  return new Promise((resolve, reject) => {
    this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
        const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
        resolve(cleanMessage);
      },
      error: (error) => {
        console.error('Error fetching requirements:', error);
        reject(error);
      }
    });
  });
}

async analyzeAllDocuments() {
  try {
    if (this.blobUrls.length === 0) return;

    this.isLoaded = false;
    const allAnalyzedContents: string[] = [];

    for (const blobUrl of this.blobUrls) {
      const analyzed = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
      allAnalyzedContents.push(JSON.stringify(analyzed));
    }

    // Combine all analyzed contents into one payload (can use separator if needed)
    const combinedInput = allAnalyzedContents.join('\n---\n');

    // Call generateRequirements ONCE
     const isRequirementDoc = this.selectedUseCase.includes('Generate Requirement Document');
    this.requirementService.generateRequirements(combinedInput, true, !isRequirementDoc).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
        const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
        this.messageContent = cleanMessage;

        // Generate preview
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
            ${cleanMessage}
          </body>
          </html>
        `;

        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);

        this.previewContent = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.isDocumentsPreview = false;
        this.isLoaded = true;
      },
      error: (error) => {
        console.error('Error generating requirements:', error);
        this.isLoaded = true;
      }
    });

  } catch (error) {
    console.error('Error analyzing documents:', error);
    this.isLoaded = true;
  }
}


async analyzeSingleDocument(blobUrl: string) {
    try {
      if (blobUrl) {
        this.isLoaded = false;
        const fileExtension = this.getFileExtension(blobUrl);
        let message  = "";
        let content: String | undefined;
        if(fileExtension == 'wav'){
          content = this.documentText;
        }else{
         message = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
         content = JSON.stringify(message); // Convert analyzed object into string input
        }
        
        const isRequirementDoc = this.selectedUseCase.includes('Generate Requirement Document');
        this.fetchMessageContent(content.toString(), true, !isRequirementDoc);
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

  getFileExtension(fileName: String) {
    const index = fileName.lastIndexOf('.');
    return index !== -1 ? fileName.substring(index + 1).toLowerCase() : '';
  }
}
