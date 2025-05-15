import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-developement',
  templateUrl: './developement.component.html',
  styleUrls: ['./developement.component.css']
})
export class DevelopementComponent {
  promptText: string = '';
  lastGeneratedSolution: string = '';

  generateSolution() {
    if (!this.promptText.trim()) {
      Swal.fire('Error', 'Please enter a prompt first!', 'error');
      return;
    }

    // Open Microsoft Docs search with the prompt
    const query = encodeURIComponent(this.promptText);
    window.open(`https://learn.microsoft.com/en-us/search/?terms=${query}`, '_blank');

    // Create example solution text
    this.lastGeneratedSolution = `
Prompt: ${this.promptText}

Suggested Approach:
- Understand the CRUD pattern using ${this.promptText}.
- Use Microsoft's official documentation or templates.
- Integrate APIs using REST, .NET Core, or Azure services.

Explore Microsoft Docs: https://learn.microsoft.com/en-us/
    `;

    // Show solution popup
    Swal.fire({
      title: 'Generated Solution',
      html: `
        <p><strong>Your Query:</strong> ${this.promptText}</p>
        <p>Suggested Approach:</p>
        <ul>
          <li>Understand the CRUD pattern using ${this.promptText}.</li>
          <li>Use Microsoft's official documentation or templates.</li>
          <li>Integrate APIs using REST, .NET Core, or Azure services.</li>
        </ul>
        <p><a href="https://learn.microsoft.com/en-us/" target="_blank">Explore Microsoft Docs</a></p>
      `,
      icon: 'info'
    });

    // Generate PDF
    this.downloadPdf(this.lastGeneratedSolution, `Prompt_Solution_${new Date().getTime()}.pdf`);
  }

  // ✅ Shared method for downloading PDF with optional title override
  downloadPromptLibrary(promptTitle: string = 'Prompt Library') {
    const content = this.lastGeneratedSolution || 'No solution generated yet.';
    this.downloadPdf(content, `${promptTitle}.pdf`);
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
