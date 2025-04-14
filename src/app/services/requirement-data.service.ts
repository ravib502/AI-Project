import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RequirementDataService {
  private data: any;

  setRequirementData(data: any) {
    this.data = data;
  }

  getRequirementData() {
    return this.data;
  }

  
}
