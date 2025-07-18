import { Component, OnInit, AfterViewChecked } from '@angular/core';
import jsPDF from 'jspdf';
import { CommonModule } from '@angular/common';
import { RequirementService } from '../services/requirement.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import { FormsModule } from '@angular/forms';

declare const Prism: any;

@Component({
  selector: 'app-developement',
  templateUrl: './developement.component.html',
  styleUrls: ['./developement.component.css'],
  standalone: true,
  imports: [CommonModule,FormsModule],
})
export class DevelopementComponent implements OnInit, AfterViewChecked {
  lastGeneratedSolution: string = '';
  promptText: string = '';
  loading: boolean = false;
  result: any = null;
  private highlightPending = false;
  technologies: string[] = ['.NET', 'Angular', 'Python', 'Java', 'Node.js'];
selectedTech: string = '.NET';
showSuggestions = false;

predefinedPrompts = [
  { text: 'Web-based task scheduling app with user management' },
  { text: 'A dashboard to visualize KPIs and financial metrics' },
  { text: 'Build a chatbot to help with HR queries' },
  { text: 'Real-time GPS tracker for delivery drivers' },
  { text: 'AI-powered recommendation engine for products' },
    { text: 'Create an interface for global error handling middleware in a .NET Core Web API project to catch and log exceptions, and return a user-friendly error message for API error'},
  { text: 'Create a controller with all the relevant endpoints. Every endpoint should have the complete list of catch blocks to catch the exceptions of 400,401, 403, 404, 413 and 500 status codes and return the result in the form of actionresult.' }
];

filteredPrompts = [...this.predefinedPrompts];
  constructor(private reqService: RequirementService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {}

  ngAfterViewChecked(): void {
    if (this.highlightPending && this.result) {
      Prism.highlightAll();
    //  this.addCopyButtons();
      this.highlightPending = false;
    }
  }

filterPromptList() {
  const term = this.promptText.toLowerCase();
  this.filteredPrompts = this.predefinedPrompts.filter(p =>
    p.text.toLowerCase().includes(term)
  );
}

selectPrompt(value: string) {
  this.promptText = value;
  this.showSuggestions = false;
}

hideSuggestionsWithDelay() {
  // Delay hiding so click events can register
  setTimeout(() => this.showSuggestions = false, 200);
}

  generateSolution() {
    this.loading = true;
    this.result = null;
    this.promptText = (document.getElementById('promptText') as HTMLInputElement)?.value || '';
      const selectedPrompt = `${this.selectedTech} - ${this.promptText}`;

    this.reqService.generateRequirements(selectedPrompt,'', false, false, false).subscribe({
      next: (res) => {
        this.result = res.GeneratedHtml[0]?.choices?.[0]?.message?.content;
        this.lastGeneratedSolution = this.result;
        this.highlightPending = true;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error generating:', err);
        this.loading = false;
      },
    });
  }

get formattedResult(): SafeHtml {
  if (!this.result) return '';

  const rawHtml = marked.parse(this.result).toString();

  let blockIdCounter = 0;
  const enhancedHtml = rawHtml.replace(/<pre><code class="(.*?)">/g, (match, langClass) => {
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
        <pre><code class="${langClass}" id="${uniqueId}">`;
  }).replace(/<\/code><\/pre>/g, '</code></pre></div>');

  return this.sanitizer.bypassSecurityTrustHtml(enhancedHtml);
}


  // private addCopyButtons(): void {
  //   const codeBlocks = document.querySelectorAll('pre > code');
  //   let idCounter = 0;

  //   codeBlocks.forEach((block) => {
  //     const pre = block.parentElement!;
  //     if (pre.querySelector('.copy-btn')) return;

  //     const btn = document.createElement('button');
  //     const id = `copy-btn-${idCounter++}`;
  //     btn.id = id;
  //     btn.innerHTML = '📋';
  //     btn.classList.add('copy-btn');
  //     btn.style.position = 'absolute';
  //     btn.style.top = '10px';
  //     btn.style.right = '10px';
  //     btn.style.zIndex = '10';
  //     btn.style.background = '#fff';
  //     btn.style.border = '1px solid #ccc';
  //     btn.style.borderRadius = '4px';
  //     btn.style.cursor = 'pointer';

  //     pre.style.position = 'relative';
  //     pre.style.paddingTop = '2.5em';

  //     btn.onclick = () => this.copyCode(block.textContent || '', id);
  //     pre.appendChild(btn);
  //   });
  // }

  // copyCode(code: string, id: string) {
  //   navigator.clipboard.writeText(code).then(() => {
  //     const btn = document.getElementById(id);
  //     if (!btn) return;

  //     btn.textContent = 'Copied ✔️';

  //     const pre = btn.closest('pre');
  //     if (pre) {
  //       pre.style.backgroundColor = '#e6ffed';
  //     }

  //     setTimeout(() => {
  //       btn.textContent = '📋';
  //       if (pre) {
  //         pre.style.backgroundColor = '';
  //       }
  //     }, 2000);
  //   });
  // }

  downloadPromptLibrary(promptTitle: string = 'Prompt Library') {
    const content = this.lastGeneratedSolution || 'No solution generated yet.';
    this.downloadPdf(content, `${promptTitle}.pdf`);
  }

  private downloadPdf(content: string, fileName: string) {
    const doc = new jsPDF();
    const lines = doc.splitTextToSize(content, 180);
    doc.setFontSize(12);
    doc.text(lines, 10, 20);
    doc.save(fileName);
  }

  downloadPromptLibrary1(): void {
    const fileUrl = 'assets/evoke_ai_prompts_library.pdf';
    fetch(fileUrl)
      .then(response => {
        if (!response.ok) throw new Error(`Failed to fetch the file: ${response.statusText}`);
        return response.blob();
      })
      .then(blob => {
        const anchor = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        anchor.href = objectUrl;
        anchor.download = 'evoke_ai_prompts_library.pdf';
        anchor.click();
        URL.revokeObjectURL(objectUrl);
      })
      .catch(error => console.error('Error downloading the file:', error));
  }


}
