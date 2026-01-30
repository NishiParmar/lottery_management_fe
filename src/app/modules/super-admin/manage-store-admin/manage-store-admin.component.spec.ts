import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageStoreAdminComponent } from './manage-store-admin.component';

describe('ManageStoreAdminComponent', () => {
  let component: ManageStoreAdminComponent;
  let fixture: ComponentFixture<ManageStoreAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageStoreAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageStoreAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
