import { createHash, randomBytes } from 'crypto';

// License Plan Types
export interface LicensePlan {
  id: string;
  name: string;
  type: 'individual' | 'team' | 'enterprise' | 'trial' | 'academic' | 'non_profit';
  price: number;
  currency: 'USD' | 'EUR' | 'GBP';
  billingCycle: 'monthly' | 'yearly' | 'lifetime' | 'trial';
  features: LicenseFeatures;
  limits: LicenseLimits;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LicenseFeatures {
  maxUsers: number;
  maxQuizzes: number;
  maxQuestionsPerQuiz: number;
  maxQuizAttempts: number; // per user per month
  advancedAnalytics: boolean;
  customBranding: boolean;
  ssoIntegration: boolean;
  apiAccess: boolean;
  bulkUserImport: boolean;
  advancedReporting: boolean;
  dedicatedSupport: boolean;
  whiteLabeling: boolean;
  dataExport: boolean;
  customDomains: boolean;
  prioritySupport: boolean;
}

export interface LicenseLimits {
  maxConcurrentUsers: number;
  maxStorageGB: number;
  maxFileUploads: number;
  maxIntegrations: number;
  rateLimitPerHour: number;
}

// Enhanced License Interface
export interface License {
  id: string;
  licenseKey: string;
  organizationId: string;
  planId: string;
  plan: LicensePlan;
  
  // Status and lifecycle
  status: 'active' | 'expired' | 'suspended' | 'trial' | 'cancelled' | 'pending_payment';
  activatedAt: string | null;
  startDate: string;
  endDate: string;
  trialEndDate?: string;
  
  // Usage tracking
  currentUsers: number;
  totalUsers: number; // lifetime
  currentQuizAttempts: number; // current billing period
  totalQuizAttempts: number; // lifetime
  storageUsedGB: number;
  
  // Billing information
  billingEmail: string;
  paymentMethod?: string;
  lastPaymentDate?: string;
  nextBillingDate?: string;
  
  // Security and compliance
  ipWhitelist?: string[];
  allowedDomains?: string[];
  encryptionKey: string;
  complianceLevel: 'basic' | 'hipaa' | 'gdpr' | 'sox';
  
  // Metadata
  isActive: boolean;
  notes?: string;
  tags?: string[];
  
  // Audit trail
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy?: string;
  
  // Grace period and notifications
  gracePeriodDays: number;
  notificationsSent: string[]; // Array of notification types sent
  autoRenewal: boolean;
}

export interface LicenseValidationResult {
  isValid: boolean;
  license?: License;
  errors: string[];
  warnings: string[];
  remainingQuota?: {
    users: number;
    quizAttempts: number;
    storage: number;
  };
  complianceStatus?: {
    isCompliant: boolean;
    violations: string[];
  };
}

export interface LicenseUsageReport {
  licenseId: string;
  period: {
    start: string;
    end: string;
  };
  usage: {
    users: {
      active: number;
      peak: number;
      average: number;
    };
    quizAttempts: {
      total: number;
      successful: number;
      failed: number;
    };
    storage: {
      used: number;
      percentage: number;
    };
    features: {
      [key: string]: number; // usage count per feature
    };
  };
  billing: {
    amount: number;
    currency: string;
    prorated: boolean;
  };
}

export interface LicenseAuditLog {
  id: string;
  licenseId: string;
  action: 'created' | 'activated' | 'suspended' | 'renewed' | 'cancelled' | 'feature_used' | 'limit_exceeded' | 'validation_failed' | 'validation_successful' | 'quota_exceeded' | 'compliance_violation';
  details: any;
  performedBy: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

export class ProfessionalLicenseService {
  private static instance: ProfessionalLicenseService;
  private encryptionKey: string;
  private auditLogs: LicenseAuditLog[] = [];

  constructor() {
    this.encryptionKey = process.env.LICENSE_ENCRYPTION_KEY || this.generateEncryptionKey();
  }

  static getInstance(): ProfessionalLicenseService {
    if (!ProfessionalLicenseService.instance) {
      ProfessionalLicenseService.instance = new ProfessionalLicenseService();
    }
    return ProfessionalLicenseService.instance;
  }

  // Generate cryptographically secure license key
  generateLicenseKey(planType: string, organizationId: string): string {
    const timestamp = Date.now();
    const random = randomBytes(8).toString('hex').toUpperCase();
    const planPrefix = this.getPlanPrefix(planType);
    const orgHash = createHash('md5').update(organizationId).digest('hex').substring(0, 4).toUpperCase();
    
    const baseKey = `${planPrefix}${orgHash}${timestamp.toString(36).toUpperCase()}${random}`;
    const checksum = this.generateSecureChecksum(baseKey);
    
    // Format: PLAN-XXXX-TIMESTAMP-RANDOM-CHECKSUM
    return `${planPrefix}-${orgHash}-${timestamp.toString(36).toUpperCase()}-${random.substring(0, 8)}-${checksum}`;
  }

  private getPlanPrefix(planType: string): string {
    const prefixes = {
      'trial': 'TRIAL',
      'individual': 'INDIV',
      'team': 'TEAM',
      'enterprise': 'ENTER',
      'academic': 'ACAD',
      'non_profit': 'NONPROFIT'
    };
    return prefixes[planType as keyof typeof prefixes] || 'CUSTOM';
  }

  private generateSecureChecksum(input: string): string {
    return createHash('sha256')
      .update(input + this.encryptionKey)
      .digest('hex')
      .substring(0, 8)
      .toUpperCase();
  }

  private generateEncryptionKey(): string {
    return randomBytes(32).toString('hex');
  }

  // Validate license key format with enhanced security
  validateLicenseKeyFormat(licenseKey: string): boolean {
    const pattern = /^[A-Z]{3,12}-[A-Z0-9]{4}-[A-Z0-9]{6,}-[A-Z0-9]{8}-[A-Z0-9]{8}$/;
    if (!pattern.test(licenseKey)) return false;

    // Validate checksum
    const parts = licenseKey.split('-');
    if (parts.length !== 5) return false;

    const baseKey = parts.slice(0, 4).join('');
    const expectedChecksum = this.generateSecureChecksum(baseKey);
    
    return parts[4] === expectedChecksum;
  }

  // Create new license
  async createLicense(
    organizationId: string,
    planId: string,
    billingEmail: string,
    createdBy: string,
    options: {
      startDate?: string;
      customEndDate?: string;
      isTrail?: boolean;
      gracePeriodDays?: number;
      ipWhitelist?: string[];
      allowedDomains?: string[];
    } = {}
  ): Promise<License> {
    const plan = await this.getLicensePlan(planId);
    if (!plan) {
      throw new Error('Invalid plan ID');
    }

    const now = new Date().toISOString();
    const startDate = options.startDate || now;
    
    let endDate: string;
    if (options.customEndDate) {
      endDate = options.customEndDate;
    } else if (plan.billingCycle === 'monthly') {
      endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    } else if (plan.billingCycle === 'yearly') {
      endDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    } else if (plan.billingCycle === 'trial') {
      endDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    } else {
      endDate = new Date('2099-12-31').toISOString(); // Lifetime
    }

    const license: License = {
      id: this.generateId(),
      licenseKey: this.generateLicenseKey(plan.type, organizationId),
      organizationId,
      planId,
      plan,
      
      status: options.isTrail ? 'trial' : 'active',
      activatedAt: now,
      startDate,
      endDate,
      trialEndDate: options.isTrail ? endDate : undefined,
      
      currentUsers: 0,
      totalUsers: 0,
      currentQuizAttempts: 0,
      totalQuizAttempts: 0,
      storageUsedGB: 0,
      
      billingEmail,
      nextBillingDate: plan.billingCycle !== 'lifetime' ? endDate : undefined,
      
      ipWhitelist: options.ipWhitelist,
      allowedDomains: options.allowedDomains,
      encryptionKey: this.generateEncryptionKey(),
      complianceLevel: 'basic',
      
      isActive: true,
      gracePeriodDays: options.gracePeriodDays || 7,
      notificationsSent: [],
      autoRenewal: true,
      
      createdAt: now,
      createdBy,
      updatedAt: now
    };

    await this.saveLicense(license);
    await this.logAuditEvent(license.id, 'created', { planId }, createdBy);

    return license;
  }

  // Enhanced license validation with comprehensive checks
  async validateLicense(
    licenseKey: string,
    context: {
      userId: string;
      organizationId: string;
      ipAddress?: string;
      userAgent?: string;
      requestedFeature?: string;
    }
  ): Promise<LicenseValidationResult> {
    const result: LicenseValidationResult = {
      isValid: false,
      errors: [],
      warnings: [],
      remainingQuota: {
        users: 0,
        quizAttempts: 0,
        storage: 0
      },
      complianceStatus: {
        isCompliant: true,
        violations: []
      }
    };

    try {
      // Format validation
      if (!this.validateLicenseKeyFormat(licenseKey)) {
        result.errors.push('Invalid license key format or corrupted key');
        return result;
      }

      // Get license
      const license = await this.getLicenseByKey(licenseKey);
      if (!license) {
        result.errors.push('License key not found in our records');
        await this.logAuditEvent('unknown', 'validation_failed', { reason: 'not_found', licenseKey }, context.userId);
        return result;
      }

      result.license = license;

      // Organization validation
      if (license.organizationId !== context.organizationId) {
        result.errors.push('License does not belong to your organization');
        await this.logAuditEvent(license.id, 'validation_failed', { reason: 'org_mismatch' }, context.userId);
        return result;
      }

      // Status checks
      if (!license.isActive) {
        result.errors.push('License has been deactivated');
        return result;
      }

      if (license.status === 'suspended') {
        result.errors.push('License is currently suspended. Contact support for assistance.');
        return result;
      }

      if (license.status === 'cancelled') {
        result.errors.push('License has been cancelled');
        return result;
      }

      if (license.status === 'pending_payment') {
        result.errors.push('License is pending payment. Please update your billing information.');
        return result;
      }

      // Date validation
      const now = new Date();
      const endDate = new Date(license.endDate);
      const gracePeriodEnd = new Date(endDate.getTime() + license.gracePeriodDays * 24 * 60 * 60 * 1000);

      if (now > gracePeriodEnd) {
        result.errors.push('License has expired beyond grace period');
        await this.updateLicenseStatus(license.id, 'expired', context.userId);
        return result;
      }

      if (now > endDate && now <= gracePeriodEnd) {
        result.warnings.push(`License expired but still in grace period (${Math.ceil((gracePeriodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))} days remaining)`);
      }

      // Usage limits validation
      const limits = license.plan.limits;
      const features = license.plan.features;

      // User limits
      if (features.maxUsers > 0 && license.currentUsers >= features.maxUsers) {
        result.errors.push(`Maximum user limit reached (${features.maxUsers} users)`);
      }

      // Concurrent user limits
      if (limits.maxConcurrentUsers > 0) {
        const currentConcurrent = await this.getCurrentConcurrentUsers(license.id);
        if (currentConcurrent >= limits.maxConcurrentUsers) {
          result.errors.push(`Maximum concurrent user limit reached (${limits.maxConcurrentUsers} concurrent users)`);
        }
      }

      // Storage limits
      if (limits.maxStorageGB > 0 && license.storageUsedGB >= limits.maxStorageGB) {
        result.warnings.push(`Storage limit reached (${limits.maxStorageGB}GB)`);
      }

      // IP whitelist validation
      if (license.ipWhitelist && license.ipWhitelist.length > 0 && context.ipAddress) {
        if (!this.isIpWhitelisted(context.ipAddress, license.ipWhitelist)) {
          result.errors.push('Access denied: IP address not whitelisted');
          await this.logAuditEvent(license.id, 'validation_failed', { reason: 'ip_not_whitelisted', ip: context.ipAddress }, context.userId);
          return result;
        }
      }

      // Feature validation
      if (context.requestedFeature && !this.isFeatureEnabled(license, context.requestedFeature)) {
        result.errors.push(`Feature '${context.requestedFeature}' is not available in your current plan`);
        return result;
      }

      // Calculate remaining quota
      result.remainingQuota = {
        users: Math.max(0, features.maxUsers - license.currentUsers),
        quizAttempts: Math.max(0, features.maxQuizAttempts - license.currentQuizAttempts),
        storage: Math.max(0, limits.maxStorageGB - license.storageUsedGB)
      };

      // Compliance checks
      result.complianceStatus = await this.checkCompliance(license);

      // Warnings for approaching limits
      const userPercentage = (license.currentUsers / features.maxUsers) * 100;
      if (userPercentage > 80) {
        result.warnings.push(`Approaching user limit: ${userPercentage.toFixed(1)}% used`);
      }

      const storagePercentage = (license.storageUsedGB / limits.maxStorageGB) * 100;
      if (storagePercentage > 80) {
        result.warnings.push(`Approaching storage limit: ${storagePercentage.toFixed(1)}% used`);
      }

      // Expiration warnings
      const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
        result.warnings.push(`License expires in ${daysUntilExpiry} day(s)`);
      }

      result.isValid = result.errors.length === 0;
      
      if (result.isValid) {
        await this.logAuditEvent(license.id, 'validation_successful', { feature: context.requestedFeature }, context.userId);
      }

      return result;

    } catch (error) {
      console.error('License validation error:', error);
      result.errors.push('System error during license validation');
      return result;
    }
  }

  private async getCurrentConcurrentUsers(licenseId: string): Promise<number> {
    // In a real implementation, this would query active sessions
    // For now, return a simulated value
    return Math.floor(Math.random() * 10);
  }

  private isIpWhitelisted(ipAddress: string, whitelist: string[]): boolean {
    return whitelist.some(whitelistedIp => {
      if (whitelistedIp.includes('/')) {
        // CIDR notation support would go here
        return false; // Simplified for now
      }
      return ipAddress === whitelistedIp;
    });
  }

  private isFeatureEnabled(license: License, feature: string): boolean {
    const features = license.plan.features;
    return (features as any)[feature] === true;
  }

  private async checkCompliance(license: License): Promise<{ isCompliant: boolean; violations: string[] }> {
    const violations: string[] = [];
    
    // Check compliance requirements based on level
    if (license.complianceLevel === 'hipaa') {
      if (!license.allowedDomains || license.allowedDomains.length === 0) {
        violations.push('HIPAA compliance requires domain restrictions');
      }
      if (!license.plan.features.dataExport) {
        violations.push('HIPAA compliance requires data export capabilities');
      }
    }

    if (license.complianceLevel === 'gdpr') {
      if (!license.plan.features.dataExport) {
        violations.push('GDPR compliance requires data export capabilities');
      }
    }

    return {
      isCompliant: violations.length === 0,
      violations
    };
  }

  // Generate usage report
  async generateUsageReport(licenseId: string, startDate: string, endDate: string): Promise<LicenseUsageReport> {
    const license = await this.getLicenseById(licenseId);
    if (!license) {
      throw new Error('License not found');
    }

    // In a real implementation, this would aggregate from usage logs
    return {
      licenseId,
      period: { start: startDate, end: endDate },
      usage: {
        users: {
          active: license.currentUsers,
          peak: Math.min(license.currentUsers + 5, license.plan.features.maxUsers),
          average: Math.floor(license.currentUsers * 0.8)
        },
        quizAttempts: {
          total: license.currentQuizAttempts,
          successful: Math.floor(license.currentQuizAttempts * 0.85),
          failed: Math.floor(license.currentQuizAttempts * 0.15)
        },
        storage: {
          used: license.storageUsedGB,
          percentage: (license.storageUsedGB / license.plan.limits.maxStorageGB) * 100
        },
        features: {
          advancedAnalytics: license.plan.features.advancedAnalytics ? license.currentQuizAttempts : 0,
          apiAccess: license.plan.features.apiAccess ? Math.floor(Math.random() * 1000) : 0
        }
      },
      billing: {
        amount: license.plan.price,
        currency: license.plan.currency,
        prorated: false
      }
    };
  }

  private generateId(): string {
    return randomBytes(16).toString('hex');
  }

  // Placeholder methods for data persistence
  private async getLicensePlan(planId: string): Promise<LicensePlan | null> {
    // This would fetch from database
    return this.getDefaultPlans().find(p => p.id === planId) || null;
  }

  private async getLicenseByKey(licenseKey: string): Promise<License | null> {
    // This would fetch from database
    return null;
  }

  private async getLicenseById(licenseId: string): Promise<License | null> {
    // This would fetch from database
    return null;
  }

  private async saveLicense(license: License): Promise<void> {
    // This would save to database
  }

  private async updateLicenseStatus(licenseId: string, status: License['status'], updatedBy: string): Promise<void> {
    // This would update in database
  }

  private async logAuditEvent(licenseId: string, action: LicenseAuditLog['action'], details: any, performedBy: string): Promise<void> {
    const auditLog: LicenseAuditLog = {
      id: this.generateId(),
      licenseId,
      action,
      details,
      performedBy,
      timestamp: new Date().toISOString()
    };
    
    this.auditLogs.push(auditLog);
    // In real implementation, this would save to database
  }

  // Default license plans
  private getDefaultPlans(): LicensePlan[] {
    return [
      {
        id: 'trial',
        name: 'Free Trial',
        type: 'trial',
        price: 0,
        currency: 'USD',
        billingCycle: 'trial',
        features: {
          maxUsers: 5,
          maxQuizzes: 3,
          maxQuestionsPerQuiz: 20,
          maxQuizAttempts: 100,
          advancedAnalytics: false,
          customBranding: false,
          ssoIntegration: false,
          apiAccess: false,
          bulkUserImport: false,
          advancedReporting: false,
          dedicatedSupport: false,
          whiteLabeling: false,
          dataExport: true,
          customDomains: false,
          prioritySupport: false
        },
        limits: {
          maxConcurrentUsers: 5,
          maxStorageGB: 1,
          maxFileUploads: 50,
          maxIntegrations: 1,
          rateLimitPerHour: 100
        },
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'individual',
        name: 'Individual Pro',
        type: 'individual',
        price: 29.99,
        currency: 'USD',
        billingCycle: 'monthly',
        features: {
          maxUsers: 1,
          maxQuizzes: 50,
          maxQuestionsPerQuiz: 100,
          maxQuizAttempts: 1000,
          advancedAnalytics: true,
          customBranding: true,
          ssoIntegration: false,
          apiAccess: true,
          bulkUserImport: false,
          advancedReporting: true,
          dedicatedSupport: false,
          whiteLabeling: false,
          dataExport: true,
          customDomains: false,
          prioritySupport: true
        },
        limits: {
          maxConcurrentUsers: 1,
          maxStorageGB: 10,
          maxFileUploads: 500,
          maxIntegrations: 3,
          rateLimitPerHour: 1000
        },
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'team',
        name: 'Team',
        type: 'team',
        price: 99.99,
        currency: 'USD',
        billingCycle: 'monthly',
        features: {
          maxUsers: 25,
          maxQuizzes: 200,
          maxQuestionsPerQuiz: 200,
          maxQuizAttempts: 5000,
          advancedAnalytics: true,
          customBranding: true,
          ssoIntegration: true,
          apiAccess: true,
          bulkUserImport: true,
          advancedReporting: true,
          dedicatedSupport: true,
          whiteLabeling: false,
          dataExport: true,
          customDomains: true,
          prioritySupport: true
        },
        limits: {
          maxConcurrentUsers: 25,
          maxStorageGB: 100,
          maxFileUploads: 2000,
          maxIntegrations: 10,
          rateLimitPerHour: 5000
        },
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        type: 'enterprise',
        price: 299.99,
        currency: 'USD',
        billingCycle: 'monthly',
        features: {
          maxUsers: -1, // Unlimited
          maxQuizzes: -1,
          maxQuestionsPerQuiz: -1,
          maxQuizAttempts: -1,
          advancedAnalytics: true,
          customBranding: true,
          ssoIntegration: true,
          apiAccess: true,
          bulkUserImport: true,
          advancedReporting: true,
          dedicatedSupport: true,
          whiteLabeling: true,
          dataExport: true,
          customDomains: true,
          prioritySupport: true
        },
        limits: {
          maxConcurrentUsers: -1,
          maxStorageGB: 1000,
          maxFileUploads: -1,
          maxIntegrations: -1,
          rateLimitPerHour: 50000
        },
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }
}

export default ProfessionalLicenseService;
