import React from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface AdminRoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const AdminRoleGuard: React.FC<AdminRoleGuardProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8]">
        <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D]" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Customers are strictly blocked from all /admin/* routes
  if (user.role === 'customer') {
    return <Navigate to="/" replace />;
  }

  // Staff role not permitted on this specific section
  if (!allowedRoles.includes(user.role)) {
    const fallbackRoute = user.role === 'warehouse_manager' ? '/admin/inventory' : '/admin';
    return <Navigate to={fallbackRoute} replace />;
  }

  return <>{children}</>;
};
