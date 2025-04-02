import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequirementGatheringComponent } from './requirement-gathering.component';
import { ReactiveFormsModule } from '@angular/forms';

describe('RequirementGatheringComponent', () => {
  let component: RequirementGatheringComponent;
  let fixture: ComponentFixture<RequirementGatheringComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [RequirementGatheringComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequirementGatheringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
