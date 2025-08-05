'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { UserRole } from '@/types';
import { LoginCredentials } from '@/components/LoginCredentials';
import { useSearchParams } from 'next/navigation';

export default function LoginPage() {
  const { login } = useUser();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Auto-fill credentials from URL parameters
  useEffect(() => {
    const demoType = searchParams.get('demo');
    const email = searchParams.get('email');
    const password = searchParams.get('password');
    
    if (demoType && email && password) {
      setFormData({
        email: decodeURIComponent(email),
        password: decodeURIComponent(password),
      });
      
      let roleMessage = '';
      if (demoType === 'admin') {
        roleMessage = 'Admin credentials loaded';
      } else if (demoType === 'conductor') {
        roleMessage = 'Quiz Conductor credentials loaded';
      } else if (demoType === 'participant') {
        roleMessage = 'Participant credentials loaded';
      }
      
      setSuccessMessage(`✓ ${roleMessage}! Click "Sign In" to continue.`);
      
      // Clear the message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(''); // Clear error when user types
    setSuccessMessage(''); // Clear success message when user types
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (!formData.email || !formData.password) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      // Call the actual login API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Login failed');
        return;
      }

      // Login successful
      login(result.session, result.token);
      window.location.href = '/dashboard';

    } catch (error) {
      console.error('Login error:', error);
      setError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (role: string, email: string, password: string) => {
    setFormData({
      email: email,
      password: password,
    });
    setError(''); // Clear any existing errors
    
    // Show a brief success message
    setSuccessMessage('✓ Credentials auto-filled! Click "Sign In" to continue.');
    
    // Clear the message after 3 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a href="/" className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">Q</span>
                </div>
                <span className="text-xl font-bold text-gray-900">QuizPro</span>
              </a>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Need help?</span>
              <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-screen">
        {/* Left side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="relative z-10 flex flex-col justify-center px-12 text-white">
            <div className="max-w-md">
              <h1 className="text-4xl font-bold mb-6">
                Enterprise Quiz Platform
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Trusted by 500+ organizations worldwide for assessments and training programs.
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>SOC 2 Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>GDPR Ready</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>99.9% Uptime</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full translate-y-24 -translate-x-24"></div>
        </div>

        {/* Right side - Login Form */}
        <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20">
          <div className="mx-auto w-full max-w-sm lg:max-w-md">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
              <p className="mt-2 text-gray-600">Sign in to your account</p>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-red-700 text-sm">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                {successMessage && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-green-700 text-sm">{successMessage}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>
                  <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    Forgot password?
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Signing in...
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              {/* Demo Login Section */}
              <div className="mt-8">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500 font-medium">Quick Demo Access</span>
                  </div>
                </div>

                <div className="mt-4 mb-6 text-center">
                  <p className="text-xs text-gray-500">
                    Click any button below to auto-fill credentials and explore different user roles
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('master_admin', 'master@quiz-platform.com', 'Master123!')}
                    className="w-full py-3 px-4 border border-purple-200 rounded-lg text-sm font-medium text-gray-700 bg-purple-50 hover:bg-purple-100 hover:border-purple-300 transition-all duration-200 flex items-center justify-center space-x-2 group"
                  >
                    <span className="w-3 h-3 bg-purple-600 rounded-full group-hover:scale-110 transition-transform"></span>
                    <span>Master Admin Access</span>
                    <span className="text-xs text-gray-500 ml-auto">Full System Control</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('admin', 'admin@quiz-platform.com', 'Admin123!')}
                    className="w-full py-3 px-4 border border-red-200 rounded-lg text-sm font-medium text-gray-700 bg-red-50 hover:bg-red-100 hover:border-red-300 transition-all duration-200 flex items-center justify-center space-x-2 group"
                  >
                    <span className="w-3 h-3 bg-red-500 rounded-full group-hover:scale-110 transition-transform"></span>
                    <span>Admin Dashboard Access</span>
                    <span className="text-xs text-gray-500 ml-auto">Auto-fill credentials</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('quiz_conductor', 'conductor@quiz-platform.com', 'User123!')}
                    className="w-full py-3 px-4 border border-blue-200 rounded-lg text-sm font-medium text-gray-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200 flex items-center justify-center space-x-2 group"
                  >
                    <span className="w-3 h-3 bg-blue-500 rounded-full group-hover:scale-110 transition-transform"></span>
                    <span>Quiz Conductor View</span>
                    <span className="text-xs text-gray-500 ml-auto">Auto-fill credentials</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('participant', 'participant@quiz-platform.com', 'User123!')}
                    className="w-full py-3 px-4 border border-green-200 rounded-lg text-sm font-medium text-gray-700 bg-green-50 hover:bg-green-100 hover:border-green-300 transition-all duration-200 flex items-center justify-center space-x-2 group"
                  >
                    <span className="w-3 h-3 bg-green-500 rounded-full group-hover:scale-110 transition-transform"></span>
                    <span>Participant Experience</span>
                    <span className="text-xs text-gray-500 ml-auto">Auto-fill credentials</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-gray-600">
                  New to QuizPro?{' '}
                  <a
                    href="/signup"
                    className="text-blue-600 hover:text-blue-700 font-semibold"
                  >
                    Start your free trial
                  </a>
                </p>
              </div>
            </div>

            <div className="mt-8 text-center">
              <a
                href="/"
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center space-x-1"
              >
                <span>←</span>
                <span>Back to Home</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      
      {/* Demo Credentials Helper */}
      <LoginCredentials />
    </div>
  );
}
