'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { Quiz, QuizAttempt } from '@/types';
import { RoleBasedNavigation, QuickActions } from '@/components/Navigation';
import { RoleGuard, usePermissions } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';
import Link from 'next/link';

export default function DashboardPage() {
  const { session, logout } = useUser();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const { checkPermission, getRoleName } = usePermissions();

  useEffect(() => {
    if (session) {
      loadDashboardData();
    }
  }, [session]);

  const loadDashboardData = async () => {
    try {
      // For demo purposes, create sample data directly instead of API calls
      const demoQuizzes: Quiz[] = [
        {
          id: 'quiz-1',
          title: 'JavaScript Fundamentals',
          description: 'Test your knowledge of JavaScript basics, ES6 features, and modern development practices.',
          levels: 3,
          totalTime: 1800, // 30 minutes
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Development Team'
        },
        {
          id: 'quiz-2',
          title: 'React Development',
          description: 'Comprehensive quiz covering React hooks, state management, and component lifecycle.',
          levels: 4,
          totalTime: 2400, // 40 minutes
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Frontend Team'
        },
        {
          id: 'quiz-3',
          title: 'Algorithm & Data Structures',
          description: 'Test your understanding of algorithms, time complexity, and data structure implementations.',
          levels: 5,
          totalTime: 3600, // 60 minutes
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Computer Science'
        },
        {
          id: 'quiz-4',
          title: 'Database Design',
          description: 'SQL queries, database normalization, and relational database design principles.',
          levels: 3,
          totalTime: 2700, // 45 minutes
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Backend Team'
        }
      ];

      const demoAttempts: QuizAttempt[] = [
        {
          id: 'attempt-1',
          userId: session?.userId || '',
          quizId: 'quiz-1',
          startTime: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          endTime: new Date(Date.now() - 86400000 + 1800000).toISOString(),
          currentLevel: 3,
          isCompleted: true,
          totalScore: 85,
          levelScores: {}
        },
        {
          id: 'attempt-2',
          userId: session?.userId || '',
          quizId: 'quiz-2',
          startTime: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          endTime: new Date(Date.now() - 172800000 + 2400000).toISOString(),
          currentLevel: 4,
          isCompleted: true,
          totalScore: 92,
          levelScores: {}
        },
        {
          id: 'attempt-3',
          userId: session?.userId || '',
          quizId: 'quiz-3',
          startTime: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
          currentLevel: 2,
          isCompleted: false,
          totalScore: 0,
          levelScores: {}
        }
      ];

      setQuizzes([]);
      setAttempts([]);

      const token = localStorage.getItem('auth-token');
      if (!token) {
        logout();
        return;
      }

      // Load quizzes
      try {
        const quizzesResponse = await fetch('/api/quiz/list', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (quizzesResponse.ok) {
          const quizzesData = await quizzesResponse.json();
          setQuizzes(quizzesData.quizzes || []);
        }
      } catch (error) {
        console.error('Error loading quizzes:', error);
      }

      // Load attempts
      try {
        const attemptsResponse = await fetch('/api/quiz/attempts', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (attemptsResponse.ok) {
          const attemptsData = await attemptsResponse.json();
          setAttempts(attemptsData.attempts || []);
        }
      } catch (error) {
        console.error('Error loading attempts:', error);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const getRoleDisplayName = (role: string) => {
    const roleNames = {
      'super_admin': 'Super Administrator',
      'admin': 'Administrator',
      'quiz_conductor': 'Quiz Conductor',
      'participant': 'Participant',
      'viewer': 'Viewer',
    };
    return roleNames[role as keyof typeof roleNames] || role;
  };

  const canCreateQuiz = session?.role === 'super_admin' || session?.role === 'admin';
  const canViewReports = session?.role === 'super_admin' || session?.role === 'admin' || session?.role === 'quiz_conductor';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please log in to access the dashboard.</p>
          <Link
            href="/login"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Role-based Navigation */}
      <RoleBasedNavigation />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {session.name}
          </h1>
          <p className="text-gray-600 mt-1">
            {getRoleName(session.role)}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <QuickActions />
        </div>

        {/* Role-specific Dashboard Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Available Quizzes - For Participants */}
            <RoleGuard permissions={[Permission.TAKE_QUIZ]}>
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-semibold text-gray-900">Available Quizzes</h2>
                  <p className="text-gray-600 mt-1">Quizzes you can take</p>
                </div>
                <div className="p-6">
                  {quizzes.length > 0 ? (
                    <div className="space-y-4">
                      {quizzes.map((quiz) => (
                        <div key={quiz.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{quiz.title}</h3>
                              <p className="text-gray-600 mt-1">{quiz.description}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                <span>{quiz.levels} levels</span>
                                <span>{Math.floor(quiz.totalTime / 60)} minutes</span>
                                <span>{quiz.team}</span>
                              </div>
                            </div>
                            <Link
                              href={`/quiz/${quiz.id}/start`}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                            >
                              Start Quiz
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">No quizzes available at the moment.</p>
                  )}
                </div>
              </div>
            </RoleGuard>

            {/* My Quizzes - For Admins and Quiz Conductors */}
            <RoleGuard permissions={[Permission.CREATE_QUIZ, Permission.VIEW_QUIZ]} requireAll={false}>
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">My Quizzes</h2>
                    <p className="text-gray-600 mt-1">Quizzes you've created or manage</p>
                  </div>
                  <RoleGuard permissions={[Permission.CREATE_QUIZ]}>
                    <Link
                      href="/quizzes/create"
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                    >
                      Create Quiz
                    </Link>
                  </RoleGuard>
                </div>
                <div className="p-6">
                  {quizzes.length > 0 ? (
                    <div className="space-y-4">
                      {quizzes.map((quiz) => (
                        <div key={quiz.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{quiz.title}</h3>
                              <p className="text-gray-600 mt-1">{quiz.description}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                <span>{quiz.levels} levels</span>
                                <span>{Math.floor(quiz.totalTime / 60)} minutes</span>
                                <span className={`px-2 py-1 rounded-full text-xs ${quiz.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                                  {quiz.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <RoleGuard permissions={[Permission.START_QUIZ_SESSION]}>
                                <Link
                                  href={`/sessions/start/${quiz.id}`}
                                  className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
                                >
                                  Start Session
                                </Link>
                              </RoleGuard>
                              <RoleGuard permissions={[Permission.EDIT_QUIZ]}>
                                <Link
                                  href={`/quizzes/edit/${quiz.id}`}
                                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                                >
                                  Edit
                                </Link>
                              </RoleGuard>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">You haven't created any quizzes yet.</p>
                      <RoleGuard permissions={[Permission.CREATE_QUIZ]}>
                        <Link
                          href="/quizzes/create"
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                          Create Your First Quiz
                        </Link>
                      </RoleGuard>
                    </div>
                  )}
                </div>
              </div>
            </RoleGuard>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
                <p className="text-gray-600 mt-1">Your latest quiz attempts and activities</p>
              </div>
              <div className="p-6">
                {attempts.length > 0 ? (
                  <div className="space-y-4">
                    {attempts.map((attempt) => {
                      const quiz = quizzes.find(q => q.id === attempt.quizId);
                      return (
                        <div key={attempt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <h4 className="font-medium text-gray-900">{quiz?.title || 'Unknown Quiz'}</h4>
                            <p className="text-sm text-gray-600">
                              {attempt.isCompleted ? 'Completed' : 'In Progress'} • 
                              Level {attempt.currentLevel} • 
                              Score: {attempt.totalScore}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(attempt.startTime).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            {!attempt.isCompleted && (
                              <Link
                                href={`/quiz/${attempt.quizId}/resume/${attempt.id}`}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                              >
                                Resume
                              </Link>
                            )}
                            <Link
                              href={`/results/${attempt.id}`}
                              className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                            >
                              View Results
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No recent activity.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            
            {/* License Status */}
            <RoleGuard permissions={[Permission.VIEW_LICENSES]}>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">License Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">License Key</span>
                    <span className="text-xs font-mono text-gray-800">
                      {session.licenseKey?.substring(0, 8)}...
                    </span>
                  </div>
                  <Link
                    href="/licenses"
                    className="block w-full text-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                  >
                    Manage License
                  </Link>
                </div>
              </div>
            </RoleGuard>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <RoleGuard permissions={[Permission.TAKE_QUIZ]}>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{attempts.length}</div>
                    <div className="text-sm text-gray-600">Quiz Attempts</div>
                  </div>
                </RoleGuard>
                
                <RoleGuard permissions={[Permission.CREATE_QUIZ]}>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{quizzes.length}</div>
                    <div className="text-sm text-gray-600">Quizzes Created</div>
                  </div>
                </RoleGuard>

                <RoleGuard permissions={[Permission.VIEW_TEAM_RESULTS, Permission.VIEW_ALL_RESULTS]} requireAll={false}>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {attempts.filter(a => a.isCompleted).length}
                    </div>
                    <div className="text-sm text-gray-600">Completed Assessments</div>
                  </div>
                </RoleGuard>
              </div>
            </div>

            {/* System Admin Panel */}
            <RoleGuard roles={['super_admin']}>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Administration</h3>
                <div className="space-y-2">
                  <Link
                    href="/admin/users"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    User Management
                  </Link>
                  <Link
                    href="/admin/licenses"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    License Management
                  </Link>
                  <Link
                    href="/admin/settings"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    System Settings
                  </Link>
                  <Link
                    href="/admin/audit"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    Audit Logs
                  </Link>
                </div>
              </div>
            </RoleGuard>

            {/* Team Management */}
            <RoleGuard permissions={[Permission.MANAGE_TEAM]}>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Management</h3>
                <div className="space-y-2">
                  <Link
                    href="/team/members"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    Team Members
                  </Link>
                  <Link
                    href="/team/permissions"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    Permissions
                  </Link>
                  <Link
                    href="/team/performance"
                    className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                  >
                    Team Performance
                  </Link>
                </div>
              </div>
            </RoleGuard>

          </div>
        </div>
      </main>
    </div>
  );
}
