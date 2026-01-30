import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReturnTicketComponent } from './return-ticket.component';

describe('ReturnTicketComponent', () => {
  let component: ReturnTicketComponent;
  let fixture: ComponentFixture<ReturnTicketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReturnTicketComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReturnTicketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
