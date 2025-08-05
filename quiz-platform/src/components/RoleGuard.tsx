'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';
import { Permission, useRBAC } from '@/lib/rbac';
import { UserRole } from '@/types';

interface RoleGuardProps {
  children: React.ReactNode;
  permissions?: Permission[];
  roles?: UserRole[];
  requireAll?: boolean; // If true, user must have ALL permissions, if false, user needs ANY permission
  fallback?: React.ReactNode;
  team?: string; // For team-based access control
}

/**
 * Component that conditionally renders children based on user permissions
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
  fallback = null,
  team
}) => {
  const { session } = useUser();
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRBAC();

  // If no session, don't render
  if (!session) {
    return <>{fallback}</>;
  }

  // Check role-based access
  if (roles.length > 0 && !roles.includes(session.role)) {
    return <>{fallback}</>;
  }

  // Check permission-based access
  if (permissions.length > 0) {
    const hasAccess = requireAll 
      ? hasAllPermissions(session.role, permissions)
      : hasAnyPermission(session.role, permissions);

    if (!hasAccess) {
      return <>{fallback}</>;
    }
  }

  // Check team-based access if specified
  if (team && session.team !== team && session.role !== 'super_admin') {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

interface PermissionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  permissions?: Permission[];
  roles?: UserRole[];
  requireAll?: boolean;
  team?: string;
  children: React.ReactNode;
}

/**
 * Button that is only enabled if user has required permissions
 */
export const PermissionButton: React.FC<PermissionButtonProps> = ({
  permissions = [],
  roles = [],
  requireAll = false,
  team,
  children,
  disabled,
  ...props
}) => {
  const { session } = useUser();
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRBAC();

  let isDisabled = disabled;

  if (session) {
    // Check role-based access
    if (roles.length > 0 && !roles.includes(session.role)) {
      isDisabled = true;
    }

    // Check permission-based access
    if (permissions.length > 0) {
      const hasAccess = requireAll 
        ? hasAllPermissions(session.role, permissions)
        : hasAnyPermission(session.role, permissions);

      if (!hasAccess) {
        isDisabled = true;
      }
    }

    // Check team-based access if specified
    if (team && session.team !== team && session.role !== 'super_admin') {
      isDisabled = true;
    }
  } else {
    isDisabled = true;
  }

  return (
    <button
      {...props}
      disabled={isDisabled}
      className={`${props.className} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};

interface ConditionalLinkProps {
  children: React.ReactNode;
  href: string;
  permissions?: Permission[];
  roles?: UserRole[];
  requireAll?: boolean;
  team?: string;
  fallback?: React.ReactNode;
  className?: string;
}

/**
 * Link that only renders if user has required permissions
 */
export const ConditionalLink: React.FC<ConditionalLinkProps> = ({
  children,
  href,
  permissions = [],
  roles = [],
  requireAll = false,
  team,
  fallback = null,
  className = ''
}) => {
  const { session } = useUser();
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRBAC();

  if (!session) {
    return <>{fallback}</>;
  }

  // Check role-based access
  if (roles.length > 0 && !roles.includes(session.role)) {
    return <>{fallback}</>;
  }

  // Check permission-based access
  if (permissions.length > 0) {
    const hasAccess = requireAll 
      ? hasAllPermissions(session.role, permissions)
      : hasAnyPermission(session.role, permissions);

    if (!hasAccess) {
      return <>{fallback}</>;
    }
  }

  // Check team-based access if specified
  if (team && session.team !== team && session.role !== 'super_admin') {
    return <>{fallback}</>;
  }

  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
};

/**
 * Hook to check permissions in components
 */
export const usePermissions = () => {
  const { session } = useUser();
  const rbac = useRBAC();

  const checkPermission = (permission: Permission, team?: string): boolean => {
    if (!session) return false;
    
    if (team) {
      return rbac.canAccessQuiz(session.role, session.team, team, permission);
    }
    
    return rbac.hasPermission(session.role, permission);
  };

  const checkAnyPermission = (permissions: Permission[], team?: string): boolean => {
    if (!session) return false;
    
    if (team) {
      return permissions.some(permission => 
        rbac.canAccessQuiz(session.role, session.team, team, permission)
      );
    }
    
    return rbac.hasAnyPermission(session.role, permissions);
  };

  const checkAllPermissions = (permissions: Permission[], team?: string): boolean => {
    if (!session) return false;
    
    if (team) {
      return permissions.every(permission => 
        rbac.canAccessQuiz(session.role, session.team, team, permission)
      );
    }
    
    return rbac.hasAllPermissions(session.role, permissions);
  };

  const canManageUser = (targetRole: UserRole, targetTeam?: string): boolean => {
    if (!session) return false;
    
    return rbac.canManageUser(session.role, session.team, targetRole, targetTeam);
  };

  return {
    session,
    checkPermission,
    checkAnyPermission,
    checkAllPermissions,
    canManageUser,
    isLoggedIn: !!session,
    userRole: session?.role,
    userTeam: session?.team,
    hasPermission: rbac.hasPermission,
    hasAnyPermission: rbac.hasAnyPermission,
    hasAllPermissions: rbac.hasAllPermissions,
    getRoleName: rbac.getRoleName,
    getRoleDescription: rbac.getRoleDescription,
    getAllRoles: rbac.getAllRoles,
    getNavigationItems: rbac.getNavigationItems
  };
};

/**
 * Higher-order component for page-level route protection
 */
export const withRoleProtection = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  requiredPermissions: Permission[] = [],
  requiredRoles: UserRole[] = [],
  requireAll: boolean = false
) => {
  const ProtectedComponent: React.FC<P> = (props) => {
    const { session } = useUser();
    const { hasPermission, hasAnyPermission, hasAllPermissions } = useRBAC();

    // Show loading while checking authentication
    if (!session) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Checking authentication...</p>
          </div>
        </div>
      );
    }

    // Check role-based access
    if (requiredRoles.length > 0 && !requiredRoles.includes(session.role)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }

    // Check permission-based access
    if (requiredPermissions.length > 0) {
      const hasAccess = requireAll 
        ? hasAllPermissions(session.role, requiredPermissions)
        : hasAnyPermission(session.role, requiredPermissions);

      if (!hasAccess) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Insufficient Permissions</h2>
              <p className="text-gray-600 mb-4">You don't have the required permissions to access this page.</p>
              <button
                onClick={() => window.history.back()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Go Back
              </button>
            </div>
          </div>
        );
      }
    }

    return <WrappedComponent {...props} />;
  };

  ProtectedComponent.displayName = `withRoleProtection(${WrappedComponent.displayName || WrappedComponent.name})`;

  return ProtectedComponent;
};
