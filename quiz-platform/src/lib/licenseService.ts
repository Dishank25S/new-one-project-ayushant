interface License {
  id: string;
  licenseKey: string;
  userId: string;
  planId: string;
  status: 'active' | 'expired' | 'suspended' | 'trial';
  startDate: string;
  endDate: string;
  maxUsers: number;
  currentUsers: number;
  maxAttempts: number;
  currentAttempts: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LicenseValidationResult {
  isValid: boolean;
  license?: License;
  errors: string[];
  warnings: string[];
}

class LicenseService {
  private static instance: LicenseService;

  static getInstance(): LicenseService {
    if (!LicenseService.instance) {
      LicenseService.instance = new LicenseService();
    }
    return LicenseService.instance;
  }

  // Generate a unique license key
  generateLicenseKey(planId: string): string {
    const prefix = planId.toUpperCase().substring(0, 4);
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const checksum = this.generateChecksum(`${prefix}${timestamp}${random}`);
    return `${prefix}-${timestamp}-${random}-${checksum}`;
  }

  // Generate checksum for license key validation
  private generateChecksum(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36).substring(0, 4).toUpperCase();
  }

  // Validate license key format
  validateLicenseKeyFormat(licenseKey: string): boolean {
    const pattern = /^[A-Z]{4}-[A-Z0-9]{6,}-[A-Z0-9]{6}-[A-Z0-9]{4}$/;
    return pattern.test(licenseKey);
  }

  // Get license by key (simulated database call)
  async getLicenseByKey(licenseKey: string): Promise<License | null> {
    // In a real application, this would be a database query
    const storedLicenses = this.getStoredLicenses();
    return storedLicenses.find(license => license.licenseKey === licenseKey) || null;
  }

  // Get license by user ID
  async getLicenseByUserId(userId: string): Promise<License | null> {
    const storedLicenses = this.getStoredLicenses();
    return storedLicenses.find(license => license.userId === userId) || null;
  }

  // Validate license at login
  async validateLicenseAtLogin(licenseKey: string, userId: string): Promise<LicenseValidationResult> {
    const result: LicenseValidationResult = {
      isValid: false,
      errors: [],
      warnings: []
    };

    try {
      // Check license key format
      if (!this.validateLicenseKeyFormat(licenseKey)) {
        result.errors.push('Invalid license key format');
        return result;
      }

      // Get license from storage
      const license = await this.getLicenseByKey(licenseKey);
      if (!license) {
        result.errors.push('License key not found');
        return result;
      }

      // Check if license belongs to user
      if (license.userId !== userId) {
        result.errors.push('License key does not belong to this user');
        return result;
      }

      // Check if license is active
      if (!license.isActive) {
        result.errors.push('License has been deactivated');
        return result;
      }

      // Check license status
      if (license.status === 'suspended') {
        result.errors.push('License is currently suspended');
        return result;
      }

      // Check expiration
      const now = new Date();
      const endDate = new Date(license.endDate);
      if (now > endDate) {
        result.errors.push('License has expired');
        // Auto-update status to expired
        await this.updateLicenseStatus(license.id, 'expired');
        return result;
      }

      // Check if expiring soon (within 7 days)
      const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilExpiry <= 7) {
        result.warnings.push(`License expires in ${daysUntilExpiry} day(s)`);
      }

      // License is valid
      result.isValid = true;
      result.license = license;
      return result;

    } catch (error) {
      result.errors.push('Error validating license');
      return result;
    }
  }

  // Validate license before quiz start
  async validateLicenseForQuiz(licenseKey: string, userId: string): Promise<LicenseValidationResult> {
    const loginValidation = await this.validateLicenseAtLogin(licenseKey, userId);
    
    if (!loginValidation.isValid) {
      return loginValidation;
    }

    const license = loginValidation.license!;
    const result: LicenseValidationResult = {
      isValid: false,
      license,
      errors: [],
      warnings: []
    };

    // Check attempt limits
    if (license.maxAttempts > 0 && license.currentAttempts >= license.maxAttempts) {
      result.errors.push('Maximum quiz attempts exceeded for this license');
      return result;
    }

    // Check user limits
    if (license.maxUsers > 0 && license.currentUsers > license.maxUsers) {
      result.errors.push('Maximum user limit exceeded for this license');
      return result;
    }

    // Add warnings for attempt limits
    if (license.maxAttempts > 0) {
      const remainingAttempts = license.maxAttempts - license.currentAttempts;
      if (remainingAttempts <= 3) {
        result.warnings.push(`Only ${remainingAttempts} quiz attempts remaining`);
      }
    }

    result.isValid = true;
    return result;
  }

  // Increment attempt count
  async incrementAttemptCount(licenseId: string): Promise<boolean> {
    try {
      const licenses = this.getStoredLicenses();
      const licenseIndex = licenses.findIndex(l => l.id === licenseId);
      
      if (licenseIndex === -1) return false;

      licenses[licenseIndex].currentAttempts += 1;
      licenses[licenseIndex].updatedAt = new Date().toISOString();
      
      this.saveStoredLicenses(licenses);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Update license status
  async updateLicenseStatus(licenseId: string, status: License['status']): Promise<boolean> {
    try {
      const licenses = this.getStoredLicenses();
      const licenseIndex = licenses.findIndex(l => l.id === licenseId);
      
      if (licenseIndex === -1) return false;

      licenses[licenseIndex].status = status;
      licenses[licenseIndex].isActive = status === 'active';
      licenses[licenseIndex].updatedAt = new Date().toISOString();
      
      this.saveStoredLicenses(licenses);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Create new license (Super Admin function)
  async createLicense(licenseData: {
    userId: string;
    planId: string;
    maxUsers: number;
    maxAttempts: number;
    durationDays: number;
  }): Promise<License> {
    const licenseKey = this.generateLicenseKey(licenseData.planId);
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + licenseData.durationDays * 24 * 60 * 60 * 1000);

    const license: License = {
      id: 'lic_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      licenseKey,
      userId: licenseData.userId,
      planId: licenseData.planId,
      status: 'active',
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      maxUsers: licenseData.maxUsers,
      currentUsers: 0,
      maxAttempts: licenseData.maxAttempts,
      currentAttempts: 0,
      isActive: true,
      createdAt: startDate.toISOString(),
      updatedAt: startDate.toISOString()
    };

    const licenses = this.getStoredLicenses();
    licenses.push(license);
    this.saveStoredLicenses(licenses);

    return license;
  }

  // Get all licenses (Super Admin function)
  async getAllLicenses(): Promise<License[]> {
    return this.getStoredLicenses();
  }

  // Deactivate expired licenses (Super Admin function)
  async deactivateExpiredLicenses(): Promise<number> {
    const licenses = this.getStoredLicenses();
    const now = new Date();
    let deactivatedCount = 0;

    const updatedLicenses = licenses.map(license => {
      const endDate = new Date(license.endDate);
      if (now > endDate && license.status !== 'expired') {
        deactivatedCount++;
        return {
          ...license,
          status: 'expired' as const,
          isActive: false,
          updatedAt: now.toISOString()
        };
      }
      return license;
    });

    this.saveStoredLicenses(updatedLicenses);
    return deactivatedCount;
  }

  // Set license expiry date (Super Admin function)
  async setLicenseExpiry(licenseId: string, expiryDate: Date): Promise<boolean> {
    try {
      const licenses = this.getStoredLicenses();
      const licenseIndex = licenses.findIndex(l => l.id === licenseId);
      
      if (licenseIndex === -1) return false;

      licenses[licenseIndex].endDate = expiryDate.toISOString();
      licenses[licenseIndex].updatedAt = new Date().toISOString();
      
      // If new expiry is in the past, mark as expired
      if (expiryDate < new Date()) {
        licenses[licenseIndex].status = 'expired';
        licenses[licenseIndex].isActive = false;
      }
      
      this.saveStoredLicenses(licenses);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Delete license (Super Admin function)
  async deleteLicense(licenseId: string): Promise<boolean> {
    try {
      const licenses = this.getStoredLicenses();
      const filteredLicenses = licenses.filter(l => l.id !== licenseId);
      
      if (filteredLicenses.length === licenses.length) return false;
      
      this.saveStoredLicenses(filteredLicenses);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Private helper methods for storage simulation
  private getStoredLicenses(): License[] {
    if (typeof window === 'undefined') return this.getDefaultLicenses();
    
    try {
      const stored = localStorage.getItem('platform-licenses');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading licenses:', error);
    }
    
    const defaultLicenses = this.getDefaultLicenses();
    this.saveStoredLicenses(defaultLicenses);
    return defaultLicenses;
  }

  private saveStoredLicenses(licenses: License[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('platform-licenses', JSON.stringify(licenses));
    } catch (error) {
      console.error('Error saving licenses:', error);
    }
  }

  private getDefaultLicenses(): License[] {
    return [
      {
        id: 'lic_default_001',
        licenseKey: 'PROF-KZ8X9Y-ABC123-DEF4',
        userId: 'user_admin',
        planId: 'professional',
        status: 'active',
        startDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 25).toISOString(),
        maxUsers: 100,
        currentUsers: 1,
        maxAttempts: 1000,
        currentAttempts: 0,
        isActive: true,
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 5).toISOString()
      },
      {
        id: 'lic_default_002',
        licenseKey: 'TRIA-MN5P6Q-GHI789-JKL8',
        userId: 'user_trial',
        planId: 'trial',
        status: 'active',
        startDate: new Date(Date.now() - 86400000 * 3).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 11).toISOString(),
        maxUsers: 5,
        currentUsers: 1,
        maxAttempts: 50,
        currentAttempts: 5,
        isActive: true,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
      }
    ];
  }
}

export { LicenseService, type License, type LicenseValidationResult };
