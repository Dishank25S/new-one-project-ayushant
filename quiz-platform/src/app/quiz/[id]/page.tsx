'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { Quiz, Question, QuizAttempt } from '@/types';

interface QuizTakePageProps {
  params: { id: string };
}

export default function QuizTakePage({ params }: QuizTakePageProps) {
  const { session } = useUser();
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (session) {
      loadQuizData();
    }
  }, [session, params.id]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (quizStarted && timeRemaining > 0 && !quizCompleted) {
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [quizStarted, timeRemaining, quizCompleted]);

  const loadQuizData = async () => {
    try {
      // Create demo quiz based on ID
      const quizData = getQuizById(params.id);
      if (quizData) {
        setCurrentQuiz(quizData.quiz);
        setQuestions(quizData.questions);
        setTimeRemaining(quizData.quiz.totalTime);
      }
    } catch (error) {
      console.error('Error loading quiz data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getQuizById = (id: string) => {
    const quizzes = {
      'quiz-1': {
        quiz: {
          id: 'quiz-1',
          title: 'JavaScript Fundamentals',
          description: 'Test your knowledge of JavaScript basics, ES6 features, and modern development practices.',
          levels: 3,
          totalTime: 1800,
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Development Team'
        },
        questions: [
          {
            id: 'q1',
            quizId: 'quiz-1',
            level: 1,
            type: 'MCQ' as const,
            question: 'What is the correct way to declare a variable in JavaScript ES6?',
            options: ['var name;', 'let name;', 'const name;', 'Both let and const'],
            correct: ['Both let and const'],
            category: 'Variables',
            timeLimit: 60,
            hint: 'ES6 introduced new ways to declare variables.',
            hintPenalty: 10
          },
          {
            id: 'q2',
            quizId: 'quiz-1',
            level: 1,
            type: 'Multiple Select' as const,
            question: 'Which of the following are JavaScript data types?',
            options: ['string', 'number', 'boolean', 'color'],
            correct: ['string', 'number', 'boolean'],
            category: 'Data Types',
            timeLimit: 90,
            hint: 'Think about primitive data types in JavaScript.',
            hintPenalty: 15
          },
          {
            id: 'q3',
            quizId: 'quiz-1',
            level: 2,
            type: 'MCQ' as const,
            question: 'What does the "this" keyword refer to in JavaScript?',
            options: [
              'The current function',
              'The global object',
              'The object that owns the method',
              'It depends on how the function is called'
            ],
            correct: ['It depends on how the function is called'],
            category: 'Context',
            timeLimit: 120,
            hint: 'The value of "this" depends on the execution context.',
            hintPenalty: 20
          }
        ]
      },
      'quiz-2': {
        quiz: {
          id: 'quiz-2',
          title: 'React Development',
          description: 'Comprehensive quiz covering React hooks, state management, and component lifecycle.',
          levels: 4,
          totalTime: 2400,
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          isActive: true,
          team: 'Frontend Team'
        },
        questions: [
          {
            id: 'r1',
            quizId: 'quiz-2',
            level: 1,
            type: 'MCQ' as const,
            question: 'What is the purpose of useState hook in React?',
            options: [
              'To manage component state',
              'To handle side effects',
              'To optimize performance',
              'To create refs'
            ],
            correct: ['To manage component state'],
            category: 'Hooks',
            timeLimit: 60,
            hint: 'Think about state management in functional components.',
            hintPenalty: 10
          }
        ]
      }
    };

    return quizzes[id as keyof typeof quizzes] || null;
  };

  const startQuiz = () => {
    const newAttempt: QuizAttempt = {
      id: `attempt_${Date.now()}`,
      userId: session?.userId || '',
      quizId: currentQuiz?.id || '',
      startTime: new Date().toISOString(),
      currentLevel: 1,
      isCompleted: false,
      totalScore: 0,
      levelScores: {}
    };
    
    setAttempt(newAttempt);
    setQuizStarted(true);
  };

  const handleAnswer = (questionId: string, answer: string[]) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNextQuestion = () => {
    const currentLevelQuestions = questions.filter(q => q.level === currentLevel);
    
    if (currentQuestionIndex < currentLevelQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      if (currentLevel < (currentQuiz?.levels || 1)) {
        setCurrentLevel(prev => prev + 1);
        setCurrentQuestionIndex(0);
      } else {
        completeQuiz();
      }
    }
  };

  const handleTimeUp = () => {
    completeQuiz();
  };

  const completeQuiz = () => {
    setQuizCompleted(true);
    let totalCorrect = 0;
    let totalQuestions = questions.length;

    questions.forEach(question => {
      const userAnswer = answers[question.id] || [];
      const correctAnswer = question.correct;
      
      if (question.type === 'Multiple Select') {
        if (userAnswer.length === correctAnswer.length && 
            userAnswer.every(ans => correctAnswer.includes(ans))) {
          totalCorrect++;
        }
      } else {
        if (userAnswer.length > 0 && correctAnswer.includes(userAnswer[0])) {
          totalCorrect++;
        }
      }
    });

    const finalScore = Math.round((totalCorrect / totalQuestions) * 100);
    
    if (attempt) {
      setAttempt({
        ...attempt,
        endTime: new Date().toISOString(),
        isCompleted: true,
        totalScore: finalScore
      });
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">Please log in to take the quiz.</p>
          <a href="/login" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Login
          </a>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h1>
            <p className="text-gray-600 mb-6">Congratulations on finishing the quiz.</p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Your Results</h2>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-600">{attempt?.totalScore}%</p>
                  <p className="text-sm text-gray-600">Final Score</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{questions.length}</p>
                  <p className="text-sm text-gray-600">Questions Completed</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-4">
              <a href="/dashboard" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Back to Dashboard
              </a>
              <button 
                onClick={() => window.location.reload()} 
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Retake Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{currentQuiz?.title}</h1>
            <p className="text-gray-600 mb-6">{currentQuiz?.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{currentQuiz?.levels}</p>
                <p className="text-sm text-gray-600">Levels</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{questions.length}</p>
                <p className="text-sm text-gray-600">Questions</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-2xl font-bold text-yellow-600">{formatTime(currentQuiz?.totalTime || 0)}</p>
                <p className="text-sm text-gray-600">Time Limit</p>
              </div>
            </div>
            
            <div className="text-center">
              <button
                onClick={startQuiz}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-lg"
              >
                Start Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentLevelQuestions = questions.filter(q => q.level === currentLevel);
  const currentQuestion = currentLevelQuestions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">No questions found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Timer */}
      <div className="fixed top-4 right-4 bg-white shadow-lg rounded-lg p-4 border-2 border-yellow-500">
        <div className="text-center">
          <p className="text-sm font-medium text-gray-600">Time Remaining</p>
          <p className={`text-2xl font-bold ${timeRemaining < 300 ? 'text-red-600' : 'text-gray-900'}`}>
            {formatTime(timeRemaining)}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold text-gray-900">{currentQuiz?.title}</h1>
            <div className="text-sm text-gray-600">
              Level {currentLevel} of {currentQuiz?.levels} • Question {currentQuestionIndex + 1} of {currentLevelQuestions.length}
            </div>
          </div>
          
          {/* Level indicators */}
          <div className="flex items-center space-x-2">
            {Array.from({ length: currentQuiz?.levels || 1 }).map((_, index) => (
              <div
                key={index}
                className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                  index + 1 < currentLevel ? 'bg-green-500 text-white' :
                  index + 1 === currentLevel ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {index + 1}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-200">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {currentQuestion.category}
                </span>
                <span className="text-sm text-gray-600">
                  {currentQuestion.type}
                </span>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Answer options */}
            <div className="space-y-3">
              {currentQuestion.type === 'Text' || currentQuestion.type === 'Reasoning' ? (
                <textarea
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={6}
                  placeholder="Enter your answer here..."
                  value={answers[currentQuestion.id]?.[0] || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, [e.target.value])}
                />
              ) : (
                currentQuestion.options?.map((option, index) => {
                  const isSelected = answers[currentQuestion.id]?.includes(option) || false;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => {
                        if (currentQuestion.type === 'Multiple Select') {
                          const currentAnswers = answers[currentQuestion.id] || [];
                          if (isSelected) {
                            handleAnswer(currentQuestion.id, currentAnswers.filter(a => a !== option));
                          } else {
                            handleAnswer(currentQuestion.id, [...currentAnswers, option]);
                          }
                        } else {
                          handleAnswer(currentQuestion.id, [option]);
                        }
                      }}
                      className={`w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 ${
                        isSelected ? 'border-blue-500 bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center ${
                          currentQuestion.type === 'Multiple Select' ? 'rounded' : 'rounded-full'
                        } ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                          {isSelected && (
                            <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 8 8">
                              <circle cx="4" cy="4" r="3"/>
                            </svg>
                          )}
                        </div>
                        <span className="text-left">{option}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Hint */}
            {currentQuestion.hint && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                <p className="text-sm font-medium text-yellow-800 mb-1">💡 Hint (penalty: -{currentQuestion.hintPenalty}%)</p>
                <p className="text-sm text-yellow-700">{currentQuestion.hint}</p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button
                disabled={currentQuestionIndex === 0 && currentLevel === 1}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <button
                onClick={handleNextQuestion}
                disabled={!answers[currentQuestion.id] || answers[currentQuestion.id].length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {currentQuestionIndex === currentLevelQuestions.length - 1 && currentLevel === currentQuiz?.levels
                  ? 'Complete Quiz'
                  : currentQuestionIndex === currentLevelQuestions.length - 1
                  ? 'Next Level'
                  : 'Next Question'
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
