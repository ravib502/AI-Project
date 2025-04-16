import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';

// Custom validator to ensure password and confirm password match
export function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  };
}

@Component({
  standalone: true,
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  imports: [ReactiveFormsModule, CommonModule],
  providers: [AuthService],
})
export class RegisterComponent {
  registerForm: FormGroup;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(private router: Router,private fb: FormBuilder, private authService: AuthService) {
    this.registerForm = this.fb.group(
      {
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required],
        confirmPassword: ['', Validators.required],
        role: ['', Validators.required],
      },
      { validators: passwordMatchValidator() } // Attach the custom validator
    );
  }

  // Helper to check if passwords do not match
  get passwordMismatch(): boolean {
    return (
      this.registerForm.hasError('passwordMismatch') &&
      !!this.registerForm.get('confirmPassword')?.touched
    );
  }
  onSubmit(): void {
    if (this.registerForm.valid) {
      const { username, email, password, role } = this.registerForm.value;
      console.log('Payload:', { username, email, password, role }); // Ensure 'role' is the role_name
      this.authService.register(username, email, password, role).subscribe({
        next: (response) => {
          console.log('Registration successful:', response.message);
          this.successMessage = response.message;
          this.errorMessage = null;
        },
        error: (error) => {
          console.error('Registration failed:', error); // Log the full error response
          this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        },
      });
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  
}
