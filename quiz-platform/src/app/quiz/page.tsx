'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { Quiz } from '@/types';

export default function QuizListPage() {
  const { session } = useUser();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session) {
      loadQuizzes();
    }
  }, [session]);

  const loadQuizzes = async () => {
    try {
      // For demo purposes, create sample quizzes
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
      
      setQuizzes(demoQuizzes);
    } catch (error) {
      console.error('Error loading quizzes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a href="/dashboard" className="text-blue-600 hover:text-blue-700 mr-4">
                ← Back to Dashboard
              </a>
              <h1 className="text-2xl font-bold text-blue-700">Available Quizzes</h1>
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium">{session?.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {quizzes.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
              <svg className="w-16 h-16 text-secondary-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Quizzes Available</h3>
              <p className="text-secondary-600 mb-6">
                There are no active quizzes available for your team at the moment.
              </p>
              <a
                href="/dashboard"
                className="btn btn-primary"
              >
                Back to Dashboard
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                    <p className="text-secondary-600 text-sm mb-3">{quiz.description}</p>
                  </div>
                  <span className="bg-primary-100 text-primary-700 text-xs px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-sm text-secondary-600">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    {quiz.levels} Levels
                  </div>
                  <div className="flex items-center text-sm text-secondary-600">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {Math.floor(quiz.totalTime / 60)} minutes
                  </div>
                  {quiz.team && (
                    <div className="flex items-center text-sm text-secondary-600">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Team: {quiz.team}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <a
                    href={`/quiz/${quiz.id}/start`}
                    className="w-full btn btn-primary block text-center"
                  >
                    Start Quiz
                  </a>
                  <a
                    href={`/quiz/${quiz.id}/info`}
                    className="w-full btn btn-secondary block text-center"
                  >
                    View Details
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
