import { ErrorHandler, Injectable, Injector } from '@angular/core';
import { LoggingService } from '../services/logging.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private injector: Injector) {}

  handleError(error: any): void {
    
    const loggingService = this.injector.get(LoggingService);
    
    const message = error.message ? error.message : error.toString();
    const stack = error.stack ? error.stack : 'No stack trace available';

    
    loggingService.logError(message, stack);

    console.error('GlobalErrorHandler:', error);
  }
}
