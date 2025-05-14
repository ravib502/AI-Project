import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-left-nav',
  imports: [CommonModule, RouterModule],
  templateUrl: './left-nav.component.html',
  styleUrl: './left-nav.component.css'
})
export class LeftNavComponent {
toggleUserMenu($event: MouseEvent): void {
  $event.stopPropagation();
  this.showUserMenu = !this.showUserMenu;
}

public showUserMenu: boolean = false;
  constructor(private router: Router,private authService: AuthService) {}

  logout(): void {
    this.authService.logout(); // Update login state to false
    this.router.navigate(['/login']); // Navigate to the login page
  }
  resetPassword(): void { 
    this.router.navigate(['/reset-password']); // Navigate to the reset password page
  }

}


