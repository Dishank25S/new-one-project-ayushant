'use client';

import React, { useState, useEffect } from 'react';
import { License, LicenseValidationResult, LicenseUsageReport, ProfessionalLicenseService } from '@/lib/professionalLicenseService';

interface LicenseManagerProps {
  organizationId: string;
  userRole: 'master_admin' | 'super_admin' | 'admin';
}

export const LicenseManager: React.FC<LicenseManagerProps> = ({ organizationId, userRole }) => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [validationResult, setValidationResult] = useState<LicenseValidationResult | null>(null);
  const [usageReport, setUsageReport] = useState<LicenseUsageReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'usage' | 'compliance' | 'audit'>('overview');

  const licenseService = ProfessionalLicenseService.getInstance();

  useEffect(() => {
    loadLicenses();
  }, [organizationId]);

  const loadLicenses = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would fetch licenses from API
      const mockLicenses = await getMockLicenses();
      setLicenses(mockLicenses);
      if (mockLicenses.length > 0) {
        setSelectedLicense(mockLicenses[0]);
        await loadLicenseDetails(mockLicenses[0]);
      }
    } catch (error) {
      console.error('Failed to load licenses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLicenseDetails = async (license: License) => {
    try {
      // Validate current license
      const validation = await licenseService.validateLicense(license.licenseKey, {
        userId: 'current-user-id',
        organizationId,
        ipAddress: '192.168.1.1' // Would get real IP
      });
      setValidationResult(validation);

      // Generate usage report
      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const report = await licenseService.generateUsageReport(license.id, startDate, endDate);
      setUsageReport(report);
    } catch (error) {
      console.error('Failed to load license details:', error);
    }
  };

  const getMockLicenses = async (): Promise<License[]> => {
    // Mock license data - in real app, this would come from API
    const now = new Date();
    const endDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    
    return [{
      id: 'lic_001',
      licenseKey: 'ENTER-AB12-2024XYZ-A1B2C3D4-E5F6G7H8',
      organizationId,
      planId: 'enterprise',
      plan: {
        id: 'enterprise',
        name: 'Enterprise',
        type: 'enterprise',
        price: 299.99,
        currency: 'USD',
        billingCycle: 'monthly',
        features: {
          maxUsers: -1,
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
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      },
      status: 'active',
      activatedAt: now.toISOString(),
      startDate: now.toISOString(),
      endDate: endDate.toISOString(),
      currentUsers: 47,
      totalUsers: 152,
      currentQuizAttempts: 1250,
      totalQuizAttempts: 5780,
      storageUsedGB: 45.2,
      billingEmail: 'billing@company.com',
      nextBillingDate: endDate.toISOString(),
      encryptionKey: 'encrypted-key-here',
      complianceLevel: 'gdpr',
      isActive: true,
      gracePeriodDays: 7,
      notificationsSent: [],
      autoRenewal: true,
      createdAt: now.toISOString(),
      createdBy: 'admin-user',
      updatedAt: now.toISOString()
    }];
  };

  const getStatusBadge = (status: License['status']) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      trial: 'bg-blue-100 text-blue-800',
      expired: 'bg-red-100 text-red-800',
      suspended: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-gray-100 text-gray-800',
      pending_payment: 'bg-orange-100 text-orange-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
      </span>
    );
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading license information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">License Management</h1>
              <p className="text-sm text-gray-600">Manage and monitor your organization's licenses</p>
            </div>
            <div className="flex items-center space-x-4">
              {userRole === 'master_admin' && (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                  Create New License
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* License List Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Active Licenses</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {licenses.map((license) => (
                  <div 
                    key={license.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedLicense?.id === license.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''}`}
                    onClick={() => {
                      setSelectedLicense(license);
                      loadLicenseDetails(license);
                    }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">{license.plan.name}</p>
                        <p className="text-sm text-gray-600">{license.plan.type}</p>
                      </div>
                      {getStatusBadge(license.status)}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{license.licenseKey}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(license.plan.price, license.plan.currency)}
                        <span className="text-xs text-gray-500">/{license.plan.billingCycle}</span>
                      </span>
                      <span className="text-xs text-gray-500">
                        {license.currentUsers} users
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {selectedLicense && validationResult && (
              <>
                {/* License Overview Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedLicense.plan.name}</h2>
                        <p className="text-gray-600 mt-1 font-mono text-sm">{selectedLicense.licenseKey}</p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(selectedLicense.status)}
                        <p className="text-sm text-gray-600 mt-2">
                          Expires: {formatDate(selectedLicense.endDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Validation Status */}
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">License Status</h3>
                    
                    {validationResult.isValid ? (
                      <div className="flex items-center text-green-600 mb-4">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-semibold">License is valid and active</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-red-600 mb-4">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-semibold">License validation failed</span>
                      </div>
                    )}

                    {/* Errors */}
                    {validationResult.errors.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-red-800 mb-2">Errors:</h4>
                        <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                          {validationResult.errors.map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Warnings */}
                    {validationResult.warnings.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-yellow-800 mb-2">Warnings:</h4>
                        <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
                          {validationResult.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Remaining Quota */}
                    {validationResult.remainingQuota && (
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <p className="text-2xl font-bold text-blue-600">
                            {validationResult.remainingQuota.users === -1 ? '∞' : validationResult.remainingQuota.users}
                          </p>
                          <p className="text-sm text-blue-800">Users Remaining</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <p className="text-2xl font-bold text-green-600">
                            {validationResult.remainingQuota.quizAttempts === -1 ? '∞' : validationResult.remainingQuota.quizAttempts}
                          </p>
                          <p className="text-sm text-green-800">Quiz Attempts</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <p className="text-2xl font-bold text-purple-600">{validationResult.remainingQuota.storage}GB</p>
                          <p className="text-sm text-purple-800">Storage Left</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Usage Statistics */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Usage</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900">{selectedLicense.currentUsers}</p>
                        <p className="text-sm text-gray-600">Active Users</p>
                        <p className="text-xs text-gray-500">{selectedLicense.totalUsers} total</p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900">{selectedLicense.currentQuizAttempts}</p>
                        <p className="text-sm text-gray-600">Quiz Attempts</p>
                        <p className="text-xs text-gray-500">This period</p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900">{selectedLicense.storageUsedGB}GB</p>
                        <p className="text-sm text-gray-600">Storage Used</p>
                        <p className="text-xs text-gray-500">of {selectedLicense.plan.limits.maxStorageGB}GB</p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900">{selectedLicense.plan.limits.rateLimitPerHour}</p>
                        <p className="text-sm text-gray-600">API Rate Limit</p>
                        <p className="text-xs text-gray-500">per hour</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional License Features Summary */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Enterprise License Features</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {Object.entries(selectedLicense.plan.features).map(([feature, enabled]) => (
                        <div key={feature} className="flex items-center space-x-2">
                          <div className={`w-4 h-4 rounded-full ${enabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                          <span className="text-sm text-gray-700 capitalize">
                            {feature.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.5-2a11.95 11.95 0 00-6.2-5.9 11.95 11.95 0 00-6.2 5.9A11.95 11.95 0 0012 21a11.95 11.95 0 007.5-18z" />
                        </svg>
                        <div>
                          <p className="text-sm font-semibold text-blue-800">Professional Licensing System</p>
                          <p className="text-xs text-blue-600">
                            Enterprise-grade license validation with real-time monitoring, compliance tracking, and audit logging.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LicenseManager;
