import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-developement',
  templateUrl: './developement.component.html',
  styleUrls: ['./developement.component.css' // Corrected to "styleUrls"
  ]
})
export class DevelopementComponent {
  constructor(private router: Router) {}

  downloadPromptLibrary(): void {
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
