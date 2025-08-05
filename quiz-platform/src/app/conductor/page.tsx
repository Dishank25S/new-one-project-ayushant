'use client';

import React, { useState, useEffect } from 'react';
import { RoleBasedNavigation } from '@/components/Navigation';
import { RoleGuard, withRoleProtection } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';
import { Quiz, QuizAttempt } from '@/types';

interface ActiveSession {
  id: string;
  quizId: string;
  quizTitle: string;
  userId: string;
  userName: string;
  startTime: string;
  timeRemaining: number;
  currentLevel: number;
  totalLevels: number;
  status: 'active' | 'paused' | 'completed';
}

function ConductorDashboard() {
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<string>('');

  useEffect(() => {
    loadData();
    // Set up real-time updates
    const interval = setInterval(loadActiveSessions, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadQuizzes(), loadActiveSessions()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadQuizzes = async () => {
    try {
      const response = await fetch('/api/quiz/list');
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data.data || []);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
    }
  };

  const loadActiveSessions = async () => {
    try {
      // For demo purposes, simulate active sessions
      const mockSessions: ActiveSession[] = [
        {
          id: 'session_1',
          quizId: 'quiz_1',
          quizTitle: 'Enterprise Assessment - 8 Level Challenge',
          userId: 'user_1',
          userName: 'John Participant',
          startTime: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          timeRemaining: 2700, // 45 minutes remaining
          currentLevel: 3,
          totalLevels: 8,
          status: 'active'
        },
        {
          id: 'session_2',
          quizId: 'quiz_1',
          quizTitle: 'Enterprise Assessment - 8 Level Challenge',
          userId: 'user_2',
          userName: 'Sarah Tester',
          startTime: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
          timeRemaining: 3120, // 52 minutes remaining
          currentLevel: 2,
          totalLevels: 8,
          status: 'active'
        }
      ];
      setActiveSessions(mockSessions);
    } catch (error) {
      console.error('Error loading active sessions:', error);
    }
  };

  const handlePauseSession = async (sessionId: string) => {
    try {
      setActiveSessions(prev => 
        prev.map(session => 
          session.id === sessionId 
            ? { ...session, status: 'paused' as const }
            : session
        )
      );
      // In real implementation, make API call
      console.log('Pausing session:', sessionId);
    } catch (error) {
      console.error('Error pausing session:', error);
    }
  };

  const handleResumeSession = async (sessionId: string) => {
    try {
      setActiveSessions(prev => 
        prev.map(session => 
          session.id === sessionId 
            ? { ...session, status: 'active' as const }
            : session
        )
      );
      // In real implementation, make API call
      console.log('Resuming session:', sessionId);
    } catch (error) {
      console.error('Error resuming session:', error);
    }
  };

  const handleEndSession = async (sessionId: string) => {
    if (confirm('Are you sure you want to end this quiz session? This action cannot be undone.')) {
      try {
        setActiveSessions(prev => prev.filter(session => session.id !== sessionId));
        // In real implementation, make API call
        console.log('Ending session:', sessionId);
      } catch (error) {
        console.error('Error ending session:', error);
      }
    }
  };

  const handleAddTime = async (sessionId: string, minutes: number) => {
    try {
      setActiveSessions(prev => 
        prev.map(session => 
          session.id === sessionId 
            ? { ...session, timeRemaining: session.timeRemaining + (minutes * 60) }
            : session
        )
      );
      // In real implementation, make API call
      console.log(`Adding ${minutes} minutes to session:`, sessionId);
    } catch (error) {
      console.error('Error adding time:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading conductor dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RoleBasedNavigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Quiz Conductor Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor and control active quiz sessions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.707" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{activeSessions.filter(s => s.status === 'active').length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Paused Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{activeSessions.filter(s => s.status === 'paused').length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Participants</p>
                <p className="text-2xl font-bold text-gray-900">{activeSessions.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Available Quizzes</p>
                <p className="text-2xl font-bold text-gray-900">{quizzes.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Active Quiz Sessions</h3>
          </div>
          
          {activeSessions.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No active sessions</h3>
              <p className="text-gray-600">Quiz sessions will appear here when participants start taking quizzes.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {activeSessions.map((session) => (
                <div key={session.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-medium text-gray-900">{session.userName}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(session.status)}`}>
                          {session.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">{session.quizTitle}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Level:</span>
                          <span className="ml-2 font-medium">{session.currentLevel}/{session.totalLevels}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Time Remaining:</span>
                          <span className={`ml-2 font-medium ${session.timeRemaining < 300 ? 'text-red-600' : 'text-green-600'}`}>
                            {formatTime(session.timeRemaining)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Started:</span>
                          <span className="ml-2 font-medium">
                            {new Date(session.startTime).toLocaleTimeString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Progress:</span>
                          <span className="ml-2 font-medium">
                            {Math.round((session.currentLevel / session.totalLevels) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Control Buttons */}
                    <div className="flex gap-2 ml-6">
                      {session.status === 'active' ? (
                        <button
                          onClick={() => handlePauseSession(session.id)}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                          title="Pause Session"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleResumeSession(session.id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                          title="Resume Session"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M19 10a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      )}
                      
                      <div className="relative">
                        <button 
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Add Time"
                          onClick={() => {
                            const minutes = prompt('Add time (minutes):');
                            if (minutes && !isNaN(parseInt(minutes))) {
                              handleAddTime(session.id, parseInt(minutes));
                            }
                          }}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      </div>
                      
                      <button
                        onClick={() => handleEndSession(session.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="End Session"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(session.currentLevel / session.totalLevels) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default withRoleProtection(
  ConductorDashboard,
  [Permission.MONITOR_QUIZ_SESSION, Permission.START_QUIZ_SESSION],
  ['super_admin', 'admin', 'quiz_conductor'],
  false
);
