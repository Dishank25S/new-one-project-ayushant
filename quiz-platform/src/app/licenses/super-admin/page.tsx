'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { LicenseService, type License } from '@/lib/licenseService';
import Link from 'next/link';

interface LicensePlan {
  id: string;
  name: string;
  maxUsers: number;
  maxAttempts: number;
  durationDays: number;
}

export default function SuperAdminLicensePage() {
  const { session } = useUser();
  const [licenses, setLicenses] = useState<License[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showExpiryModal, setShowExpiryModal] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [deactivateCount, setDeactivateCount] = useState(0);

  const licenseService = LicenseService.getInstance();

  useEffect(() => {
    if (session?.role !== 'super_admin') {
      window.location.href = '/dashboard';
      return;
    }
    loadLicenses();
  }, [session]);

  const loadLicenses = async () => {
    try {
      const allLicenses = await licenseService.getAllLicenses();
      setLicenses(allLicenses);
    } catch (error) {
      console.error('Error loading licenses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateLicense = async (licenseData: any) => {
    try {
      const newLicense = await licenseService.createLicense(licenseData);
      setLicenses(prev => [newLicense, ...prev]);
      setShowCreateModal(false);
      alert(`License created successfully! License Key: ${newLicense.licenseKey}`);
    } catch (error) {
      console.error('Error creating license:', error);
      alert('Failed to create license');
    }
  };

  const handleUpdateStatus = async (licenseId: string, status: License['status']) => {
    try {
      const success = await licenseService.updateLicenseStatus(licenseId, status);
      if (success) {
        setLicenses(prev => prev.map(license => 
          license.id === licenseId 
            ? { ...license, status, isActive: status === 'active', updatedAt: new Date().toISOString() }
            : license
        ));
      }
    } catch (error) {
      console.error('Error updating license status:', error);
    }
  };

  const handleSetExpiry = async (expiryDate: Date) => {
    if (!selectedLicense) return;

    try {
      const success = await licenseService.setLicenseExpiry(selectedLicense.id, expiryDate);
      if (success) {
        setLicenses(prev => prev.map(license => 
          license.id === selectedLicense.id 
            ? { 
                ...license, 
                endDate: expiryDate.toISOString(),
                status: expiryDate < new Date() ? 'expired' : license.status,
                isActive: expiryDate >= new Date() && license.status === 'active',
                updatedAt: new Date().toISOString()
              }
            : license
        ));
        setShowExpiryModal(false);
        setSelectedLicense(null);
      }
    } catch (error) {
      console.error('Error setting expiry:', error);
    }
  };

  const handleDeactivateExpired = async () => {
    try {
      const count = await licenseService.deactivateExpiredLicenses();
      setDeactivateCount(count);
      await loadLicenses(); // Refresh the list
      alert(`Deactivated ${count} expired licenses`);
    } catch (error) {
      console.error('Error deactivating expired licenses:', error);
    }
  };

  const handleDeleteLicense = async (licenseId: string) => {
    if (!confirm('Are you sure you want to delete this license? This action cannot be undone.')) {
      return;
    }

    try {
      const success = await licenseService.deleteLicense(licenseId);
      if (success) {
        setLicenses(prev => prev.filter(license => license.id !== licenseId));
        alert('License deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting license:', error);
    }
  };

  const filteredLicenses = licenses.filter(license => {
    const matchesSearch = 
      license.licenseKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.userId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || license.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: License['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'trial': return 'bg-blue-100 text-blue-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysUntilExpiry = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (!session || session.role !== 'super_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">This page is only accessible to Super Administrators.</p>
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading license management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Super Admin - License Management</h1>
              <p className="text-gray-600 mt-1">Complete control over all platform licenses</p>
            </div>
            <div className="flex gap-4">
              <Link 
                href="/dashboard"
                className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
              >
                ← Back to Dashboard
              </Link>
              <button
                onClick={handleDeactivateExpired}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                Deactivate Expired
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Generate License
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Licenses</h3>
            <p className="text-3xl font-bold text-gray-900">{licenses.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Active</h3>
            <p className="text-3xl font-bold text-green-600">
              {licenses.filter(l => l.status === 'active').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Expired</h3>
            <p className="text-3xl font-bold text-red-600">
              {licenses.filter(l => l.status === 'expired').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Suspended</h3>
            <p className="text-3xl font-bold text-yellow-600">
              {licenses.filter(l => l.status === 'suspended').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Expiring Soon</h3>
            <p className="text-3xl font-bold text-orange-600">
              {licenses.filter(l => {
                const days = getDaysUntilExpiry(l.endDate);
                return days > 0 && days <= 7;
              }).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by license key or user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="trial">Trial</option>
                <option value="expired">Expired</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* Licenses Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">License Key</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">User ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Plan</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Usage</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Attempts</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Expires</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLicenses.map((license) => (
                  <tr key={license.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm text-gray-900">{license.licenseKey}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{license.userId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{license.planId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(license.status)}`}>
                        {license.status.charAt(0).toUpperCase() + license.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {license.currentUsers} / {license.maxUsers === -1 ? '∞' : license.maxUsers}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {license.currentAttempts} / {license.maxAttempts === -1 ? '∞' : license.maxAttempts}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{formatDate(license.endDate)}</div>
                      <div className="text-xs text-gray-500">
                        {getDaysUntilExpiry(license.endDate)} days
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {license.status === 'active' && (
                          <button
                            onClick={() => handleUpdateStatus(license.id, 'suspended')}
                            className="text-yellow-600 hover:text-yellow-800 text-sm font-medium"
                          >
                            Suspend
                          </button>
                        )}
                        {license.status === 'suspended' && (
                          <button
                            onClick={() => handleUpdateStatus(license.id, 'active')}
                            className="text-green-600 hover:text-green-800 text-sm font-medium"
                          >
                            Activate
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedLicense(license);
                            setShowExpiryModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Set Expiry
                        </button>
                        <button
                          onClick={() => handleDeleteLicense(license.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create License Modal */}
      {showCreateModal && (
        <CreateLicenseModal 
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateLicense}
        />
      )}

      {/* Set Expiry Modal */}
      {showExpiryModal && selectedLicense && (
        <SetExpiryModal 
          license={selectedLicense}
          onClose={() => {
            setShowExpiryModal(false);
            setSelectedLicense(null);
          }}
          onSetExpiry={handleSetExpiry}
        />
      )}
    </div>
  );
}

interface CreateLicenseModalProps {
  onClose: () => void;
  onCreate: (licenseData: any) => void;
}

function CreateLicenseModal({ onClose, onCreate }: CreateLicenseModalProps) {
  const [formData, setFormData] = useState({
    userId: '',
    planId: 'trial',
    maxUsers: 5,
    maxAttempts: 50,
    durationDays: 14
  });

  const plans: LicensePlan[] = [
    { id: 'trial', name: 'Free Trial', maxUsers: 5, maxAttempts: 50, durationDays: 14 },
    { id: 'starter', name: 'Starter', maxUsers: 25, maxAttempts: 200, durationDays: 30 },
    { id: 'professional', name: 'Professional', maxUsers: 100, maxAttempts: 1000, durationDays: 30 },
    { id: 'enterprise', name: 'Enterprise', maxUsers: -1, maxAttempts: -1, durationDays: 365 }
  ];

  const handlePlanChange = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (plan) {
      setFormData({
        ...formData,
        planId: plan.id,
        maxUsers: plan.maxUsers,
        maxAttempts: plan.maxAttempts,
        durationDays: plan.durationDays
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">Generate New License</h3>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
            <input
              type="text"
              value={formData.userId}
              onChange={(e) => setFormData({...formData, userId: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="user_12345"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
            <select
              value={formData.planId}
              onChange={(e) => handlePlanChange(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {plans.map(plan => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} ({plan.durationDays} days)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Users</label>
              <input
                type="number"
                value={formData.maxUsers === -1 ? '' : formData.maxUsers}
                onChange={(e) => setFormData({...formData, maxUsers: e.target.value ? parseInt(e.target.value) : -1})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unlimited"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Attempts</label>
              <input
                type="number"
                value={formData.maxAttempts === -1 ? '' : formData.maxAttempts}
                onChange={(e) => setFormData({...formData, maxAttempts: e.target.value ? parseInt(e.target.value) : -1})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unlimited"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Days)</label>
            <input
              type="number"
              value={formData.durationDays}
              onChange={(e) => setFormData({...formData, durationDays: parseInt(e.target.value) || 1})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              required
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Generate License
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface SetExpiryModalProps {
  license: License;
  onClose: () => void;
  onSetExpiry: (expiryDate: Date) => void;
}

function SetExpiryModal({ license, onClose, onSetExpiry }: SetExpiryModalProps) {
  const [expiryDate, setExpiryDate] = useState(
    new Date(license.endDate).toISOString().split('T')[0]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSetExpiry(new Date(expiryDate));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">Set License Expiry</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">License: {license.licenseKey}</h4>
            <p className="text-sm text-gray-600">User: {license.userId}</p>
            <p className="text-sm text-gray-600">Current expiry: {new Date(license.endDate).toLocaleDateString()}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Expiry Date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Update Expiry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
