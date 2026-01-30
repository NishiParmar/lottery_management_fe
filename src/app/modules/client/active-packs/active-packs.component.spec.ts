import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivePacksComponent } from './active-packs.component';

describe('ActivePacksComponent', () => {
  let component: ActivePacksComponent;
  let fixture: ComponentFixture<ActivePacksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivePacksComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActivePacksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
