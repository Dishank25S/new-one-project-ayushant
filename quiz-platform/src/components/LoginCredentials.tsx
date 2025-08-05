'use client';

import React, { useState } from 'react';

export const LoginCredentials: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  const credentials = [
    {
      role: 'Master Admin',
      email: 'master@quiz-platform.com',
      password: 'Master123!',
      description: 'Platform-wide control, license management'
    },
    {
      role: 'Super Admin',
      email: 'admin@quiz-platform.com', 
      password: 'Admin123!',
      description: 'Full system access, user management'
    },
    {
      role: 'Quiz Conductor',
      email: 'conductor@quiz-platform.com',
      password: 'User123!',
      description: 'Quiz session management'
    },
    {
      role: 'Participant',
      email: 'participant@quiz-platform.com',
      password: 'User123!',
      description: 'Take quizzes, view results'
    }
  ];

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsVisible(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 text-sm font-medium"
        >
          Demo Credentials
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-xl border p-4 w-80">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Demo Login Credentials</h3>
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {credentials.map((cred, index) => (
            <div key={index} className="border rounded p-3 bg-gray-50">
              <div className="font-medium text-sm text-gray-900">{cred.role}</div>
              <div className="text-xs text-gray-600 mt-1">{cred.description}</div>
              <div className="mt-2 space-y-1">
                <div className="text-xs">
                  <span className="font-medium">Email:</span> 
                  <code className="ml-1 bg-gray-200 px-1 rounded text-xs">{cred.email}</code>
                </div>
                <div className="text-xs">
                  <span className="font-medium">Password:</span> 
                  <code className="ml-1 bg-gray-200 px-1 rounded text-xs">{cred.password}</code>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-3 text-xs text-gray-500 border-t pt-2">
          Use these credentials to test different user roles and permissions.
        </div>
      </div>
    </div>
  );
};
