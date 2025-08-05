import { Session, User } from '@/types';

const JWT_SECRET = 'quiz-platform-super-secret-jwt-key-change-in-production';

// Simple hash function (not cryptographically secure, for demo only)
function simpleHash(text: string): string {
  let hash = 0;
  if (text.length === 0) return hash.toString();
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

// Simple base64 encode/decode
function base64Encode(str: string): string {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
    function toSolidBytes(match, p1) {
      return String.fromCharCode(parseInt(p1, 16));
    }));
}

function base64Decode(str: string): string {
  return decodeURIComponent(atob(str).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
}

export class AuthUtils {
  // Simple password hashing (demo purpose only)
  static async hashPassword(password: string): Promise<string> {
    const salt = Math.random().toString(36).substring(2, 15);
    const hash = simpleHash(password + salt);
    return `${salt}:${hash}`;
  }

  // Compare password with hash
  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    try {
      const [salt, hash] = hashedPassword.split(':');
      const newHash = simpleHash(password + salt);
      return hash === newHash;
    } catch (error) {
      console.error('Password comparison error:', error);
      return false;
    }
  }

  // Simple JWT implementation (demo purpose only)
  static async generateToken(user: User): Promise<string> {
    const payload: Session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      team: user.team,
      licenseKey: user.licenseKey,
    };

    const header = { alg: 'HS256', typ: 'JWT' };
    const tokenPayload = { 
      ...payload, 
      exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
    };

    const encodedHeader = base64Encode(JSON.stringify(header));
    const encodedPayload = base64Encode(JSON.stringify(tokenPayload));
    const signature = simpleHash(`${encodedHeader}.${encodedPayload}.${JWT_SECRET}`);

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  // Verify JWT token
  static async verifyToken(token: string): Promise<Session | null> {
    try {
      const [header, payload, signature] = token.split('.');
      
      // Verify signature
      const expectedSignature = simpleHash(`${header}.${payload}.${JWT_SECRET}`);
      if (signature !== expectedSignature) {
        return null;
      }

      // Decode payload
      const decodedPayload = JSON.parse(base64Decode(payload));
      
      // Check expiration
      if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }

      return {
        userId: decodedPayload.userId,
        email: decodedPayload.email,
        name: decodedPayload.name,
        role: decodedPayload.role,
        team: decodedPayload.team,
        licenseKey: decodedPayload.licenseKey,
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  // Extract token from request headers
  static getTokenFromHeaders(headers: any): string | null {
    const authHeader = headers.authorization || headers.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }

  // Generate license key
  static generateLicenseKey(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const segments = 4;
    const segmentLength = 4;
    
    const licenseSegments: string[] = [];
    
    for (let i = 0; i < segments; i++) {
      let segment = '';
      for (let j = 0; j < segmentLength; j++) {
        segment += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      licenseSegments.push(segment);
    }
    
    return licenseSegments.join('-');
  }

  // Validate email format
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate password strength
  static isValidPassword(password: string): { isValid: boolean; message?: string } {
    if (password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long' };
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }

    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' };
    }

    return { isValid: true };
  }

  // Generate unique IDs
  static generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static generateQuizId(): string {
    return `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static generateQuestionId(): string {
    return `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static generateAttemptId(): string {
    return `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Session validation
  static validateSession(session: Session | null): boolean {
    if (!session) return false;
    if (!session.userId || !session.email || !session.role) return false;
    return true;
  }
}

// License validation utilities
export class LicenseUtils {
  // Check if license is valid
  static isLicenseValid(license: any): boolean {
    if (!license) return false;
    
    // Check if license is active
    if (license.status !== 'active') return false;
    
    // Check if license has expired
    const expiryDate = new Date(license.expires);
    const now = new Date();
    if (expiryDate < now) return false;
    
    // Check if license has reached max users
    if (license.assignedTo && license.assignedTo.length >= license.maxUsers) return false;
    
    return true;
  }

  // Check if user can be assigned to license
  static canAssignUserToLicense(license: any, userId: string): boolean {
    if (!this.isLicenseValid(license)) return false;
    
    // Check if user is already assigned
    if (license.assignedTo && license.assignedTo.includes(userId)) return true;
    
    // Check if there's space for new user
    return !license.assignedTo || license.assignedTo.length < license.maxUsers;
  }

  // Add user to license
  static addUserToLicense(license: any, userId: string): boolean {
    if (!this.canAssignUserToLicense(license, userId)) return false;
    
    if (!license.assignedTo) {
      license.assignedTo = [];
    }
    
    if (!license.assignedTo.includes(userId)) {
      license.assignedTo.push(userId);
    }
    
    return true;
  }

  // Remove user from license
  static removeUserFromLicense(license: any, userId: string): boolean {
    if (!license.assignedTo) return false;
    
    const index = license.assignedTo.indexOf(userId);
    if (index > -1) {
      license.assignedTo.splice(index, 1);
      return true;
    }
    return false;
  }
}

// Role-based access control
export class RoleUtils {
  private static roleHierarchy = {
    'super_admin': 5,
    'admin': 4,
    'quiz_conductor': 3,
    'participant': 2,
    'viewer': 1,
  };

  // Check if user has permission to perform action
  static hasPermission(userRole: string, requiredRole: string | string[]): boolean {
    const userLevel = this.roleHierarchy[userRole as keyof typeof this.roleHierarchy] || 0;

    if (Array.isArray(requiredRole)) {
      return requiredRole.some(role => {
        const requiredLevel = this.roleHierarchy[role as keyof typeof this.roleHierarchy] || 0;
        return userLevel >= requiredLevel;
      });
    } else {
      const requiredLevel = this.roleHierarchy[requiredRole as keyof typeof this.roleHierarchy] || 0;
      return userLevel >= requiredLevel;
    }
  }

  // Get user role level
  static getRoleLevel(role: string): number {
    return this.roleHierarchy[role as keyof typeof this.roleHierarchy] || 0;
  }

  // Check if user can manage another user
  static canManageUser(managerRole: string, targetRole: string): boolean {
    const managerLevel = this.getRoleLevel(managerRole);
    const targetLevel = this.getRoleLevel(targetRole);
    
    // Super admin can manage everyone, others can only manage lower roles
    return managerRole === 'super_admin' || managerLevel > targetLevel;
  }

  // Get allowed actions for role
  static getAllowedActions(role: string): string[] {
    const actions = {
      'super_admin': [
        'create_quiz', 'edit_quiz', 'delete_quiz', 'view_quiz',
        'create_user', 'edit_user', 'delete_user', 'view_user',
        'create_license', 'edit_license', 'delete_license', 'view_license',
        'take_quiz', 'view_reports', 'manage_teams', 'view_logs',
        'manage_system'
      ],
      'admin': [
        'create_quiz', 'edit_quiz', 'delete_quiz', 'view_quiz',
        'create_user', 'edit_user', 'view_user',
        'take_quiz', 'view_reports', 'manage_team_users',
        'view_team_logs'
      ],
      'quiz_conductor': [
        'view_quiz', 'conduct_quiz', 'view_quiz_reports', 'take_quiz',
        'manage_quiz_sessions'
      ],
      'participant': [
        'take_quiz', 'view_own_results', 'view_quiz_list'
      ],
      'viewer': [
        'view_quiz', 'view_results', 'view_reports'
      ]
    };

    return actions[role as keyof typeof actions] || [];
  }

  // Check if user has specific action permission
  static hasAction(role: string, action: string): boolean {
    const allowedActions = this.getAllowedActions(role);
    return allowedActions.includes(action);
  }

  // Get role display name
  static getRoleDisplayName(role: string): string {
    const roleNames = {
      'super_admin': 'Super Administrator',
      'admin': 'Administrator',
      'quiz_conductor': 'Quiz Conductor',
      'participant': 'Participant',
      'viewer': 'Viewer',
    };
    return roleNames[role as keyof typeof roleNames] || role;
  }

  // Get role description
  static getRoleDescription(role: string): string {
    const descriptions = {
      'super_admin': 'Full system access and management capabilities',
      'admin': 'Team management and quiz creation privileges',
      'quiz_conductor': 'Quiz session management and monitoring',
      'participant': 'Take quizzes and view personal results',
      'viewer': 'Read-only access to quizzes and reports',
    };
    return descriptions[role as keyof typeof descriptions] || 'Unknown role';
  }

  // Get available roles for assignment (based on current user role)
  static getAssignableRoles(currentUserRole: string): string[] {
    const currentLevel = this.getRoleLevel(currentUserRole);
    const allRoles = Object.keys(this.roleHierarchy);
    
    if (currentUserRole === 'super_admin') {
      return allRoles; // Super admin can assign any role
    }
    
    return allRoles.filter(role => 
      this.getRoleLevel(role) < currentLevel
    );
  }
}
