// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage)
  },
  {
    path: 'student',
    children: [
      {
        path: 'menu',
        loadComponent: () => import('./pages/student/menu/menu.page').then(m => m.MenuPage)
      },
      {
        path: 'cart',
        loadComponent: () => import('./pages/student/cart/cart.page').then(m => m.CartPage)
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/student/orders/orders.page').then(m => m.OrdersPage)
      }
    ]
  },
  {
    path: 'staff',
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/staff/dashboard/dashboard.page').then(m => m.DashboardPage)
      },
      {
        path: 'manage-menu',
        loadComponent: () => import('./pages/staff/manage-menu/manage-menu.page').then(m => m.ManageMenuPage)
      },
      {
        path: 'orders-management',
        loadComponent: () => import('./pages/staff/orders-management/orders-management.page').then(m => m.OrdersManagementPage)
      }
    ]
  }
];