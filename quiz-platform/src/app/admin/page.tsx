'use client';

import React from 'react';
import { RoleBasedNavigation } from '@/components/Navigation';
import { RoleManagement } from '@/components/RoleManagement';
import { RoleGuard, withRoleProtection } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';

function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <RoleBasedNavigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage users and their roles</p>
        </div>

        <RoleManagement />
      </main>
    </div>
  );
}

// Protect the entire page with role requirements
export default withRoleProtection(
  AdminPage,
  [Permission.VIEW_USERS, Permission.MANAGE_USER_ROLES], // Required permissions
  ['super_admin', 'admin'], // Required roles
  false // User needs ANY of the permissions, not ALL
);
