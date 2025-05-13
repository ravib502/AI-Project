import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
  imports: [ReactiveFormsModule,CommonModule ,RouterLink ],
  providers: [ AuthService]
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  message: string | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      const { email } = this.forgotPasswordForm.value;
      this.authService.forgotPassword(email).subscribe({
        next: (response) => {
          console.log('Password reset instructions sent:', response.message);
          this.message = response.message;
        },
        error: (error) => {
          console.error('Forgot password failed:', error.error?.message || 'Unexpected error');
          this.message = error.error?.message || 'Failed to send password reset instructions.';
        }
      });
    }
  }
  get f() {
    return this.forgotPasswordForm.controls;
  }

}
