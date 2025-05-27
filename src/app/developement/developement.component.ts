import { Component, OnInit } from '@angular/core';
import jsPDF from 'jspdf';
import { CommonModule } from '@angular/common';
import { RequirementService } from '../services/requirement.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';

@Component({
  selector: 'app-developement',
  templateUrl: './developement.component.html',
  styleUrls: ['./developement.component.css'],
    imports: [
    CommonModule
  ],
})
export class DevelopementComponent implements OnInit {
  lastGeneratedSolution: string = '';

    promptText: string = '';
  loading: boolean = false;
  result: any = null;


  constructor(private reqService: RequirementService, private sanitizer: DomSanitizer) {}

    ngOnInit(): void {
  }

generateSolution() {
    this.loading = true;
    this.result = null;

    this.promptText = (document.getElementById('promptText') as HTMLInputElement)?.value || '';

    this.reqService.generateRequirements(this.promptText, false, false).subscribe({
      next: (res) => {
        this.result = res?.choices?.[0]?.message?.content ;
        this.loading = false;
        
      },
      error: (err) => {
        console.error('Error generating:', err);
        this.loading = false;
      }
    });
  }

  get formattedResult(): SafeHtml {
    let html: string = '';
    if (this.result) {
      const parsed = marked.parse(this.result);
      if (typeof parsed === 'string') {
        html = parsed;
      } else if (parsed instanceof Promise) {
        // If marked.parse returns a Promise, handle it asynchronously (fallback: show loading or empty)
        // You may want to refactor this to use async pipe in template for full support
        parsed.then(res => {
          html = res;
        });
        html = ''; // or show a loading indicator
      }
    }
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  // ✅ Shared method for downloading PDF with optional title override
  downloadPromptLibrary(promptTitle: string = 'Prompt Library') {
    const content = this.lastGeneratedSolution || 'No solution generated yet.';
    this.downloadPdf(content, `${promptTitle}.pdf`);
  }

  improvePrompt() {

     this.loading = true;
    this.result = null;
     this.promptText = (document.getElementById('promptText') as HTMLInputElement)?.value || '';
    this.reqService.generateRequirements(this.promptText +' (Please make it more detailed and structured)', false, false).subscribe({
      next: (res) => {
        this.result = res?.choices?.[0]?.message?.content ;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error generating:', err);
        this.loading = false;
      }
    });
  }

  
  onPromptInput(event: any) {
    this.promptText = event.target.value;
  }

  private downloadPdf(content: string, fileName: string) {
    const doc = new jsPDF();
    const lines = doc.splitTextToSize(content, 180);
    doc.setFontSize(12);
    doc.text(lines, 10, 20);
    doc.save(fileName);
  }

    downloadPromptLibrary1(): void {
    const fileUrl = 'assets/evoke_ai_prompts_library.pdf'; // Path to the PDF file
  
    // Fetch the file using Fetch API
    fetch(fileUrl)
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
}
