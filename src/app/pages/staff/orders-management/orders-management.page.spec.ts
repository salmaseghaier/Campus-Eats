import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrdersManagementPage } from './orders-management.page';

describe('OrdersManagementPage', () => {
  let component: OrdersManagementPage;
  let fixture: ComponentFixture<OrdersManagementPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(OrdersManagementPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
