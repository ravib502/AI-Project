import { Injectable } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service'; // Ensure the correct path to AuthService

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // Skip adding the token for Azure Blob Storage URLs
  if (token && !req.url.includes('blob.core.windows.net')) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`, // Add the JWT token to the request header
      },
    });
    return next(clonedRequest);
  }

  return next(req); // Proceed without token if it doesn't exist
};
