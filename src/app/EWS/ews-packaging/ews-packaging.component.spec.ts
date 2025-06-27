import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EwsPackagingComponent } from './ews-packaging.component';

describe('EwsPackagingComponent', () => {
  let component: EwsPackagingComponent;
  let fixture: ComponentFixture<EwsPackagingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EwsPackagingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EwsPackagingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
