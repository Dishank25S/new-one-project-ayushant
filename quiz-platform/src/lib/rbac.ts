import { UserRole } from '@/types';

// Define all possible permissions
export enum Permission {
  // Quiz permissions
  CREATE_QUIZ = 'create_quiz',
  EDIT_QUIZ = 'edit_quiz',
  DELETE_QUIZ = 'delete_quiz',
  VIEW_QUIZ = 'view_quiz',
  VIEW_ALL_QUIZZES = 'view_all_quizzes',
  
  // Quiz session permissions
  START_QUIZ_SESSION = 'start_quiz_session',
  MONITOR_QUIZ_SESSION = 'monitor_quiz_session',
  PAUSE_QUIZ_SESSION = 'pause_quiz_session',
  END_QUIZ_SESSION = 'end_quiz_session',
  
  // Participant permissions
  TAKE_QUIZ = 'take_quiz',
  VIEW_OWN_RESULTS = 'view_own_results',
  
  // Results and analytics permissions
  VIEW_TEAM_RESULTS = 'view_team_results',
  VIEW_ALL_RESULTS = 'view_all_results',
  EXPORT_RESULTS = 'export_results',
  VIEW_ANALYTICS = 'view_analytics',
  
  // License management permissions
  CREATE_LICENSE = 'create_license',
  MANAGE_LICENSES = 'manage_licenses',
  VIEW_LICENSES = 'view_licenses',
  ASSIGN_LICENSES = 'assign_licenses',
  
  // User management permissions
  CREATE_USER = 'create_user',
  EDIT_USER = 'edit_user',
  DELETE_USER = 'delete_user',
  VIEW_USERS = 'view_users',
  MANAGE_USER_ROLES = 'manage_user_roles',
  
  // System permissions
  VIEW_SYSTEM_SETTINGS = 'view_system_settings',
  MANAGE_SYSTEM_SETTINGS = 'manage_system_settings',
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  
  // Team management permissions
  MANAGE_TEAM = 'manage_team',
  VIEW_TEAM_MEMBERS = 'view_team_members',
  ASSIGN_TEAM_MEMBERS = 'assign_team_members'
}

// Define permissions for each role
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  master_admin: [
    // Master admin has all permissions plus platform-wide control
    Permission.CREATE_QUIZ,
    Permission.EDIT_QUIZ,
    Permission.DELETE_QUIZ,
    Permission.VIEW_QUIZ,
    Permission.VIEW_ALL_QUIZZES,
    Permission.START_QUIZ_SESSION,
    Permission.MONITOR_QUIZ_SESSION,
    Permission.PAUSE_QUIZ_SESSION,
    Permission.END_QUIZ_SESSION,
    Permission.TAKE_QUIZ,
    Permission.VIEW_OWN_RESULTS,
    Permission.VIEW_TEAM_RESULTS,
    Permission.VIEW_ALL_RESULTS,
    Permission.EXPORT_RESULTS,
    Permission.VIEW_ANALYTICS,
    Permission.CREATE_LICENSE,
    Permission.MANAGE_LICENSES,
    Permission.VIEW_LICENSES,
    Permission.ASSIGN_LICENSES,
    Permission.CREATE_USER,
    Permission.EDIT_USER,
    Permission.DELETE_USER,
    Permission.VIEW_USERS,
    Permission.MANAGE_USER_ROLES,
    Permission.VIEW_SYSTEM_SETTINGS,
    Permission.MANAGE_SYSTEM_SETTINGS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.MANAGE_TEAM,
    Permission.VIEW_TEAM_MEMBERS,
    Permission.ASSIGN_TEAM_MEMBERS
  ],
  
  super_admin: [
    // Full access to everything within their scope
    Permission.CREATE_QUIZ,
    Permission.EDIT_QUIZ,
    Permission.DELETE_QUIZ,
    Permission.VIEW_QUIZ,
    Permission.VIEW_ALL_QUIZZES,
    Permission.START_QUIZ_SESSION,
    Permission.MONITOR_QUIZ_SESSION,
    Permission.PAUSE_QUIZ_SESSION,
    Permission.END_QUIZ_SESSION,
    Permission.TAKE_QUIZ,
    Permission.VIEW_OWN_RESULTS,
    Permission.VIEW_TEAM_RESULTS,
    Permission.VIEW_ALL_RESULTS,
    Permission.EXPORT_RESULTS,
    Permission.VIEW_ANALYTICS,
    Permission.CREATE_LICENSE,
    Permission.MANAGE_LICENSES,
    Permission.VIEW_LICENSES,
    Permission.ASSIGN_LICENSES,
    Permission.CREATE_USER,
    Permission.EDIT_USER,
    Permission.DELETE_USER,
    Permission.VIEW_USERS,
    Permission.MANAGE_USER_ROLES,
    Permission.VIEW_SYSTEM_SETTINGS,
    Permission.MANAGE_SYSTEM_SETTINGS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.MANAGE_TEAM,
    Permission.VIEW_TEAM_MEMBERS,
    Permission.ASSIGN_TEAM_MEMBERS
  ],
  
  admin: [
    // Team lead permissions - manage their team's quizzes
    Permission.CREATE_QUIZ,
    Permission.EDIT_QUIZ,
    Permission.DELETE_QUIZ,
    Permission.VIEW_QUIZ,
    Permission.START_QUIZ_SESSION,
    Permission.MONITOR_QUIZ_SESSION,
    Permission.PAUSE_QUIZ_SESSION,
    Permission.END_QUIZ_SESSION,
    Permission.TAKE_QUIZ,
    Permission.VIEW_OWN_RESULTS,
    Permission.VIEW_TEAM_RESULTS,
    Permission.EXPORT_RESULTS,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_LICENSES,
    Permission.MANAGE_TEAM,
    Permission.VIEW_TEAM_MEMBERS,
    Permission.ASSIGN_TEAM_MEMBERS,
    Permission.CREATE_USER, // Can create users for their team
    Permission.EDIT_USER,   // Can edit users in their team
    Permission.VIEW_USERS   // Can view users in their team
  ],
  
  quiz_conductor: [
    // Quiz session management
    Permission.VIEW_QUIZ,
    Permission.START_QUIZ_SESSION,
    Permission.MONITOR_QUIZ_SESSION,
    Permission.PAUSE_QUIZ_SESSION,
    Permission.END_QUIZ_SESSION,
    Permission.TAKE_QUIZ,
    Permission.VIEW_OWN_RESULTS,
    Permission.VIEW_TEAM_RESULTS,
    Permission.VIEW_TEAM_MEMBERS
  ],
  
  participant: [
    // Basic participant permissions
    Permission.VIEW_QUIZ,
    Permission.TAKE_QUIZ,
    Permission.VIEW_OWN_RESULTS
  ],
  
  viewer: [
    // Read-only access to results
    Permission.VIEW_QUIZ,
    Permission.VIEW_OWN_RESULTS,
    Permission.VIEW_TEAM_RESULTS
  ]
};

export class RBACService {
  private static instance: RBACService;

  private constructor() {}

  static getInstance(): RBACService {
    if (!RBACService.instance) {
      RBACService.instance = new RBACService();
    }
    return RBACService.instance;
  }

  /**
   * Check if a user role has a specific permission
   */
  hasPermission(userRole: UserRole, permission: Permission): boolean {
    const rolePermissions = ROLE_PERMISSIONS[userRole];
    return rolePermissions.includes(permission);
  }

  /**
   * Check if a user role has any of the specified permissions
   */
  hasAnyPermission(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(userRole, permission));
  }

  /**
   * Check if a user role has all of the specified permissions
   */
  hasAllPermissions(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(userRole, permission));
  }

  /**
   * Get all permissions for a role
   */
  getRolePermissions(userRole: UserRole): Permission[] {
    return [...ROLE_PERMISSIONS[userRole]];
  }

  /**
   * Check if user can access quiz based on role and team
   */
  canAccessQuiz(
    userRole: UserRole, 
    userTeam: string | undefined, 
    quizTeam: string | undefined,
    permission: Permission
  ): boolean {
    // Check basic permission first
    if (!this.hasPermission(userRole, permission)) {
      return false;
    }

    // Super admin can access everything
    if (userRole === 'super_admin') {
      return true;
    }

    // For team-based roles, check team access
    if (userRole === 'admin' || userRole === 'quiz_conductor' || userRole === 'viewer') {
      // If quiz has no team specified, allow access
      if (!quizTeam) {
        return true;
      }
      
      // Check if user's team matches quiz team
      return userTeam === quizTeam;
    }

    // Participants can take any quiz (unless restricted by business logic)
    if (userRole === 'participant') {
      return true;
    }

    return false;
  }

  /**
   * Check if user can manage other users
   */
  canManageUser(
    managerRole: UserRole,
    managerTeam: string | undefined,
    targetUserRole: UserRole,
    targetUserTeam: string | undefined
  ): boolean {
    // Super admin can manage anyone
    if (managerRole === 'super_admin') {
      return true;
    }

    // Admin can manage users in their team (except super admins)
    if (managerRole === 'admin') {
      if (targetUserRole === 'super_admin') {
        return false; // Cannot manage super admins
      }
      
      // Can manage users in same team
      return managerTeam === targetUserTeam;
    }

    return false;
  }

  /**
   * Get user-friendly role name
   */
  getRoleName(role: UserRole): string {
    const roleNames: Record<UserRole, string> = {
      master_admin: 'Master Administrator',
      super_admin: 'Super Administrator',
      admin: 'Team Administrator',
      quiz_conductor: 'Quiz Conductor',
      participant: 'Participant',
      viewer: 'Viewer'
    };
    
    return roleNames[role];
  }

  /**
   * Get role description
   */
  getRoleDescription(role: UserRole): string {
    const descriptions: Record<UserRole, string> = {
      master_admin: 'Platform-wide control including license allocation, system-wide settings, and all administrative functions',
      super_admin: 'Full system access including quiz creation, license management, and user administration',
      admin: 'Team leadership role with quiz creation and team management capabilities',
      quiz_conductor: 'Quiz session management including starting, monitoring, and controlling quiz sessions',
      participant: 'Standard user who can take quizzes and view their own results',
      viewer: 'Read-only access to view quiz results and analytics'
    };
    
    return descriptions[role];
  }

  /**
   * Get all available roles
   */
  getAllRoles(): Array<{ value: UserRole; label: string; description: string }> {
    const roles: UserRole[] = ['master_admin', 'super_admin', 'admin', 'quiz_conductor', 'participant', 'viewer'];
    
    return roles.map(role => ({
      value: role,
      label: this.getRoleName(role),
      description: this.getRoleDescription(role)
    }));
  }

  /**
   * Check if role is hierarchically higher than another role
   */
  isHigherRole(role1: UserRole, role2: UserRole): boolean {
    const hierarchy: Record<UserRole, number> = {
      master_admin: 6,
      super_admin: 5,
      admin: 4,
      quiz_conductor: 3,
      viewer: 2,
      participant: 1
    };
    
    return hierarchy[role1] > hierarchy[role2];
  }

  /**
   * Get navigation items based on user role
   */
  getNavigationItems(userRole: UserRole): Array<{
    label: string;
    href: string;
    icon: string;
    permissions: Permission[];
  }> {
    const allItems = [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: 'dashboard',
        permissions: [] // Available to all authenticated users
      },
      {
        label: 'My Quizzes',
        href: '/quizzes/my',
        icon: 'quiz',
        permissions: [Permission.VIEW_QUIZ]
      },
      {
        label: 'Take Quiz',
        href: '/quizzes/available',
        icon: 'play',
        permissions: [Permission.TAKE_QUIZ]
      },
      {
        label: 'Create Quiz',
        href: '/quizzes/create',
        icon: 'create',
        permissions: [Permission.CREATE_QUIZ]
      },
      {
        label: 'Results',
        href: '/results',
        icon: 'analytics',
        permissions: [Permission.VIEW_TEAM_RESULTS, Permission.VIEW_ALL_RESULTS, Permission.VIEW_OWN_RESULTS]
      }
    ];

    // Add master admin specific navigation
    if (userRole === 'master_admin') {
      allItems.push({
        label: 'Master Admin',
        href: '/master-admin',
        icon: 'settings',
        permissions: [Permission.MANAGE_LICENSES]
      });
    }

    // Add admin-only items for admins and super admins
    if (userRole === 'super_admin' || userRole === 'admin') {
      allItems.push({
        label: 'User Management',
        href: '/admin',
        icon: 'users',
        permissions: [Permission.VIEW_USERS]
      });
      allItems.push({
        label: 'Question Bank',
        href: '/admin/questions',
        icon: 'questions',
        permissions: [Permission.CREATE_QUIZ, Permission.EDIT_QUIZ]
      });
    }

    // Add conductor dashboard for quiz conductors
    if (userRole === 'quiz_conductor' || userRole === 'super_admin' || userRole === 'admin') {
      allItems.push({
        label: 'Conductor Dashboard',
        href: '/conductor',
        icon: 'monitor',
        permissions: [Permission.MONITOR_QUIZ_SESSION]
      });
    }

    // Filter items based on user permissions
    return allItems.filter(item => {
      if (item.permissions.length === 0) {
        return true; // Available to all users
      }
      
      return this.hasAnyPermission(userRole, item.permissions);
    });
  }
}

// Export singleton instance
export const rbacService = RBACService.getInstance();

// Hook for React components
export const useRBAC = () => {
  return {
    hasPermission: (userRole: UserRole, permission: Permission) => 
      rbacService.hasPermission(userRole, permission),
    hasAnyPermission: (userRole: UserRole, permissions: Permission[]) => 
      rbacService.hasAnyPermission(userRole, permissions),
    hasAllPermissions: (userRole: UserRole, permissions: Permission[]) => 
      rbacService.hasAllPermissions(userRole, permissions),
    canAccessQuiz: (userRole: UserRole, userTeam: string | undefined, quizTeam: string | undefined, permission: Permission) => 
      rbacService.canAccessQuiz(userRole, userTeam, quizTeam, permission),
    canManageUser: (managerRole: UserRole, managerTeam: string | undefined, targetUserRole: UserRole, targetUserTeam: string | undefined) => 
      rbacService.canManageUser(managerRole, managerTeam, targetUserRole, targetUserTeam),
    getRoleName: (role: UserRole) => rbacService.getRoleName(role),
    getRoleDescription: (role: UserRole) => rbacService.getRoleDescription(role),
    getAllRoles: () => rbacService.getAllRoles(),
    getNavigationItems: (userRole: UserRole) => rbacService.getNavigationItems(userRole)
  };
};
