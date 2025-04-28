import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RequirementDataService {
  private requirementData: any = {};

  setRequirementData(data: any) {
    this.requirementData = data;
  }

  getRequirementData() {
    return this.requirementData;
  }

  clearRequirementData() {
    this.requirementData = {};
  }
}
