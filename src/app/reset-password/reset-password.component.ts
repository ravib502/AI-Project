import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-change-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css'],
  imports: [ReactiveFormsModule, CommonModule],
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm!: FormGroup;


  successMessage: string | null = null;
  errorMessage: string | null = null;
  token: string = '';

  submitted = false;
    showPassword: { [key: string]: boolean } = {
    newPassword: false,
    confirmPassword: false,
  };
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {

    this.resetPasswordForm = this.fb.group(
      {
        newPassword: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/[A-Z]/),
        Validators.pattern(/[0-9]/),
        Validators.pattern(/[!@#$%^&*(),.?":{}|<>]/)]],
        confirmPassword: ['', Validators.required],
      }, { validators: this.passwordMatchValidator });
  }
  ngOnInit(): void {
     this.route.queryParams.subscribe(params => {
      this.token = params['token'];
    });
  }

  
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }
    
  // Shortcut to access form controls in template
  get f() {
    return this.resetPasswordForm.controls;
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid) {
      return;
    }
    const { newPassword } = this.resetPasswordForm.value;
    this.authService.resetPassword(this.token, newPassword).subscribe(
      (response) => {
        alert('Password has been reset successfully!');
        this.router.navigate(['/login']);  // Redirect to login page
      },
      (error) => {
        alert('Error: Unable to reset password');
      }
    );
  }

  
  togglePasswordVisibility(field: string): void {
    this.showPassword[field] = !this.showPassword[field];
  }
  
  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }
}
