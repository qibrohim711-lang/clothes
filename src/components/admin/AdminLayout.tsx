import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Warehouse,
  Building2,
  Users,
  Percent,
  BarChart3,
  Settings,
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { branchesAPI, inventoryAPI } from '../../services/api';
import { Branch, UserRole } from '../../types';

interface SidebarItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  end?: boolean;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: 'Dashboard',
    to: '/admin',
    icon: LayoutDashboard,
    roles: ['super_admin', 'branch_admin'],
    end: true,
  },
  {
    label: 'Products',
    to: '/admin/products',
    icon: Package,
    roles: ['super_admin', 'branch_admin'],
  },
  {
    label: 'Categories',
    to: '/admin/categories',
    icon: Tags,
    roles: ['super_admin'],
  },
  {
    label: 'Orders',
    to: '/admin/orders',
    icon: ShoppingCart,
    roles: ['super_admin', 'branch_admin'],
  },
  {
    label: 'Inventory',
    to: '/admin/inventory',
    icon: Warehouse,
    roles: ['super_admin', 'branch_admin', 'warehouse_manager'],
  },
  {
    label: 'Branches',
    to: '/admin/branches',
    icon: Building2,
    roles: ['super_admin'],
  },
  {
    label: 'Customers',
    to: '/admin/customers',
    icon: Users,
    roles: ['super_admin', 'branch_admin'],
  },
  {
    label: 'Discounts',
    to: '/admin/discounts',
    icon: Percent,
    roles: ['super_admin', 'branch_admin'],
  },
  {
    label: 'Reports & Analytics',
    to: '/admin/reports',
    icon: BarChart3,
    roles: ['super_admin', 'branch_admin'],
  },
  {
    label: 'Settings',
    to: '/admin/settings',
    icon: Settings,
    roles: ['super_admin'],
  },
];

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  branch_admin: 'Branch Admin',
  warehouse_manager: 'Warehouse Manager',
  customer: 'Customer',
};

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState<number>(0);
  const [assignedBranchName, setAssignedBranchName] = useState<string>('Global Access (All Branches)');

  const visibleItems = SIDEBAR_ITEMS.filter((item) => user && item.roles.includes(user.role));

  // Fetch Low Stock Count & Assigned Branch Label
  useEffect(() => {
    let isMounted = true;

    const loadHeaderMeta = async () => {
      try {
        const [invRes, branchesList] = await Promise.all([
          inventoryAPI.getAll({ lowStock: true }),
          branchesAPI.getAll(true),
        ]);

        if (!isMounted) return;

        setLowStockCount(invRes.count || invRes.inventory?.length || 0);

        if (user?.branchId && Array.isArray(branchesList)) {
          const found = branchesList.find((b: Branch) => b._id === user.branchId);
          setAssignedBranchName(found ? found.name : 'Assigned Branch');
        } else if (user?.role === 'super_admin') {
          setAssignedBranchName('All Branches (Global)');
        } else if (user?.role === 'warehouse_manager' && !user?.branchId) {
          setAssignedBranchName('All Warehouses');
        }
      } catch (err) {
        console.warn('[AdminLayout] Failed to load admin header metadata:', err);
      }
    };

    if (user && user.role !== 'customer') {
      loadHeaderMeta();
    }

    return () => {
      isMounted = false;
    };
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have exited the STYLESTORE Admin Console.',
    });
    navigate('/login');
  };

  if (!user || user.role === 'customer') {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex text-[#333333]">
      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#111111]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#111111] text-white flex flex-col transition-all duration-300 border-r border-neutral-800 ${
          isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
        } ${isMobileSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-neutral-800 flex items-center justify-between shrink-0">
          {!isSidebarCollapsed ? (
            <Link to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'} className="flex flex-col">
              <span className="font-serif text-lg tracking-[0.22em] font-bold text-white">
                STYLESTORE
              </span>
              <span className="text-[9px] tracking-[0.25em] uppercase text-[#C5A46D] font-semibold">
                Enterprise Admin
              </span>
            </Link>
          ) : (
            <Link
              to={user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin'}
              className="mx-auto font-serif text-lg font-bold text-[#C5A46D]"
            >
              S
            </Link>
          )}

          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 text-neutral-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            className="hidden lg:flex p-1.5 text-neutral-400 hover:text-[#C5A46D] transition-colors"
            title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMobileSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-xs font-medium tracking-wide transition-all rounded-xs ${
                    isActive
                      ? 'bg-[#C5A46D] text-[#111111] font-semibold shadow-xs'
                      : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                  } ${isSidebarCollapsed ? 'justify-center px-2' : ''}`
                }
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Meta & Storefront Shortcut */}
        <div className="p-3 border-t border-neutral-800 space-y-2 shrink-0">
          {!isSidebarCollapsed && (
            <div className="px-3 py-2 bg-neutral-900/90 border border-neutral-800">
              <p className="text-xs font-semibold text-white truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-[10px] text-neutral-400 truncate">{user.email}</p>
            </div>
          )}

          <Link
            to="/"
            className={`flex items-center gap-2.5 px-3 py-2 text-xs text-neutral-300 hover:text-[#C5A46D] hover:bg-neutral-900 transition-colors ${
              isSidebarCollapsed ? 'justify-center' : ''
            }`}
            title="View Storefront"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>View Storefront</span>}
          </Link>

          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors ${
              isSidebarCollapsed ? 'justify-center' : ''
            }`}
            title="Logout"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E5E5] px-4 sm:px-6 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-[#111111] hover:bg-[#F8F8F8] border border-[#E5E5E5]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Role Badge & Assigned Branch Indicator */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111111] text-[#C5A46D] text-[10px] font-bold uppercase tracking-widest">
                <Shield className="w-3 h-3" />
                <span>{ROLE_LABELS[user.role]}</span>
              </span>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F8F8F8] border border-[#E5E5E5] text-[11px] font-medium text-[#333333]">
                <MapPin className="w-3 h-3 text-[#C5A46D]" />
                <span className="truncate max-w-[220px]">{assignedBranchName}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Low Stock Alert Bell */}
            <Link
              to="/admin/inventory?lowStock=true"
              className="relative p-2 text-[#111111] hover:bg-[#F8F8F8] border border-transparent hover:border-[#E5E5E5] transition-colors"
              title="Low Stock Alerts"
            >
              <Bell className="w-4 h-4" />
              {lowStockCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {lowStockCount}
                </span>
              )}
            </Link>

            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E5E5] hover:border-[#111111] text-xs font-medium text-[#111111] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span>View Storefront</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] hover:bg-black text-white text-xs font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Active Admin Page */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
