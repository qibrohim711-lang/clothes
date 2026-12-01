import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { OrdersPage } from './pages/OrdersPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Week 4 Admin Dashboard Components & Pages
import { AdminRoleGuard } from './components/admin/AdminRoleGuard';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminBranchesPage } from './pages/admin/AdminBranchesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminDiscountsPage } from './pages/admin/AdminDiscountsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <FavoritesProvider>
                <CartProvider>
                  <Routes>
                    {/* Public Customer Storefront Routes */}
                    <Route path="/" element={<MainLayout />}>
                      <Route index element={<HomePage />} />
                      <Route path="catalog" element={<CatalogPage />} />
                      <Route path="product/:slug" element={<ProductDetailsPage />} />
                      <Route path="cart" element={<CartPage />} />
                      <Route path="checkout" element={<CheckoutPage />} />
                      <Route path="favorites" element={<FavoritesPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="about" element={<AboutPage />} />
                      <Route path="contact" element={<ContactPage />} />
                      <Route path="login" element={<LoginPage />} />
                      <Route path="register" element={<RegisterPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    {/* Role-Based Enterprise Admin Dashboard Routes (/admin/*) */}
                    <Route
                      path="/admin"
                      element={
                        <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin', 'warehouse_manager']}>
                          <AdminLayout />
                        </AdminRoleGuard>
                      }
                    >
                      <Route
                        index
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminDashboardPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="products"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminProductsPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="categories"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin']}>
                            <AdminCategoriesPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="orders"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminOrdersPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="inventory"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin', 'warehouse_manager']}>
                            <AdminInventoryPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="branches"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin']}>
                            <AdminBranchesPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="customers"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminCustomersPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="discounts"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminDiscountsPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="reports"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin', 'branch_admin']}>
                            <AdminReportsPage />
                          </AdminRoleGuard>
                        }
                      />
                      <Route
                        path="settings"
                        element={
                          <AdminRoleGuard allowedRoles={['super_admin']}>
                            <AdminSettingsPage />
                          </AdminRoleGuard>
                        }
                      />
                    </Route>
                  </Routes>
                </CartProvider>
              </FavoritesProvider>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
