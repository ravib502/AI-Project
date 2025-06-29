import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom } from 'rxjs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Header, Table, TableRow, TableCell, Footer, AlignmentType, WidthType } from 'docx';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import { StripHtmlPipe } from '../strip-html.pipe';
import { LoaderComponent } from "../loader/loader.component";

declare const Prism: any;


@Component({
  selector: 'app-preview-download',
  standalone: true,
  imports: [CommonModule, StripHtmlPipe,LoaderComponent],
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
  requirementData: any = null;
  selectedUseCase: string = '';
  documentText: string = '';
  textContent: string = '';
  showComparison: boolean = false;
  userInputForComparison: string = '';
  apiResponseForComparison: string = '';
  showComparisonModal: boolean = false;
  public analyzedContents: string[] = [];
  loadingText: string = '';
  isLoading: boolean = false;
  currentAnalyzedFile: string = '';
  currentAnalyzedFileIndex: number = -1;

  constructor(
    private sanitizer: DomSanitizer,
    private requirementService: RequirementService,
    private dataService: RequirementDataService,
    private router: Router
  ) { }

  ngOnInit() {
    // Try to get from service, fallback to localStorage if not present
    this.requirementData = this.dataService.getRequirementData();
    if (
      this.requirementData == undefined ||
      this.requirementData == null ||
      (typeof this.requirementData === 'object' && Object.keys(this.requirementData).length === 0)
    ) {
      const stored = localStorage.getItem('requirementData');
      if (stored) {
        this.requirementData = JSON.parse(stored);
      }
    } else {
      // Save to localStorage for persistence
      localStorage.setItem('requirementData', JSON.stringify(this.requirementData));
    }
    this.selectedUseCase = this.requirementData.selectedUseCase || '';
    const useCaseInput = this.requirementData.manualInput;
    this.isautomated = this.requirementData.automatedTestCase;
    this.fromPage = this.requirementData.fromPage || null;
    this.blobUrls = this.requirementData.documents || [];
    this.isDocumentsPreview = this.requirementData.isDocumentsPreview || false;
    this.documentText = this.requirementData.documentText || null;
    this.textContent = this.requirementData?.virtualTextDocument?.content || null;

    if (this.blobUrls.length === 0) {
      if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
        this.fetchMessageContent(useCaseInput, false, true);
      } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
        this.fetchMessageContent(useCaseInput, true, false);
      } else if (this.selectedUseCase?.includes('Generate User stories')) {
        this.fetchMessageContent(useCaseInput, false, false);
      }
    } else {
      // Files uploaded but not yet analyzed
      this.isLoaded = true;
    }
  }

  onIframeLoad(): void {
    console.log('Iframe has loaded successfully.');
    this.isLoaded = true;
  }

  fetchMessageContent(input: string, isRequirements: boolean, isTestCases: boolean) {
    if (this.requirementData?.virtualTextDocument == null || this.requirementData?.virtualTextDocument == undefined) {
      input = input + " and " + this.requirementData.manualInput;
    }
    this.userInputForComparison = input;
    this.currentAnalyzedFile = '';
    this.currentAnalyzedFileIndex = -1;
    this.showComparisonModal = true;
    this.requirementService.generateRequirements(input, isRequirements, isTestCases).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
                if (this.isautomated) {

          this.result = rawMessage;

          this.isDocumentsPreview = false;
          this.isLoaded = true;

        }
        else {
        const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
        this.apiResponseForComparison = cleanMessage;
        this.messageContent = cleanMessage;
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
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Error fetching requirements:', error);
        this.isLoaded = true;
      }
    });
  }

  confirmComparison() {
    this.clearComparisonModal();
    this.isDocumentsPreview = false;
    // The preview section will be visible as isLoaded is true
  }

  closeComparisonModal() {
    this.clearComparisonModal();
    this.isDocumentsPreview = false;
  }

  clearComparisonModal() {
    this.showComparisonModal = false;
    this.userInputForComparison = '';
    this.apiResponseForComparison = '';
    this.currentAnalyzedFile = '';
    this.currentAnalyzedFileIndex = -1;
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
          <button class="copy-btn" onclick="copySingleCode('${uniqueId}', this)" style="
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

async analyzeAllDocuments() {
  try {
    this.isLoaded = false;
    this.isLoading = true;
    this.loadingText = 'Starting analysis...';

    const isRequirementDoc = this.selectedUseCase.includes('Generate Requirement Document');
    const allContents: string[] = [];

    for (let i = 0; i < this.blobUrls.length; i++) {
      const blobUrl = this.blobUrls[i];
      const fileName = blobUrl.split('/').pop() || `File ${i + 1}`;
      const fileExtension = this.getFileExtension(blobUrl);

      this.loadingText = `Analyzing ${fileName} (${i + 1} of ${this.blobUrls.length})...`;

      let content: string = '';
      let analyzedContent: string = '';

      switch (fileExtension) {
        case 'wav':
        case 'mp3':
          this.loadingText = `Extracting audio content from ${fileName}...`;
          content = this.documentText || '';
          analyzedContent = content;
          break;

        case 'txt':
          this.loadingText = `Reading text from ${fileName}...`;
          content = this.textContent || '';
          analyzedContent = content;
          break;

        case 'docx':
        case 'pdf':
          this.loadingText = `Sending ${fileName} for AI analysis...`;
          const message = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
          let extractedContent = '';

          if (Array.isArray(message)) {
            extractedContent = message
              .map(section =>
                section?.sentences?.map((s: any) => s.content).join(' ')
              )
              .join('\n\n');
          } else if (message && typeof message === 'object' && 'content' in message) {
            extractedContent = message.content || '';
          } else {
            extractedContent = JSON.stringify(message);
          }

          content = extractedContent || '';
          analyzedContent = content;
          break;

        default:
          console.warn(`Unsupported file extension: ${fileExtension}`);
          continue;
      }

      this.analyzedContents[i] = analyzedContent;
      allContents.push(content);
    }

    // Combine and append manual input
    this.loadingText = 'Finalizing input and preparing requirement document...';
    const combinedInput = allContents.join('\n\n') + '\n\nand\n\n' + this.requirementData.manualInput;
    this.userInputForComparison = combinedInput;
      this.currentAnalyzedFile = '';
      this.currentAnalyzedFileIndex = -1;
    this.showComparisonModal = true;

    this.loadingText = 'Generating requirement document using AI...';
    this.requirementService.generateRequirements(combinedInput, true, !isRequirementDoc).subscribe({
      next: (data) => {
        const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
        const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
        this.apiResponseForComparison = cleanMessage;
        this.messageContent = cleanMessage;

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
        this.isLoading = false;
        this.loadingText = '';
      },
      error: (error) => {
        console.error('Error generating combined requirements:', error);
        this.isLoaded = true;
        this.isLoading = false;
        this.loadingText = 'Error generating requirement document.';
      }
    });

  } catch (error) {
    console.error('Error analyzing all documents:', error);
    this.isLoaded = true;
    this.isLoading = false;
    this.loadingText = 'Error analyzing documents.';
  }
}

async analyzeSingleDocument(blobUrl: string) {
  if (!blobUrl) {
    console.error('Blob URL is required to analyze the document.');
    this.loadingText = 'No document selected for analysis.';
    return;
  }

  try {
    this.isLoaded = false;
    this.isLoading = true;
    const fileName = blobUrl.split('/').pop() || 'Selected file';
    const fileExtension = this.getFileExtension(blobUrl);
    let content: string = '';
    let analyzedContent: string = '';

    this.loadingText = `Analyzing ${fileName} (${fileExtension.toUpperCase()})...`;

    switch (fileExtension) {
      case 'wav':
      case 'mp3':
        this.loadingText = `Extracting audio content from ${fileName}...`;
        content = this.documentText || '';
        analyzedContent = content;
        break;

      case 'txt':
        this.loadingText = `Reading text content from ${fileName}...`;
        content = this.textContent || '';
        analyzedContent = content;
        break;

      case 'docx':
      case 'pdf':
        this.loadingText = `Sending ${fileName} for AI document analysis...`;
        const message = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
        let extractedContent = '';

        if (Array.isArray(message)) {
          extractedContent = message
            .map(section =>
              section?.sentences?.map((s: any) => s.content).join(' ')
            )
            .join('\n\n');
        } else if (message && typeof message === 'object' && 'content' in message) {
          extractedContent = message.content || '';
        } else {
          extractedContent = JSON.stringify(message);
        }

        content = extractedContent + '\n\nand\n\n' + this.requirementData.manualInput || '';
        analyzedContent = content;
        break;

      default:
        console.warn(`Unsupported file extension: ${fileExtension}`);
        this.loadingText = `Unsupported file type: ${fileExtension}`;
        this.isLoaded = true;
        this.isLoading = false;
        return;
    }

    // Store analyzed content by index
    const idx = this.blobUrls.indexOf(blobUrl);
    if (idx !== -1) {
      this.analyzedContents[idx] = analyzedContent;
    }

      const isRequirementDoc = this.selectedUseCase.includes('Generate Requirement Document');
      this.userInputForComparison = content;
      this.currentAnalyzedFile = blobUrl;
      this.currentAnalyzedFileIndex = idx;
      this.showComparisonModal = true;

    if (content) {
      this.loadingText = `Generating requirement document for ${fileName}...`;

      this.requirementService.generateRequirements(content, true, !isRequirementDoc).subscribe({
        next: (data) => {
          const rawMessage = data?.choices?.[0]?.message?.content || 'No content available.';
          const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
          this.apiResponseForComparison = cleanMessage;
          this.messageContent = cleanMessage;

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
          this.loadingText = '';
          this.isLoaded = true;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error fetching requirements:', error);
          this.loadingText = 'An error occurred while generating the document.';
          this.isLoaded = true;
          this.isLoading = false;
        }
      });
    } else {
      console.error('Content is empty, cannot analyze document.');
      this.loadingText = 'Document content was empty. Nothing to analyze.';
      this.isLoaded = true;
      this.isLoading = false;
    }
  } catch (error) {
    console.error('Error analyzing document:', error);
    this.loadingText = 'An unexpected error occurred during document analysis.';
    this.isLoaded = true;
    this.isLoading = false;
  }
}


  async downloadDocument() {
    if (!this.messageContent) {
      console.error('No message content available to download.');
      return;
    }

    try {
      // Sanitize HTML
      const sanitizedHtml = this.messageContent.replace(/<(style|script|meta|link|head)[^>]*>[\s\S]*?<\/\1>/gi, '');
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = sanitizedHtml;

      // Use (Paragraph | Table)[] for section children
      const sectionChildren: (Paragraph | Table)[] = [];

      // Add padding to the top of the content
      sectionChildren.push(new Paragraph({
        text: '',
        spacing: { before: 400, after: 100 },
      }));

      const processNode = (node: ChildNode) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          const tag = el.tagName.toLowerCase();
          if (["style", "script", "meta", "head", "link"].includes(tag)) return;

          // Table support
          if (tag === 'table') {
            const rows = Array.from(el.querySelectorAll('tr')).map(tr => {
              const cells = Array.from(tr.querySelectorAll('th,td')).map(cell =>
                new TableCell({
                  children: [new Paragraph({ text: cell.textContent || '', style: 'MyContentStyle' })],
                  margins: { top: 100, bottom: 100, left: 100, right: 100 },
                })
              );
              return new TableRow({ children: cells });
            });
            sectionChildren.push(new Paragraph({ text: '', spacing: { before: 200, after: 200 } }));
            sectionChildren.push(new Table({
              rows,
              width: { size: 100, type: WidthType.PERCENTAGE },
            }));
            sectionChildren.push(new Paragraph({ text: '', spacing: { before: 200, after: 200 } }));
            return;
          }

          // Image support (base64 or static URLs only, sync)
          if (tag === 'img' && el.getAttribute('src')) {
            const src = el.getAttribute('src');
            if (src && src.startsWith('data:image/')) {
              // Only support PNG/JPEG base64
              const base64Data = src.split(',')[1];
              const mime = src.split(';')[0].split(':')[1];
              const byteString = atob(base64Data);
              const arrayBuffer = new ArrayBuffer(byteString.length);
              const intArray = new Uint8Array(arrayBuffer);
              for (let i = 0; i < byteString.length; i++) {
                intArray[i] = byteString.charCodeAt(i);
              }
              sectionChildren.push(new Paragraph({
                children: [
                  new ImageRun({
                    data: intArray,
                    transformation: { width: 200, height: 120 },
                    type: mime.includes('png') ? 'png' : 'jpg',
                  })
                ],
                alignment: AlignmentType.CENTER,
              }));
            }
            return;
          }

          const text = el.textContent?.trim() || '';
          if (!text) return;

          // Normalize spaces after '.', ',', and ':' to a single space
          const normalizedText = text.replace(/([.,:])(\s)*/g, '$1 ');

          let paragraph: Paragraph;

          switch (tag) {
            case 'h1':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 48, color: '2d3748' })],
                spacing: { before: 300, after: 200 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            case 'h2':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 36, color: '374151' })],
                spacing: { before: 200, after: 150 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            case 'h3':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 30, color: '4b5563' })],
                spacing: { before: 150, after: 120 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            case 'ul':
              el.querySelectorAll('li').forEach(li => {
                const liText = (li.textContent?.trim() || '').replace(/([.,:])(\s)*/g, '$1 ');
                if (liText) {
                  sectionChildren.push(
                    new Paragraph({
                      text: liText,
                      bullet: { level: 0 },
                      spacing: { before: 50, after: 50 },
                      alignment: AlignmentType.LEFT,
                      style: 'MyContentStyle',
                      indent: { left: 720 },
                    })
                  );
                }
              });
              return;
            case 'ol':
              let index = 1;
              el.querySelectorAll('li').forEach(li => {
                const liText = (li.textContent?.trim() || '').replace(/([.,:])(\s)*/g, '$1 ');
                if (liText) {
                  sectionChildren.push(
                    new Paragraph({
                      children: [new TextRun({ text: `${index++}. ${liText}`, size: 24 })],
                      spacing: { before: 50, after: 50 },
                      alignment: AlignmentType.LEFT,
                      style: 'MyContentStyle',
                      indent: { left: 720 },
                    })
                  );
                }
              });
              return;
            case 'strong':
            case 'b':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 24 })],
                spacing: { before: 100, after: 100 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            case 'em':
            case 'i':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, italics: true, size: 24 })],
                spacing: { before: 100, after: 100 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            default:
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, size: 24 })],
                spacing: { before: 100, after: 100 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
          }
          sectionChildren.push(paragraph);
        }
      };

      Array.from(tempDiv.children).forEach(processNode);

      // Add padding to the bottom of the content
      sectionChildren.push(new Paragraph({
        text: '',
        spacing: { before: 100, after: 400 },
      }));

      // Load Logo
      const imageUrl = 'assets/logos/logo2.png';
      const response = await fetch(imageUrl);
      const imageBlob = await response.blob();
      const imageArrayBuffer = await imageBlob.arrayBuffer();
      const imageUint8Array = new Uint8Array(imageArrayBuffer);

      // Header: Left - Text | Right - Logo | Bottom border
      const headerTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: "none", size: 0, color: 'FFFFFF' },
          bottom: { style: "single", size: 6, color: 'e5e7eb' },
          left: { style: "none", size: 0, color: 'FFFFFF' },
          right: { style: "none", size: 0, color: 'FFFFFF' },
          insideHorizontal: { style: "none", size: 0, color: 'FFFFFF' },
          insideVertical: { style: "none", size: 0, color: 'FFFFFF' },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: 'For Internal Use Only',
                        bold: true,
                        color: '999999',
                        size: 20,
                      }),
                    ],
                    alignment: AlignmentType.LEFT,
                  }),
                ],
                margins: { top: 0, bottom: 0, left: 0, right: 0 },
                borders: {},
              }),
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new ImageRun({
                        data: imageUint8Array,
                        transformation: { width: 40, height: 40 },
                        type: 'png',
                      }),
                    ],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
                margins: { top: 0, bottom: 0, left: 0, right: 0 },
                borders: {},
              }),
            ],
          }),
        ],
      });

      // Footer: Copyright text with top border
      const footerTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: "single", size: 6, color: 'e5e7eb' },
          bottom: { style: "none", size: 0, color: 'FFFFFF' },
          left: { style: "none", size: 0, color: 'FFFFFF' },
          right: { style: "none", size: 0, color: 'FFFFFF' },
          insideHorizontal: { style: "none", size: 0, color: 'FFFFFF' },
          insideVertical: { style: "none", size: 0, color: 'FFFFFF' },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `© ${new Date().getFullYear()} Evoke Technologies. All rights reserved.`,
                        size: 20,
                        color: '666666',
                      }),
                    ],
                    alignment: AlignmentType.CENTER,
                  }),
                ],
                margins: { top: 0, bottom: 0, left: 0, right: 0 },
                borders: {},
              }),
            ],
          }),
        ],
      });

      const doc = new Document({
        styles: {
          paragraphStyles: [
            {
              id: 'MyContentStyle',
              name: 'MyContentStyle',
              basedOn: 'Normal',
              next: 'Normal',
              quickFormat: true,
              run: {
                font: 'Arial',
                size: 24,
                color: '333333',
              },
              paragraph: {
                spacing: { before: 100, after: 100 },
              },
            },
          ],
        },
        sections: [
          {
            headers: {
              default: new Header({ children: [headerTable] }),
            },
            footers: {
              default: new Footer({ children: [footerTable] }),
            },
            children: sectionChildren,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Requirements_Document.docx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (this.documentDownloaded) {
        this.documentDownloaded.emit();
      }

    } catch (error) {
      console.error('Unexpected error during document creation:', error);
    }
  }

  syncToDevOps() {
    // Here you can implement API call to sync to Azure DevOps
    console.log('Syncing document to Azure DevOps...');
    alert('Sync to DevOps functionality coming soon!');
  }
  backtoPreviousPage() {
    this.isDocumentsPreview = true;
    this.isLoaded = true;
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
  downloadWord() {
    this.downloadDocument();
  }

  downloadPdf() {
    let contentHtml = '';
    if (this.result) {
      contentHtml = this.result;
    } else if (this.messageContent) {
      contentHtml = this.messageContent;
    } else {
      alert('No content available to download as PDF.');
      return;
    }

    // Create a temporary element to render the HTML
    const tempDiv = document.createElement('div');
    tempDiv.style.background = '#fff';
    tempDiv.style.position = 'relative';
    tempDiv.style.margin = '24px auto';
    tempDiv.style.maxWidth = '900px';
    tempDiv.style.padding = '0';

    // Header: flex row, left text, right logo
    const headerDiv = document.createElement('div');
    headerDiv.style.display = 'flex';
    headerDiv.style.justifyContent = 'space-between';
    headerDiv.style.alignItems = 'center';
    headerDiv.style.padding = '24px 32px 12px 32px';
    headerDiv.style.borderBottom = '1px solid #e5e7eb';

    const leftHeader = document.createElement('div');
    leftHeader.textContent = 'For Internal Use Only';
    leftHeader.style.fontWeight = 'bold';
    leftHeader.style.color = '#999';
    leftHeader.style.fontSize = '18px';

    const rightHeader = document.createElement('div');
    const logoImg = document.createElement('img');
    logoImg.src = 'assets/logos/logo2.png';
    logoImg.style.width = '60px';
    logoImg.style.height = '60px';
    logoImg.style.display = 'block';
    rightHeader.appendChild(logoImg);

    headerDiv.appendChild(leftHeader);
    headerDiv.appendChild(rightHeader);
    tempDiv.appendChild(headerDiv);

    // Main content
    const contentDiv = document.createElement('div');
    contentDiv.innerHTML = contentHtml;
    contentDiv.style.padding = '32px';
    tempDiv.appendChild(contentDiv);

    // Footer
    const footerDiv = document.createElement('div');
    footerDiv.style.textAlign = 'center';
    footerDiv.style.padding = '16px 0 8px 0';
    footerDiv.style.color = '#666';
    footerDiv.style.fontSize = '14px';
    footerDiv.style.borderTop = '1px solid #e5e7eb';
    footerDiv.textContent = `© ${new Date().getFullYear()} Evoke Technologies. All rights reserved.`;
    tempDiv.appendChild(footerDiv);

    document.body.appendChild(tempDiv);

    // @ts-ignore
    import('html2pdf.js').then((html2pdf) => {
      html2pdf.default()
        .from(tempDiv)
        .set({
          margin: 0.5,
          filename: 'Requirements_Document.pdf',
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        })
        .save()
        .then(() => {
          document.body.removeChild(tempDiv);
        });
    });
  }

  public getTextContentForBlob(blob: string, index: number): string {
    const ext = this.getFileExtension(blob);
    if (ext === 'wav' || ext === 'mp3') {
      return this.documentText || '';
    }
    if (ext === 'txt') {
      return this.textContent || '';
    }
    if (ext === 'docx' || ext === 'pdf') {
      if (this.analyzedContents && this.analyzedContents[index]) {
        try {
          const parsed = JSON.parse(this.analyzedContents[index]);
          if (parsed && typeof parsed === 'object' && parsed.content) {
            return parsed.content;
          }
        } catch (e) {
          // Not JSON, just return as is
          return this.analyzedContents[index];
        }
        return this.analyzedContents[index];
      }
      return '';
    }
    return '';
  }

  // Utility to extract only text content from a JSON string (for use in comparison modal)
  public extractTextContent(input: string): string {
    if (!input) return '';
    try {
      const parsed = JSON.parse(input);
      if (parsed && typeof parsed === 'object' && parsed.content) {
        return parsed.content;
      }
    } catch (e) {
      // Not JSON, just return as is
      return input;
    }
    return input;
  }
}
