import { Component, EventEmitter, OnInit, OnDestroy, Output, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { RequirementService } from '../services/requirement.service';
import { RequirementDataService } from '../services/requirement-data.service';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Header, Table, TableRow, TableCell, Footer, AlignmentType, WidthType } from 'docx';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import { LoaderComponent } from "../loader/loader.component";
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

declare const Prism: any;

// Register Chart.js components
Chart.register(...registerables);


@Component({
  selector: 'app-preview-download',
  standalone: true,
  imports: [CommonModule, FormsModule, LoaderComponent],
  templateUrl: './preview-download.component.html',
  styleUrls: ['./preview-download.component.css']
})
export class PreviewDownloadComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @ViewChild('outputContainer', { static: false }) outputContainer!: ElementRef;
  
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
  selection: string = '';
  similarityScore: number = 0;
  reportFileName: string = '';

  // Search functionality properties
  searchText: string = '';
  searchResults: { start: number; end: number }[] = [];
  currentSearchIndex: number = 0;
  hasSearchResults: boolean = false;
  private cachedHighlightedText: string = '';
  private lastSearchText: string = '';
  private lastSearchIndex: number = -1;

  // Similarity Score Modal properties
  showSimilarityModal: boolean = false;
  similarityScoreData: any = null;
  isLoadingSimilarity: boolean = false;
  showDetailedMetrics: boolean = false;
  selectedChunkDetails: any = null;

  // Chart properties
  public chartType: ChartType = 'doughnut';
  public chartData: any;
  public chartOptions: ChartConfiguration['options'];
  private chart: Chart | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private requirementService: RequirementService,
    private dataService: RequirementDataService,
    private router: Router,
    private cdr: ChangeDetectorRef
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
    this.selection = this.requirementData.selection || '';
    this.isautomated = this.requirementData.automatedTestCase;
    this.fromPage = this.requirementData.fromPage || null;
    this.blobUrls = this.requirementData.documents || [];
    this.isDocumentsPreview = this.requirementData.isDocumentsPreview || false;
    this.documentText = this.requirementData.documentText || null;
    this.textContent = this.requirementData?.virtualTextDocument?.content || null;

    if (this.blobUrls.length === 0) {
      if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
        this.fetchMessageContent(useCaseInput, false, true, false);
      } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
        this.fetchMessageContent(useCaseInput, true, false, false);
      } else if (this.selectedUseCase?.includes('Generate User stories')) {
        this.fetchMessageContent(useCaseInput, false, false, false);
      } else if (this.selectedUseCase?.includes('Generate RFP Document')) {
        this.fetchMessageContent(useCaseInput, false, false, true);
      }
    } else {
      // Files uploaded but not yet analyzed
      this.isLoaded = true;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onIframeLoad(): void {
    console.log('Iframe has loaded successfully.');
    this.isLoaded = true;
  }

  fetchMessageContent(input: string, isRequirements: boolean, isTestCases: boolean, isRFP: boolean) {
    if (this.requirementData?.virtualTextDocument == null || this.requirementData?.virtualTextDocument == undefined) {
      input = input + " and " + this.requirementData.manualInput;
    }
    this.userInputForComparison = input;
    this.currentAnalyzedFile = '';
    this.currentAnalyzedFileIndex = -1;
    this.showComparisonModal = true;
        this.requirementService.generateRequirements(input, this.selection, isRequirements, isTestCases, isRFP).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        let contentList: string[] = [];
        // Remove the old similarity score assignment
        // this.similarityScore = response?.SimilarityScore || 0;

        // If it's an array (multi-prompt case)
        if (Array.isArray(response.GeneratedHtml)) {
          contentList = response.GeneratedHtml.map((r: any) => r?.choices?.[0]?.message?.content ?? '');
        } else if (response?.GeneratedHtml?.choices?.[0]?.message?.content) {
          contentList = [response.GeneratedHtml.choices[0].message.content];
        } else if (typeof response?.GeneratedHtml === 'string') {
          contentList = [response.GeneratedHtml];
        } else if (response?.content) {
          contentList = [response.content];
        }        // Join with separator or customize display logic
        const rawMessage = contentList.join('<hr/>');
        if (this.isautomated) {

          this.result = rawMessage;

          this.isDocumentsPreview = false;
          this.isLoaded = true;

        }
        else {
          const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
          this.apiResponseForComparison = cleanMessage;
          this.clearCachedHighlightedText();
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
      const isRFPDoc = this.selectedUseCase.includes('Generate RFP Document');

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
            if (fileName === 'manual-text-input.txt') {
              this.loadingText = `Reading text from ${fileName}...`;
              content = this.textContent || '';
              analyzedContent = content;
            } else {
              this.loadingText = `Reading text from ${fileName}...`;
              // Try to get content from local cache first (avoiding CORS/Backend issues)
              if (this.requirementData.uploadedFileContents && this.requirementData.uploadedFileContents[fileName]) {
                   content = this.requirementData.uploadedFileContents[fileName];
              } else {
                  // Fallback to fetch if not in cache (may fail if CORS is issue)
                  try {
                    content = await firstValueFrom(this.requirementService.getTextFileContent(blobUrl));
                  } catch (e) {
                    console.error(`Failed to download text file ${fileName}`, e);
                    content = '';
                  }
              }
              analyzedContent = content;
            }
            break;

          case 'docx':
          case 'pdf':
          case 'pptx':
            this.loadingText = `Starting ${fileName} analysis...`;
            const message = await firstValueFrom(this.requirementService.analyzeDocument(blobUrl));
            let extractedContent = '';

          if (Array.isArray(message)) {
            extractedContent = message
              .map(section =>
                section?.sentences?.map((s: any) => s.content).join(' !!! ')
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
    const combinedInput = allContents.join('\n\n !!! ') + '\n\nand  !!!  \n\n' + this.requirementData.manualInput;
    this.userInputForComparison = combinedInput;
      this.currentAnalyzedFile = '';
      this.currentAnalyzedFileIndex = -1;
      this.showComparisonModal = true;

      if (isRequirementDoc && !isRFPDoc) {
        this.loadingText = `Generating requirement document...`;
      } else if (!isRequirementDoc && !isRFPDoc) {
        this.loadingText = `Generating user stories document...`;
      } else if (!isRequirementDoc && isRFPDoc) {
        this.loadingText = `Generating RFP document...`;
      }
        this.requirementService.generateRequirements(combinedInput, this.selection, true, !isRequirementDoc, isRFPDoc).pipe(takeUntil(this.destroy$)).subscribe({
        next: (response: any) => {
          let contentList: string[] = [];
          // Remove the old similarity score assignment
          // this.similarityScore = response?.SimilarityScore || 0;

          // If it's an array (multi-prompt case)
          // If it's an array (multi-prompt case)
          if (Array.isArray(response.GeneratedHtml)) {
            contentList = response.GeneratedHtml.map((r: any) => r?.choices?.[0]?.message?.content ?? '');
          }
          // If it's a single object (single-prompt case)
          else if (response?.GeneratedHtml?.choices?.[0]?.message?.content) {
            contentList = [response.GeneratedHtml.choices[0].message.content];
          }
          // If GeneratedHtml is directly a string
          else if (typeof response?.GeneratedHtml === 'string') {
            contentList = [response.GeneratedHtml];
          }
          // Fallback if content is directly in response
          else if (response?.content) {
            contentList = [response.content];
          }          // Join with separator or customize display logic
          const rawMessage = contentList.join('<hr/>');
          const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
          this.apiResponseForComparison = cleanMessage;
          this.clearCachedHighlightedText();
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
          if (fileName === 'manual-text-input.txt') {
            this.loadingText = `Reading text content from ${fileName}...`;
            content = this.textContent || '';
            analyzedContent = content;
          } else {
            this.loadingText = `Reading text content from ${fileName}...`;
            let extractedContent = '';
            
            // Try local cache first
            if (this.requirementData.uploadedFileContents && this.requirementData.uploadedFileContents[fileName]) {
                extractedContent = this.requirementData.uploadedFileContents[fileName];
            } else {
                try {
                  extractedContent = await firstValueFrom(this.requirementService.getTextFileContent(blobUrl));
                } catch (e) {
                  console.error(`Failed to download text file ${fileName}`, e);
                  extractedContent = '';
                }
            }
            
            content = extractedContent + '\n\nand\n\n' + this.requirementData.manualInput || '';
            analyzedContent = extractedContent || ''; // Store just the file content for consistency
          }
          break;

        case 'docx':
        case 'pdf':
        case 'pptx':
          this.loadingText = `Starting ${fileName} document analysis...`;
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
      const isRFPDoc = this.selectedUseCase.includes('Generate RFP Document');
      this.userInputForComparison = content;
      this.currentAnalyzedFile = blobUrl;
      this.currentAnalyzedFileIndex = idx;
      this.showComparisonModal = true;

      if (content) {
        if (isRequirementDoc && !isRFPDoc) {
          this.loadingText = `Generating requirement document for ${fileName}...`;
          this.reportFileName = 'Requirements Document';
        } else if (!isRequirementDoc && !isRFPDoc) {
          this.loadingText = `Generating user stories document for ${fileName}...`;
          this.reportFileName = 'User Stories Document';
        } else if (!isRequirementDoc && isRFPDoc) {
          this.loadingText = `Generating RFP document for ${fileName}...`;
          this.reportFileName = 'RFP Document';
        }

        this.requirementService.generateRequirements(content, this.selection, true, !isRequirementDoc, isRFPDoc).pipe(takeUntil(this.destroy$)).subscribe({
          next: (response: any) => {
            let contentList: string[] = [];
            // Remove the old similarity score assignment
            // this.similarityScore = response?.SimilarityScore || 0;

            // If it's an array (multi-prompt case)
            // If it's an array (multi-prompt case)
            if (Array.isArray(response.GeneratedHtml)) {
              contentList = response.GeneratedHtml.map((r: any) => r?.choices?.[0]?.message?.content ?? '');
            }
            // If it's a single object (single-prompt case)
            else if (response?.GeneratedHtml?.choices?.[0]?.message?.content) {
              contentList = [response.GeneratedHtml.choices[0].message.content];
            }
            // If GeneratedHtml is directly a string
            else if (typeof response?.GeneratedHtml === 'string') {
              contentList = [response.GeneratedHtml];
            }
            // Fallback if content is directly in response
            else if (response?.content) {
              contentList = [response.content];
            }

            // Join with separator or customize display logic
            const rawMessage = contentList.join('<hr/>');
            const cleanMessage = rawMessage.replace(/```(?:html)?|```/g, '').trim();
            this.apiResponseForComparison = cleanMessage;
            this.clearCachedHighlightedText();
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
      // Extract title from content (assume first h1 or h2 is the title)
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = this.messageContent;

      let titleText = '';

      if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
        titleText = 'Test Cases Document';
        this.reportFileName = 'Test Cases Document';
      } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
        titleText = 'Requirements Document';
        this.reportFileName = 'Requirements Document';
      } else if (this.selectedUseCase?.includes('Generate User stories')) {
        titleText = 'User Stories Document';
        this.reportFileName = 'User Stories Document';
      } else if (this.selectedUseCase?.includes('Generate RFP Document')) {
        titleText = 'RFP Document';
        this.reportFileName = 'RFP Document';
      }

      let remainingContent = this.messageContent;

      // Try to extract title from first heading
      const firstH1 = tempDiv.querySelector('h1');
      const firstH2 = tempDiv.querySelector('h2');

      if (firstH1) {
        titleText = firstH1.textContent || titleText;
        firstH1.remove();
        remainingContent = tempDiv.innerHTML;
      } else if (firstH2) {
        titleText = firstH2.textContent || titleText;
        firstH2.remove();
        remainingContent = tempDiv.innerHTML;
      }

      // Sanitize the remaining HTML content
      const sanitizedHtml = remainingContent.replace(/<(style|script|meta|link|head)[^>]*>[\s\S]*?<\/\1>/gi, '');
      const contentDiv = document.createElement('div');
      contentDiv.innerHTML = sanitizedHtml;

      // Load company logo
      const logoImageUrl = 'assets/logos/logo2.png';
      const logoResponse = await fetch(logoImageUrl);
      const logoImageBlob = await logoResponse.blob();
      const logoImageArrayBuffer = await logoImageBlob.arrayBuffer();
      const logoImageUint8Array = new Uint8Array(logoImageArrayBuffer);

      // Use (Paragraph | Table)[] for section children
      const sectionChildren: (Paragraph | Table)[] = [];

      // TITLE PAGE SECTION
      // Add large spacing at the top
      sectionChildren.push(new Paragraph({
        text: '',
        spacing: { before: 2000, after: 200 },
      }));

      // Company logo centered
      sectionChildren.push(new Paragraph({
        children: [
          new ImageRun({
            data: logoImageUint8Array,
            transformation: { width: 120, height: 120 },
            type: 'png',
          })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 400 },
      }));

      // Document title
      sectionChildren.push(new Paragraph({
        children: [new TextRun({ text: titleText, bold: true, size: 72, color: '2c3e50' })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 300 },
      }));

      // Generation date
      sectionChildren.push(new Paragraph({
        children: [new TextRun({ text: `Generated on ${new Date().toLocaleDateString()}`, size: 36, color: '7f8c8d' })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 400 },
      }));

      // Company name
      sectionChildren.push(new Paragraph({
        children: [new TextRun({ text: 'Evoke Technologies', size: 32, color: '95a5a6' })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 600, after: 400 },
      }));

      // Page break to start content on next page
      sectionChildren.push(new Paragraph({
        text: '',
        pageBreakBefore: true,
        spacing: { before: 400, after: 200 },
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
                children: [new TextRun({ text: normalizedText, bold: true, size: 48, color: '2c3e50' })],
                spacing: { before: 600, after: 300 },
                alignment: AlignmentType.LEFT,
                style: 'MyHeading1Style',
                pageBreakBefore: true,
                border: {
                  bottom: {
                    color: '3498db',
                    space: 1,
                    style: 'single',
                    size: 6,
                  },
                },
              });
              break;
            case 'h2':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 40, color: '34495e' })],
                spacing: { before: 400, after: 250 },
                alignment: AlignmentType.LEFT,
                style: 'MyHeading2Style',
                border: {
                  bottom: {
                    color: 'bdc3c7',
                    space: 1,
                    style: 'single',
                    size: 4,
                  },
                },
              });
              break;
            case 'h3':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 36, color: '34495e' })],
                spacing: { before: 350, after: 200 },
                alignment: AlignmentType.LEFT,
                style: 'MyHeading3Style',
              });
              break;
            case 'h4':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: true, size: 32, color: '34495e' })],
                spacing: { before: 300, after: 150 },
                alignment: AlignmentType.LEFT,
                style: 'MyContentStyle',
              });
              break;
            case 'p':
              paragraph = new Paragraph({
                children: [new TextRun({ text: normalizedText, bold: false, size: 24, color: '34495e' })],
                spacing: { before: 300, after: 150 },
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

      Array.from(contentDiv.children).forEach(x => {
        if (x.className.includes('section') || x.tagName.toLowerCase() == 'section' || x.tagName.toLowerCase() == 'div') {
          sectionChildren.push(new Paragraph({
            text: '',
            pageBreakBefore: x.children.length > 4,
            spacing: { before: 400, after: 200 },
          }));

          Array.from(x.children).forEach(y => processNode(y));
        } else {
          processNode(x)
        }
      });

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
      a.download = `${this.reportFileName.replace(' ', '_')}.docx`;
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

    // Create a temporary element to render the HTML with page-specific styling
    const tempDiv = document.createElement('div');
    tempDiv.style.background = '#fff';
    tempDiv.style.position = 'relative';
    tempDiv.style.fontFamily = 'Arial, sans-serif';

    // Add CSS for headers and footers on each page
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      @media print {
        @page {
          margin: 1in 0.5in 1in 0.5in;
          size: A4;

          @top-left {
            content: "For Internal Use Only";
            font-weight: bold;
            color: #999;
            font-size: 12px;
            margin-top: 0.3in;
          }

          @top-right {
            content: url('assets/logos/logo2.png');
            margin-top: 0.2in;
            width: 40px;
            height: 40px;
          }

          @bottom-center {
            content: "© ${new Date().getFullYear()} Evoke Technologies. All rights reserved.";
            font-size: 10px;
            color: #666;
            margin-bottom: 0.3in;
          }
        }

        /* Hide headers/footers on title page */
        @page :first {
          @top-left { content: none; }
          @top-right { content: none; }
          @bottom-center { content: none; }
        }

        .title-page {
          page-break-after: always;
        }

        .content-area {
          margin-top: 80px;
          margin-bottom: 60px;
          padding: 20px;
        }

        .page-break {
          page-break-before: always;
        }

        /* Section styling */
        h1 {
          page-break-before: auto;
          page-break-after: avoid;
          page-break-inside: avoid;
        }

        h2, h3, h4 {
          page-break-after: avoid;
          page-break-inside: avoid;
        }

        p, li {
          page-break-inside: avoid;
          orphans: 3;
          widows: 3;
        }

        table {
          page-break-inside: avoid;
        }
      }

      .pdf-container {
        max-width: 8.5in;
        margin: 0 auto;
        background: white;
        position: relative;
        font-family: 'Arial', sans-serif;
      }

      .title-page {
        page-break-after: always;
        margin: 0;
        padding: 0;
      }

      .content-area {
        padding: 0 20px;
        line-height: 1.6;
      }

      /* Enhanced content styling */
      .content-area h1 {
        color: #2c3e50;
        font-size: 24px;
        margin-top: 40px;
        margin-bottom: 20px;
        border-bottom: 2px solid #3498db;
        padding-bottom: 10px;
        page-break-before: always;
      }

      .content-area h2 {
        color: #34495e;
        font-size: 20px;
        margin-top: 30px;
        margin-bottom: 15px;
        border-bottom: 1px solid #bdc3c7;
        padding-bottom: 8px;
      }

      .content-area h3 {
        color: #34495e;
        font-size: 18px;
        margin-top: 25px;
        margin-bottom: 12px;
        font-weight: bold;
      }

      .content-area p {
        margin-bottom: 12px;
        text-align: justify;
        line-height: 1.6;
      }

      .content-area ul, .content-area ol {
        margin: 15px 0;
        padding-left: 25px;
      }

      .content-area li {
        margin-bottom: 8px;
        line-height: 1.5;
      }

      .content-area table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
        border: 1px solid #ddd;
      }

      .content-area th, .content-area td {
        border: 1px solid #ddd;
        padding: 12px;
        text-align: left;
      }

      .content-area th {
        background-color: #f2f2f2;
        font-weight: bold;
      }
    `;

    // Add the style to the document head temporarily
    document.head.appendChild(styleElement);

    // Create the PDF container with proper structure
    tempDiv.className = 'pdf-container';

    // Extract title from content (assume first h1 or h2 is the title)
    const tempContentDiv = document.createElement('div');
    tempContentDiv.innerHTML = contentHtml;

    let titleText = '';

    if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
      titleText = 'Test Cases Document';
      this.reportFileName = 'Test Cases Document';
    } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
      titleText = 'Requirements Document';
      this.reportFileName = 'Requirements Document';
    } else if (this.selectedUseCase?.includes('Generate User stories')) {
      titleText = 'User Stories Document';
      this.reportFileName = 'User Stories Document';
    } else if (this.selectedUseCase?.includes('Generate RFP Document')) {
      titleText = 'RFP Document';
      this.reportFileName = 'RFP Document';
    }

    let remainingContent = contentHtml;

    // Try to extract title from first heading
    const firstH1 = tempContentDiv.querySelector('h1');
    const firstH2 = tempContentDiv.querySelector('h2');

    if (firstH1) {
      titleText = firstH1.textContent || titleText;
      firstH1.remove();
      remainingContent = tempContentDiv.innerHTML;
    } else if (firstH2) {
      titleText = firstH2.textContent || titleText;
      firstH2.remove();
      remainingContent = tempContentDiv.innerHTML;
    }

    // Format remaining content with proper section styling
    const formattedContent = remainingContent
      .replace(/<h1([^>]*)>/g, '<h1$1 style="page-break-before: always; margin-top: 40px; margin-bottom: 20px; color: #2c3e50; font-size: 24px; font-weight: bold; border-bottom: 2px solid #3498db; padding-bottom: 10px;">')
      .replace(/<h2([^>]*)>/g, '<h2$1 style="margin-top: 30px; margin-bottom: 15px; color: #34495e; font-size: 20px; font-weight: bold; border-bottom: 1px solid #bdc3c7; padding-bottom: 8px;">')
      .replace(/<h3([^>]*)>/g, '<h3$1 style="margin-top: 25px; margin-bottom: 12px; color: #34495e; font-size: 18px; font-weight: bold;">')
      .replace(/<h4([^>]*)>/g, '<h4$1 style="margin-top: 20px; margin-bottom: 10px; color: #34495e; font-size: 16px; font-weight: bold;">')
      .replace(/<p>/g, '<p style="margin-bottom: 12px; line-height: 1.6; text-align: justify;">')
      .replace(/<ul>/g, '<ul style="margin: 15px 0; padding-left: 25px;">')
      .replace(/<ol>/g, '<ol style="margin: 15px 0; padding-left: 25px;">')
      .replace(/<li>/g, '<li style="margin-bottom: 8px; line-height: 1.5;">')
      .replace(/<table>/g, '<table style="width: 100%; border-collapse: collapse; margin: 20px 0; border: 1px solid #ddd;">')
      .replace(/<th>/g, '<th style="border: 1px solid #ddd; padding: 12px; background-color: #f2f2f2; font-weight: bold; text-align: left;">')
      .replace(/<td>/g, '<td style="border: 1px solid #ddd; padding: 12px;">');

    tempDiv.innerHTML = `
      <!-- Title Page -->
      <div class="title-page" style="height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; page-break-after: always;">
        <div style="margin-bottom: 100px;">
          <img src="assets/logos/logo2.png" alt="Company Logo" style="width: 120px; height: 120px; margin-bottom: 40px;" />
          <h1 style="font-size: 36px; color: #2c3e50; margin: 30px 0; font-weight: bold; line-height: 1.2;">${titleText}</h1>
          <p style="font-size: 18px; color: #7f8c8d; margin: 20px 0;">Generated on ${new Date().toLocaleDateString()}</p>
          <div style="width: 200px; height: 2px; background: linear-gradient(to right, #3498db, #2ecc71); margin: 40px auto;"></div>
          <p style="font-size: 16px; color: #95a5a6; margin-top: 40px;">Evoke Technologies</p>
        </div>
      </div>

      <!-- Content Pages -->
      <div class="content-area" style="padding: 40px 30px; line-height: 1.6;">
        ${formattedContent}
      </div>
    `;

    document.body.appendChild(tempDiv);

    // @ts-ignore
    import('html2pdf.js').then((html2pdf) => {
      const opt = {
        margin: [0.8, 0.5, 0.8, 0.5], // top, left, bottom, right
        filename: `${this.reportFileName.replace(' ', '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          logging: false
        },
        jsPDF: {
          unit: 'in',
          format: 'a4',
          orientation: 'portrait',
          putOnlyUsedFonts: true
        },
        pagebreak: {
          mode: ['avoid-all', 'css', 'legacy'],
          before: '.page-break',
          after: '.page-break',
          avoid: 'tr'
        }
      };

      html2pdf.default()
        .from(tempDiv)
        .set(opt)
        .toPdf()
        .get('pdf')
        .then(async (pdf: any) => {
          const totalPages = pdf.internal.getNumberOfPages();

          // Load and convert logo to base64 for PDF
          let logoData: string | null = null;
          try {
            const logoResponse = await fetch('assets/logos/logo2.png');
            const logoBlob = await logoResponse.blob();
            const logoBase64 = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(logoBlob);
            });
            logoData = logoBase64;
          } catch (error) {
            console.warn('Could not load logo for PDF headers:', error);
          }

          // Add header and footer to each page (skip title page)
          for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);

            // Skip headers/footers on the first page (title page)
            if (i === 1) {
              continue;
            }

            // Header - Left side text
            pdf.setFontSize(10);
            pdf.setTextColor(153, 153, 153);
            pdf.text('For Internal Use Only', 0.5, 0.5);

            // Header - Right side logo
            if (logoData) {
              try {
                const pageWidth = pdf.internal.pageSize.getWidth();
                pdf.addImage(logoData, 'PNG', pageWidth - 1, 0.2, 0.4, 0.4);
              } catch (logoError) {
                console.warn('Error adding logo to page', i, ':', logoError);
              }
            }

            // Footer with adjusted page numbering (exclude title page)
            pdf.setFontSize(8);
            pdf.setTextColor(102, 102, 102);
            const footerText = `© ${new Date().getFullYear()} Evoke Technologies. All rights reserved.`;
            const pageWidth = pdf.internal.pageSize.getWidth();
            const textWidth = pdf.getStringUnitWidth(footerText) * 8 / pdf.internal.scaleFactor;
            const x = (pageWidth - textWidth) / 2;
            pdf.text(footerText, x, pdf.internal.pageSize.getHeight() - 0.3);

            // Page number (content pages only, starting from 1)
            pdf.setFontSize(8);
            pdf.setTextColor(102, 102, 102);
            const contentPageNumber = i - 1; // Subtract 1 to exclude title page
            const totalContentPages = totalPages - 1;
            pdf.text(`Page ${contentPageNumber} of ${totalContentPages}`, pageWidth - 1.5, pdf.internal.pageSize.getHeight() - 0.3);
          }

          return pdf;
        })
        .save()
        .then(() => {
          document.body.removeChild(tempDiv);
          document.head.removeChild(styleElement);
        })
        .catch((error: any) => {
          console.error('PDF generation error:', error);
          document.body.removeChild(tempDiv);
          document.head.removeChild(styleElement);
        });
    });
  }

  downloadTxt() {
    let contentHtml = '';
    if (this.result) {
      contentHtml = this.result;
    } else if (this.messageContent) {
      contentHtml = this.messageContent;
    } else {
      alert('No content available to download as TXT.');
      return;
    }

    // Determine filename if not set (logic copied from downloadPdf)
    if (!this.reportFileName) {
        if (this.selectedUseCase?.includes('Generate Test Cases for Use Case')) {
            this.reportFileName = 'Test Cases Document';
        } else if (this.selectedUseCase?.includes('Generate Requirement Document')) {
            this.reportFileName = 'Requirements Document';
        } else if (this.selectedUseCase?.includes('Generate User stories')) {
            this.reportFileName = 'User Stories Document';
        } else if (this.selectedUseCase?.includes('Generate RFP Document')) {
            this.reportFileName = 'RFP Document';
        } else {
            this.reportFileName = 'Document';
        }
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = contentHtml;
    
    // enhance readability by adding newlines for block elements before getting text
    // (innerText usually handles this, but being explicit helps with some html structures)
    const textContent = tempDiv.innerText; 

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.reportFileName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  public getTextContentForBlob(blob: string, index: number): string {
    const ext = this.getFileExtension(blob);
    if (ext === 'wav' || ext === 'mp3') {
      return this.documentText || '';
    }
    if (ext === 'txt') {
      return this.textContent || '';
    }
    if (ext === 'docx' || ext === 'pdf' || ext === 'pptx') {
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

  // Search functionality methods
  onSearchInput(): void {
    if (this.searchText.trim()) {
      this.performSearch();
    } else {
      this.clearSearchResults();
    }
    this.cdr.detectChanges();
  }

  private stripHtmlContent(text: string): string {
    if (!text) return '';
    text = text.replace(/<style[\s\S]*?<\/style>/gi, '');
    text = text.replace(/<script[\s\S]*?<\/script>/gi, '');
    text = text.replace(/<[^>]+>/g, '');
    return text;
  }

  performSearch(): void {
    this.searchResults = [];
    this.currentSearchIndex = 0;
    
    if (!this.searchText.trim()) {
      this.hasSearchResults = false;
      this.clearCachedHighlightedText();
      return;
    }
    const content = this.stripHtmlContent(this.apiResponseForComparison || '');
    const searchTerm = this.searchText.trim().toLowerCase();
    const contentLower = content.toLowerCase();
    
    let index = 0;
    while (index < content.length) {
      const foundIndex = contentLower.indexOf(searchTerm, index);
      if (foundIndex === -1) break;
      
      this.searchResults.push({
        start: foundIndex,
        end: foundIndex + searchTerm.length
      });
      
      index = foundIndex + 1;
    }
    
    this.hasSearchResults = this.searchResults.length > 0;
    this.clearCachedHighlightedText(); 
    this.cdr.detectChanges(); 
    
    if (this.hasSearchResults) {
      setTimeout(() => this.scrollToCurrentMatch(), 200);
    }
  }

  searchNext(): void {
    if (this.searchResults.length === 0) return;
    
    const oldIndex = this.currentSearchIndex;
    this.currentSearchIndex = (this.currentSearchIndex + 1) % this.searchResults.length;
    console.log(`Search Next: ${oldIndex} -> ${this.currentSearchIndex} of ${this.searchResults.length}`);
    
    this.clearCachedHighlightedText(); 
    this.cdr.detectChanges();
    
    setTimeout(() => {
      this.scrollToCurrentMatch();
    }, 200);
  }

  searchPrevious(): void {
    if (this.searchResults.length === 0) return;
    
    const oldIndex = this.currentSearchIndex;
    this.currentSearchIndex = this.currentSearchIndex === 0 
      ? this.searchResults.length - 1 
      : this.currentSearchIndex - 1;
    console.log(`Search Previous: ${oldIndex} -> ${this.currentSearchIndex} of ${this.searchResults.length}`);
    
    this.clearCachedHighlightedText(); 
    this.cdr.detectChanges();
    
    setTimeout(() => {
      this.scrollToCurrentMatch();
    }, 200);
  }

  clearSearch(): void {
    this.searchText = '';
    this.clearSearchResults();
  }

  clearSearchResults(): void {
    this.searchResults = [];
    this.currentSearchIndex = 0;
    this.hasSearchResults = false;
    this.clearCachedHighlightedText();
  }

  private clearCachedHighlightedText(): void {
    this.lastSearchText = '';
    this.lastSearchIndex = -1;
    this.cachedHighlightedText = '';
  }

  getHighlightedText(): string {
    // Check if we need to regenerate the highlighted text
    if (this.lastSearchText !== this.searchText || this.lastSearchIndex !== this.currentSearchIndex) {
      this.generateHighlightedText();
      this.lastSearchText = this.searchText;
      this.lastSearchIndex = this.currentSearchIndex;
    }
    
    return this.cachedHighlightedText;
  }

  private generateHighlightedText(): void {
    // First strip HTML from the original content
    const text = this.stripHtmlContent(this.apiResponseForComparison || '');

    if (!this.searchText.trim() || !text) {
      this.cachedHighlightedText = text;
      return;
    }
    
    const searchTerm = this.searchText.trim();
    
    const searchRegex = new RegExp(this.escapeRegExp(searchTerm), 'gi');
    let matchCount = 0;
    
    const result = text.replace(searchRegex, (match) => {
      const isCurrentMatch = matchCount === this.currentSearchIndex;
      const bgColor = isCurrentMatch ? '#ff6600' : '#ffeb3b';  // Orange for current, Yellow for others
      const textColor = isCurrentMatch ? 'white' : 'black';
      const fontWeight = isCurrentMatch ? 'bold' : 'normal';
      const border = isCurrentMatch ? '2px solid #cc5200' : 'none';
      
      console.log(`Match ${matchCount}: "${match}" - Current: ${isCurrentMatch} (Index: ${this.currentSearchIndex})`);
      
      const currentClass = isCurrentMatch ? 'current-search-match' : 'search-match';
      matchCount++;
      
      return `<mark class="${currentClass}" data-match-index="${matchCount - 1}" style="background-color: ${bgColor}; color: ${textColor}; padding: 2px 4px; border-radius: 3px; font-weight: ${fontWeight}; border: ${border};">${match}</mark>`;
    });
    
    this.cachedHighlightedText = result;
  }

  escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  scrollToCurrentMatch(): void {
    setTimeout(() => {
      console.log(`Trying to scroll to match index: ${this.currentSearchIndex}`);
      
      // First try to find by class
      let currentMatch = document.querySelector('.current-search-match') as HTMLElement;
      
      if (!currentMatch) {
        // Fallback: find by data attribute
        currentMatch = document.querySelector(`mark[data-match-index="${this.currentSearchIndex}"]`) as HTMLElement;
      }
      
      if (!currentMatch) {
        // Last fallback: find all marks and use index
        const allMatches = document.querySelectorAll('mark[data-match-index]');
        console.log(`Found ${allMatches.length} total matches with data attributes`);
        
        if (allMatches.length > 0 && this.currentSearchIndex < allMatches.length) {
          currentMatch = allMatches[this.currentSearchIndex] as HTMLElement;
        }
      }
      
      if (currentMatch) {
        console.log('Found current match element, scrolling to it');
        
       
        currentMatch.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center',
          inline: 'nearest'
        });
        
    
        if (this.outputContainer?.nativeElement) {
          const container = this.outputContainer.nativeElement;
          const containerRect = container.getBoundingClientRect();
          const elementRect = currentMatch.getBoundingClientRect();
          
       
          if (elementRect.top < containerRect.top || elementRect.bottom > containerRect.bottom) {
            const scrollTop = container.scrollTop + (elementRect.top - containerRect.top) - (containerRect.height / 2);
            
            container.scrollTo({
              top: Math.max(0, scrollTop),
              behavior: 'smooth'
            });
          }
        }
      } else {
        console.log('No current match element found for scrolling');
      }
    }, 500); 
  }

  // Similarity Score Methods
  calculateSimilarityScore(): void {
    if (!this.userInputForComparison || !this.apiResponseForComparison) {
      console.error('Input or output text is missing for similarity calculation');
      return;
    }

    this.isLoadingSimilarity = true;
    
    // Clean the output text by stripping HTML
    const cleanOutput = this.stripHtmlContent(this.apiResponseForComparison);
    
    this.requirementService.calculateSimilarityScore(this.userInputForComparison, cleanOutput)
      .subscribe({
        next: (response: any) => {
          console.log('Similarity Score Response:', response);
          
          // Handle the new response format with SimilarityScores array
          if (response && response.SimilarityScores && Array.isArray(response.SimilarityScores)) {
            // Calculate average cosine similarity from the array
            const totalCosineSimilarity = response.SimilarityScores.reduce((sum: number, score: any) => {
              return sum + (score.CosineSimilarity || 0);
            }, 0);
            const averageCosineSimilarity = response.SimilarityScores.length > 0 
              ? totalCosineSimilarity / response.SimilarityScores.length 
              : 0;
            
            // Transform the response to match our expected format
            this.similarityScoreData = {
              SimilarityScores: response.SimilarityScores,
              AverageCosineSimilarity: averageCosineSimilarity,
              InputText: this.userInputForComparison,
              OutputText: cleanOutput
            };
          } else {
            // Fallback for old format
            this.similarityScoreData = response;
          }
          
          this.showSimilarityModal = true;
          this.isLoadingSimilarity = false;
          
          // Create chart after a short delay to ensure DOM is rendered
          setTimeout(() => {
            this.createSimilarityChart((this.similarityScoreData.AverageCosineSimilarity * 100) || 0);
          }, 100);
        },
        error: (error) => {
          console.error('Error calculating similarity score:', error);
          this.isLoadingSimilarity = false;
        }
      });
  }

  showChunkDetails(chunk: any): void {
    this.selectedChunkDetails = chunk;
    this.showDetailedMetrics = true;
    
    // Create detail chart after a short delay to ensure DOM is rendered
    setTimeout(() => {
      this.createDetailSimilarityChart((chunk.CosineSimilarity * 100) || 0);
    }, 100);
  }

  closeDetailedMetrics(): void {
    this.showDetailedMetrics = false;
    this.selectedChunkDetails = null;
    
    // Destroy detail chart if it exists
    const canvas = document.getElementById('detailSimilarityChart') as HTMLCanvasElement;
    if (canvas) {
      const existingChart = Chart.getChart(canvas);
      if (existingChart) {
        existingChart.destroy();
      }
    }
  }

  closeSimilarityModal(): void {
    this.showSimilarityModal = false;
    this.similarityScoreData = null;
    this.showDetailedMetrics = false;
    this.selectedChunkDetails = null;
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  // Chart methods
  createSimilarityChart(percentage: number): void {
    const canvas = document.getElementById('similarityChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destroy existing chart if it exists
    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
      existingChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const remaining = 100 - percentage;

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [percentage, remaining],
          backgroundColor: [
            percentage >= 80 ? '#28a745' : percentage >= 60 ? '#ffc107' : '#dc3545',
            '#e9ecef'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            enabled: false
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutCubic'
        }
      }
    });
  }

  getSimilarityColor(percentage: number): string {
    if (percentage >= 80) return '#28a745'; // Green
    if (percentage >= 60) return '#ffc107'; // Yellow
    return '#dc3545'; // Red
  }

  createDetailSimilarityChart(percentage: number): void {
    const canvas = document.getElementById('detailSimilarityChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destroy existing detail chart if it exists
    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
      existingChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const remaining = 100 - percentage;

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [percentage, remaining],
          backgroundColor: [
            percentage >= 80 ? '#28a745' : percentage >= 60 ? '#ffc107' : '#dc3545',
            '#e9ecef'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            enabled: false
          }
        },
        animation: {
          duration: 800,
          easing: 'easeOutCubic'
        }
      }
    });
  }
}