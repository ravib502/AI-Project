import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProvisioningCategoryComponent } from './provisioning-category.component';

describe('ProvisioningCategoryComponent', () => {
  let component: ProvisioningCategoryComponent;
  let fixture: ComponentFixture<ProvisioningCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProvisioningCategoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProvisioningCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
