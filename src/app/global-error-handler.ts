import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: Error): void {
    // Log errors but don't crash the app
    console.error('Application error:', error);
    
    // You can add more sophisticated error handling here
    // For example, sending errors to a logging service
  }
}
