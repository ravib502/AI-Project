import { Component, OnInit,Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service'; // Import AuthService

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  username: string = 'admin'; // Default username (optional)
 showHeader: boolean = false; // State for header visibility
 isDropdownOpen: boolean = false;
 
 toggleDropdown(): void {
  this.isDropdownOpen = !this.isDropdownOpen;
}

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    // Subscribe to login status to show/hide header
    setTimeout(() => {
      this.authService.isLoggedIn$.subscribe((isLoggedIn) => {
        console.log('Header visibility after initialization:', isLoggedIn); 
        this.showHeader = isLoggedIn;
      });
    }, 0)
  
    // (Optional) Subscribe to router events if needed
    this.router.events.subscribe(() => {
      // Add logic if any action is required on route changes
    });
   
  }
  
  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
}
