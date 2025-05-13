import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { RegisterRequest } from '../Models/register-request.model';

@Component({
  standalone: true,
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  providers: [AuthService],
})
export class RegisterComponent {
  registerForm!: FormGroup;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  showPassword = false;
  submitted = false;

  constructor(private router: Router, private fb: FormBuilder, private authService: AuthService) {

    this.registerForm = this.fb.group(
      {
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/[A-Z]/),
        Validators.pattern(/[0-9]/),
        Validators.pattern(/[!@#$%^&*(),.?":{}|<>]/)]],
        confirmPassword: ['', Validators.required],
        roleId: ['', Validators.required],
      }, { validators: this.passwordMatchValidator });
  }

  get f() {
    return this.registerForm.controls;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    } else {
      const { username, email, password, roleId, firstName, lastName } = this.registerForm.value;
      const registerRequest: RegisterRequest = { username, email, password, roleId, firstName, lastName };
      console.log('Payload:', registerRequest); // Ensure 'role' is the role_name
      this.authService.register(registerRequest).subscribe({
        next: (response) => {
          console.log('Registration successful:', response.message);
          this.successMessage = response.message;
          this.errorMessage = null;
          this.registerForm.reset(); // Reset the form after successful registration
          this.submitted = false; // Reset the submitted state
        },
        error: (error) => {
          console.error('Registration failed:', error); // Log the full error response
          this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
          this.successMessage = null; // Clear success message on error
        }
      })
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }


}
