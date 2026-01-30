import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageBranchAdminComponent } from './manage-branch-admin.component';

describe('ManageBranchAdminComponent', () => {
  let component: ManageBranchAdminComponent;
  let fixture: ComponentFixture<ManageBranchAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageBranchAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageBranchAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
