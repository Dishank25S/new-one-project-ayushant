'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import Link from 'next/link';

interface License {
  id: string;
  licenseKey: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: string;
  planName: string;
  status: 'active' | 'expired' | 'suspended' | 'trial';
  startDate: string;
  endDate: string;
  maxUsers: number;
  currentUsers: number;
  paymentMethod: string;
  amount: number;
  createdAt: string;
}

export default function AdminLicensesPage() {
  const { session } = useUser();
  const [licenses, setLicenses] = useState<License[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    // Redirect if not admin
    if (session && session.role !== 'admin') {
      window.location.href = '/dashboard';
      return;
    }
    loadLicenses();
  }, [session]);

  const loadLicenses = () => {
    // Demo licenses data
    const demoLicenses: License[] = [
      {
        id: 'lic_001',
        licenseKey: 'PROF-KXYZ1234-ABC123',
        userId: 'user_001',
        userName: 'John Doe',
        userEmail: 'john.doe@company.com',
        planId: 'professional',
        planName: 'Professional',
        status: 'active',
        startDate: '2024-01-01T00:00:00Z',
        endDate: '2024-02-01T00:00:00Z',
        maxUsers: 100,
        currentUsers: 45,
        paymentMethod: 'Credit Card',
        amount: 149,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'lic_002',
        licenseKey: 'STAR-LMNO5678-DEF456',
        userId: 'user_002',
        userName: 'Jane Smith',
        userEmail: 'jane.smith@startup.io',
        planId: 'starter',
        planName: 'Starter',
        status: 'active',
        startDate: '2024-01-15T00:00:00Z',
        endDate: '2024-02-15T00:00:00Z',
        maxUsers: 25,
        currentUsers: 12,
        paymentMethod: 'PayPal',
        amount: 49,
        createdAt: '2024-01-15T00:00:00Z'
      },
      {
        id: 'lic_003',
        licenseKey: 'ENTE-PQRS9012-GHI789',
        userId: 'user_003',
        userName: 'Bob Wilson',
        userEmail: 'bob.wilson@enterprise.com',
        planId: 'enterprise',
        planName: 'Enterprise',
        status: 'active',
        startDate: '2024-01-10T00:00:00Z',
        endDate: '2024-02-10T00:00:00Z',
        maxUsers: -1,
        currentUsers: 250,
        paymentMethod: 'Bank Transfer',
        amount: 399,
        createdAt: '2024-01-10T00:00:00Z'
      },
      {
        id: 'lic_004',
        licenseKey: 'TRIA-TUVW3456-JKL012',
        userId: 'user_004',
        userName: 'Alice Johnson',
        userEmail: 'alice.johnson@test.com',
        planId: 'trial',
        planName: 'Free Trial',
        status: 'expired',
        startDate: '2023-12-01T00:00:00Z',
        endDate: '2023-12-15T00:00:00Z',
        maxUsers: 5,
        currentUsers: 3,
        paymentMethod: 'Free',
        amount: 0,
        createdAt: '2023-12-01T00:00:00Z'
      }
    ];

    setLicenses(demoLicenses);
    setIsLoading(false);
  };

  const generateLicenseKey = (planId: string) => {
    const prefix = planId.toUpperCase().substring(0, 4);
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  };

  const createLicense = (licenseData: any) => {
    const newLicense: License = {
      id: 'lic_' + Date.now(),
      licenseKey: generateLicenseKey(licenseData.planId),
      userId: licenseData.userId || 'user_' + Date.now(),
      userName: licenseData.userName,
      userEmail: licenseData.userEmail,
      planId: licenseData.planId,
      planName: licenseData.planName,
      status: 'active',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + licenseData.duration * 24 * 60 * 60 * 1000).toISOString(),
      maxUsers: licenseData.maxUsers,
      currentUsers: 0,
      paymentMethod: licenseData.paymentMethod,
      amount: licenseData.amount,
      createdAt: new Date().toISOString()
    };

    setLicenses(prev => [newLicense, ...prev]);
    setShowCreateModal(false);
  };

  const updateLicenseStatus = (licenseId: string, newStatus: License['status']) => {
    setLicenses(prev => prev.map(license => 
      license.id === licenseId 
        ? { ...license, status: newStatus }
        : license
    ));
  };

  const filteredLicenses = licenses.filter(license => {
    const matchesSearch = 
      license.licenseKey.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      license.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || license.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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

  if (!session || session.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">This page is only accessible to administrators.</p>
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
          <p className="text-gray-600">Loading license data...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">License Administration</h1>
              <p className="text-gray-600 mt-1">Manage all platform licenses and subscriptions</p>
            </div>
            <div className="flex gap-4">
              <Link 
                href="/dashboard"
                className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
              >
                ← Back to Dashboard
              </Link>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Create License
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Total Licenses</h3>
            <p className="text-3xl font-bold text-gray-900">{licenses.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Active Licenses</h3>
            <p className="text-3xl font-bold text-green-600">
              {licenses.filter(l => l.status === 'active').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Trial Licenses</h3>
            <p className="text-3xl font-bold text-blue-600">
              {licenses.filter(l => l.status === 'trial').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Monthly Revenue</h3>
            <p className="text-3xl font-bold text-gray-900">
              ${licenses.filter(l => l.status === 'active').reduce((sum, l) => sum + l.amount, 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by license key, user name, or email..."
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
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">License</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">User</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Plan</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Usage</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Expires</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Revenue</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLicenses.map((license) => (
                  <tr key={license.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-mono text-sm text-gray-900">{license.licenseKey}</div>
                        <div className="text-xs text-gray-500">Created: {formatDate(license.createdAt)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{license.userName}</div>
                        <div className="text-sm text-gray-500">{license.userEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{license.planName}</div>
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
                      <div className="w-20 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full" 
                          style={{ 
                            width: license.maxUsers === -1 
                              ? '25%' 
                              : `${Math.min((license.currentUsers / license.maxUsers) * 100, 100)}%` 
                          }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{formatDate(license.endDate)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">${license.amount}</div>
                      <div className="text-xs text-gray-500">{license.paymentMethod}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {license.status === 'active' && (
                          <button
                            onClick={() => updateLicenseStatus(license.id, 'suspended')}
                            className="text-yellow-600 hover:text-yellow-800 text-sm font-medium"
                          >
                            Suspend
                          </button>
                        )}
                        {license.status === 'suspended' && (
                          <button
                            onClick={() => updateLicenseStatus(license.id, 'active')}
                            className="text-green-600 hover:text-green-800 text-sm font-medium"
                          >
                            Activate
                          </button>
                        )}
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          Edit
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
          onCreate={createLicense}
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
    userName: '',
    userEmail: '',
    planId: 'trial',
    planName: 'Free Trial',
    duration: 14,
    maxUsers: 5,
    amount: 0,
    paymentMethod: 'Free'
  });

  const plans = [
    { id: 'trial', name: 'Free Trial', duration: 14, maxUsers: 5, amount: 0 },
    { id: 'starter', name: 'Starter', duration: 30, maxUsers: 25, amount: 49 },
    { id: 'professional', name: 'Professional', duration: 30, maxUsers: 100, amount: 149 },
    { id: 'enterprise', name: 'Enterprise', duration: 30, maxUsers: -1, amount: 399 }
  ];

  const handlePlanChange = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (plan) {
      setFormData({
        ...formData,
        planId: plan.id,
        planName: plan.name,
        duration: plan.duration,
        maxUsers: plan.maxUsers,
        amount: plan.amount,
        paymentMethod: plan.amount === 0 ? 'Free' : 'Manual'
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
            <h3 className="text-xl font-bold text-gray-900">Create New License</h3>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">User Name</label>
            <input
              type="text"
              value={formData.userName}
              onChange={(e) => setFormData({...formData, userName: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User Email</label>
            <input
              type="email"
              value={formData.userEmail}
              onChange={(e) => setFormData({...formData, userEmail: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  {plan.name} - ${plan.amount} ({plan.duration} days)
                </option>
              ))}
            </select>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">License Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{formData.duration} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Max Users:</span>
                <span className="font-medium">{formData.maxUsers === -1 ? 'Unlimited' : formData.maxUsers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">${formData.amount}</span>
              </div>
            </div>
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
              Create License
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
