import { Component, OnInit } from '@angular/core';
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
  username: string | null = null; // Username to display
  showHeader: boolean = false; // State for header visibility
  isDropdownOpen: boolean = false;
  showLogout: boolean = false;
  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    // Subscribe to login status to show/hide header
    this.authService.isLoggedIn$.subscribe((isLoggedIn) => {
      this.showHeader = isLoggedIn;
    });

    // Subscribe to username observable to get the username
    this.authService.username$.subscribe((username) => {
      this.username = username;
    });
  }

  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
}