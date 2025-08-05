'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import Link from 'next/link';

interface LicensePlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  duration: number; // in days
  features: string[];
  maxUsers: number;
  maxQuizzes: number;
  support: string;
  isPopular?: boolean;
}

interface UserLicense {
  id: string;
  userId: string;
  licenseKey: string;
  planId: string;
  status: 'active' | 'expired' | 'suspended' | 'trial';
  startDate: string;
  endDate: string;
  maxUsers: number;
  currentUsers: number;
  paymentMethod: string;
  amount: number;
}

export default function LicensesPage() {
  const { session } = useUser();
  const [currentLicense, setCurrentLicense] = useState<UserLicense | null>(null);
  const [availablePlans, setAvailablePlans] = useState<LicensePlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<LicensePlan | null>(null);

  useEffect(() => {
    loadLicenseData();
  }, []);

  const loadLicenseData = () => {
    // Demo license plans
    const plans: LicensePlan[] = [
      {
        id: 'trial',
        name: 'Free Trial',
        description: 'Perfect for testing our platform',
        price: 0,
        currency: 'USD',
        duration: 14,
        features: [
          'Up to 5 users',
          'Basic quiz creation',
          '3 quiz templates',
          'Basic analytics',
          'Email support'
        ],
        maxUsers: 5,
        maxQuizzes: 10,
        support: 'Email'
      },
      {
        id: 'starter',
        name: 'Starter',
        description: 'Great for small teams',
        price: 49,
        currency: 'USD',
        duration: 30,
        features: [
          'Up to 25 users',
          'Advanced quiz creation',
          '10 quiz templates',
          'Advanced analytics',
          'Priority email support',
          'Custom branding'
        ],
        maxUsers: 25,
        maxQuizzes: 50,
        support: 'Priority Email'
      },
      {
        id: 'professional',
        name: 'Professional',
        description: 'Perfect for growing organizations',
        price: 149,
        currency: 'USD',
        duration: 30,
        features: [
          'Up to 100 users',
          'All quiz features',
          'Unlimited templates',
          'Real-time analytics',
          'Phone & email support',
          'Advanced integrations',
          'API access',
          'Custom domains'
        ],
        maxUsers: 100,
        maxQuizzes: 200,
        support: 'Phone & Email',
        isPopular: true
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        description: 'For large organizations',
        price: 399,
        currency: 'USD',
        duration: 30,
        features: [
          'Unlimited users',
          'Enterprise features',
          'Unlimited everything',
          'Advanced security',
          'Dedicated support',
          'Custom development',
          'SLA guarantee',
          'On-premise option'
        ],
        maxUsers: -1, // unlimited
        maxQuizzes: -1,
        support: 'Dedicated'
      }
    ];

    setAvailablePlans(plans);

    // Check if user has existing license
    if (session?.licenseKey) {
      const mockLicense: UserLicense = {
        id: 'lic_' + Date.now(),
        userId: session.userId,
        licenseKey: session.licenseKey,
        planId: session.licenseKey.includes('TRIAL') ? 'trial' : 'professional',
        status: 'active',
        startDate: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
        endDate: new Date(Date.now() + 86400000 * 25).toISOString(), // 25 days from now
        maxUsers: 100,
        currentUsers: 1,
        paymentMethod: 'Credit Card',
        amount: session.licenseKey.includes('TRIAL') ? 0 : 149
      };
      setCurrentLicense(mockLicense);
    }
    
    setIsLoading(false);
  };

  const generateLicenseKey = (planId: string) => {
    const prefix = planId.toUpperCase().substring(0, 4);
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  };

  const handlePurchase = (plan: LicensePlan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const processPayment = async (paymentData: any) => {
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newLicenseKey = generateLicenseKey(selectedPlan!.id);
      const startDate = new Date().toISOString();
      const endDate = new Date(Date.now() + selectedPlan!.duration * 24 * 60 * 60 * 1000).toISOString();

      const newLicense: UserLicense = {
        id: 'lic_' + Date.now(),
        userId: session!.userId,
        licenseKey: newLicenseKey,
        planId: selectedPlan!.id,
        status: 'active',
        startDate,
        endDate,
        maxUsers: selectedPlan!.maxUsers,
        currentUsers: 1,
        paymentMethod: paymentData.method,
        amount: selectedPlan!.price
      };

      // Update user session with new license
      const updatedSession = {
        ...session!,
        licenseKey: newLicenseKey
      };

      // Store in localStorage (in real app, this would be API call)
      localStorage.setItem('user-session', JSON.stringify(updatedSession));
      
      setCurrentLicense(newLicense);
      setShowPaymentModal(false);
      
      // Show success message
      alert(`License activated successfully! Your license key is: ${newLicenseKey}`);
    } catch (error) {
      alert('Payment failed. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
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
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">License Management</h1>
              <p className="text-gray-600 mt-1">Manage your QuizPro subscription and licenses</p>
            </div>
            <Link 
              href="/dashboard"
              className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current License Status */}
        {currentLicense && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Current License</h2>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                currentLicense.status === 'active' ? 'bg-green-100 text-green-800' :
                currentLicense.status === 'trial' ? 'bg-blue-100 text-blue-800' :
                'bg-red-100 text-red-800'
              }`}>
                {currentLicense.status.charAt(0).toUpperCase() + currentLicense.status.slice(1)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">License Key</h3>
                <p className="text-gray-600 font-mono text-sm">{currentLicense.licenseKey}</p>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Valid Until</h3>
                <p className="text-gray-600">{formatDate(currentLicense.endDate)}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {getDaysRemaining(currentLicense.endDate)} days remaining
                </p>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Usage</h3>
                <p className="text-gray-600">
                  {currentLicense.currentUsers} / {currentLicense.maxUsers === -1 ? '∞' : currentLicense.maxUsers} users
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: currentLicense.maxUsers === -1 ? '25%' : `${(currentLicense.currentUsers / currentLicense.maxUsers) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Available Plans */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Available Plans</h2>
          <p className="text-gray-600 mb-8">Choose the perfect plan for your organization</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {availablePlans.map((plan) => (
              <div 
                key={plan.id}
                className={`bg-white rounded-xl shadow-lg border-2 p-6 relative ${
                  plan.isPopular ? 'border-blue-500' : 'border-gray-200'
                } hover:shadow-xl transition-shadow`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900">${plan.price}</span>
                    <span className="text-gray-600">/{plan.duration === 30 ? 'month' : plan.duration + ' days'}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handlePurchase(plan)}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    plan.isPopular 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  {plan.price === 0 ? 'Start Free Trial' : 'Purchase Now'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <PaymentModal 
          plan={selectedPlan}
          onClose={() => setShowPaymentModal(false)}
          onPayment={processPayment}
        />
      )}
    </div>
  );
}

interface PaymentModalProps {
  plan: LicensePlan;
  onClose: () => void;
  onPayment: (paymentData: any) => void;
}

function PaymentModal({ plan, onClose, onPayment }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    email: '',
    billingAddress: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      await onPayment({
        method: paymentMethod,
        plan: plan.id,
        amount: plan.price,
        ...formData
      });
    } catch (error) {
      console.error('Payment error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">Complete Purchase</h3>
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

        <div className="p-6">
          {/* Plan Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">{plan.name} Plan</h4>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Amount</span>
              <span className="text-2xl font-bold text-gray-900">${plan.price}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {['credit-card', 'paypal', 'bank-transfer'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`p-3 border rounded-lg text-sm font-medium ${
                      paymentMethod === method 
                        ? 'border-blue-500 bg-blue-50 text-blue-700' 
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {method.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'credit-card' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={formData.cardNumber}
                    onChange={(e) => setFormData({...formData, cardNumber: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                    <input
                      type="text"
                      placeholder="123"
                      value={formData.cvv}
                      onChange={(e) => setFormData({...formData, cvv: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={formData.cardName}
                    onChange={(e) => setFormData({...formData, cardName: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </>
            )}

            {paymentMethod === 'paypal' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106z"/>
                  </svg>
                </div>
                <p className="text-gray-600">You will be redirected to PayPal to complete your payment.</p>
              </div>
            )}

            {paymentMethod === 'bank-transfer' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <p className="text-gray-600">Bank transfer details will be provided after confirmation.</p>
              </div>
            )}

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
                disabled={isProcessing}
                className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : `Pay $${plan.price}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
