'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { Quiz, Question, QuizAttempt, LevelScore } from '@/types';
import { LicenseService, type LicenseValidationResult } from '@/lib/licenseService';
import { useParams, useRouter } from 'next/navigation';
import { useQuizRealtime } from '@/hooks/useQuizRealtime';

interface QuizStartPageProps {
  params: { id: string };
}

export default function QuizStartPage({ params }: QuizStartPageProps) {
  const { session, licenseValidation, refreshLicenseValidation } = useUser();
  const router = useRouter();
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
  const [licenseValidationResult, setLicenseValidationResult] = useState<LicenseValidationResult | null>(null);
  const [canStartQuiz, setCanStartQuiz] = useState(false);
  const [usedHints, setUsedHints] = useState<Set<string>>(new Set()); // Track hints used
  const [showHint, setShowHint] = useState<Record<string, boolean>>({}); // Show/hide hints
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');

  const licenseService = LicenseService.getInstance();
  
  // Initialize real-time connection
  const realtimeQuiz = useQuizRealtime({
    quizId: params.id,
    userId: session?.userId || '',
    enabled: quizStarted && !quizCompleted
  });

  useEffect(() => {
    if (session) {
      validateLicenseAndLoadQuiz();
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

  // Auto-save progress every 10 seconds
  useEffect(() => {
    let autoSaveTimer: NodeJS.Timeout;
    if (quizStarted && !quizCompleted) {
      autoSaveTimer = setInterval(() => {
        autoSaveProgress();
      }, 10000); // Auto-save every 10 seconds
    }
    return () => {
      if (autoSaveTimer) clearInterval(autoSaveTimer);
    };
  }, [quizStarted, quizCompleted, answers, currentLevel, currentQuestionIndex]);

  // Save progress when answers change (debounced)
  useEffect(() => {
    if (!quizStarted || quizCompleted) return;
    
    const saveTimer = setTimeout(() => {
      autoSaveProgress();
    }, 2000); // Debounce for 2 seconds

    return () => clearTimeout(saveTimer);
  }, [answers]);

  const autoSaveProgress = async () => {
    if (!attempt || quizCompleted) return;
    
    try {
      setAutoSaveStatus('saving');
      
      // Simulate API call to save progress
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Sync progress via real-time connection
      const progressData = {
        currentLevel,
        currentQuestionIndex,
        answers,
        timeRemaining,
        usedHints: Array.from(usedHints)
      };
      
      const syncSuccess = realtimeQuiz.syncProgress(progressData);
      
      // In a real app, this would be an API call
      const localProgressData = {
        attemptId: attempt.id,
        ...progressData,
        lastUpdated: new Date().toISOString()
      };
      
      console.log('Auto-saving progress:', localProgressData);
      
      if (syncSuccess || !realtimeQuiz.isConnected) {
        setAutoSaveStatus('saved');
        setLastSaved(new Date());
      } else {
        throw new Error('Real-time sync failed');
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
      setAutoSaveStatus('error');
    }
  };

  const validateLicenseAndLoadQuiz = async () => {
    try {
      if (!session) {
        router.push('/login');
        return;
      }

      // Validate license before allowing quiz start
      if (session.licenseKey) {
        const validation = await licenseService.validateLicenseForQuiz(
          session.licenseKey,
          session.userId
        );
        
        setLicenseValidationResult(validation);
        
        if (!validation.isValid) {
          setCanStartQuiz(false);
          setIsLoading(false);
          return;
        }
        
        if (validation.warnings.length > 0) {
          console.warn('License warnings:', validation.warnings);
        }
        
        setCanStartQuiz(true);
      } else {
        setLicenseValidationResult({
          isValid: false,
          errors: ['No license key found'],
          warnings: []
        });
        setCanStartQuiz(false);
        setIsLoading(false);
        return;
      }

      // Load quiz data if license is valid
      await loadQuizData();
    } catch (error) {
      console.error('Error validating license or loading quiz:', error);
      setIsLoading(false);
    }
  };

  const loadQuizData = async () => {
    try {
      setIsLoading(true);
      
      // Mock quiz data - in real app, this would be an API call
      const mockQuiz: Quiz = {
        id: params.id,
        title: 'Advanced Programming Assessment',
        description: 'Multi-level quiz covering programming fundamentals to advanced concepts',
        levels: 8,
        totalTime: 3600, // 60 minutes
        createdBy: session!.userId,
        createdAt: new Date().toISOString(),
        isActive: true,
        team: session!.team || 'Engineering'
      };

      // Mock questions for different levels
      const mockQuestions: Question[] = [
        // Level 1 - Basic
        {
          id: 'q1_1',
          quizId: params.id,
          level: 1,
          type: 'MCQ',
          question: 'What is the time complexity of binary search?',
          options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
          correct: ['O(log n)'],
          category: 'Algorithms',
          hint: 'Binary search eliminates half the search space in each step',
          hintPenalty: 5
        },
        {
          id: 'q1_2',
          quizId: params.id,
          level: 1,
          type: 'MCQ',
          question: 'Which data structure follows LIFO principle?',
          options: ['Queue', 'Stack', 'Array', 'Linked List'],
          correct: ['Stack'],
          category: 'Data Structures',
          hint: 'Think about how plates are stacked on top of each other',
          hintPenalty: 5
        },
        
        // Level 2 - Intermediate
        {
          id: 'q2_1',
          quizId: params.id,
          level: 2,
          type: 'MCQ',
          question: 'What is the worst-case time complexity of QuickSort?',
          options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'],
          correct: ['O(n²)'],
          category: 'Algorithms',
          hint: 'Consider when the pivot is always the smallest or largest element',
          hintPenalty: 10
        },
        {
          id: 'q2_2',
          quizId: params.id,
          level: 2,
          type: 'Multiple Select',
          question: 'Which of these are valid HTTP methods?',
          options: ['GET', 'POST', 'REMOVE', 'PUT', 'DELETE'],
          correct: ['GET', 'POST', 'PUT', 'DELETE'],
          category: 'Web Development',
          hint: 'CRUD operations map to HTTP methods',
          hintPenalty: 10
        },

        // Level 3 - Applied Knowledge
        {
          id: 'q3_1',
          quizId: params.id,
          level: 3,
          type: 'MCQ',
          question: 'In React, what is the purpose of useEffect hook?',
          options: ['State management', 'Side effects', 'Event handling', 'Component rendering'],
          correct: ['Side effects'],
          category: 'Frontend',
          hint: 'Think about operations that affect things outside the component',
          hintPenalty: 15
        },

        // Level 4 - Advanced Analysis
        {
          id: 'q4_1',
          quizId: params.id,
          level: 4,
          type: 'MCQ',
          question: 'What is the space complexity of merge sort?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correct: ['O(n)'],
          category: 'reasoning',
          hint: 'Consider the temporary arrays needed for merging',
          hintPenalty: 20
        },

        // Level 5 - Expert Domain
        {
          id: 'q5_1',
          quizId: params.id,
          level: 5,
          type: 'MCQ',
          question: 'In microservices, what pattern helps prevent cascading failures?',
          options: ['Circuit Breaker', 'Singleton', 'Observer', 'Factory'],
          correct: ['Circuit Breaker'],
          category: 'reasoning',
          hint: 'Think about electrical systems and safety mechanisms',
          hintPenalty: 25
        },

        // Level 6 - Strategic Thinking
        {
          id: 'q6_1',
          quizId: params.id,
          level: 6,
          type: 'MCQ',
          question: 'For a high-traffic API, which caching strategy provides best performance?',
          options: ['Database only', 'Redis with TTL', 'File system cache', 'No caching'],
          correct: ['Redis with TTL'],
          category: 'reasoning',
          hint: 'Consider speed, scalability, and automatic expiration',
          hintPenalty: 30
        },

        // Level 7 - Complex Problem Solving
        {
          id: 'q7_1',
          quizId: params.id,
          level: 7,
          type: 'MCQ',
          question: 'How would you handle database migrations in a zero-downtime deployment?',
          options: ['Stop service, migrate, restart', 'Blue-green deployment with backward compatible changes', 'Direct production changes', 'Rollback on errors'],
          correct: ['Blue-green deployment with backward compatible changes'],
          category: 'reasoning',
          hint: 'Think about maintaining service availability during changes',
          hintPenalty: 35
        },

        // Level 8 - Master Level
        {
          id: 'q8_1',
          quizId: params.id,
          level: 8,
          type: 'MCQ',
          question: 'Design choice for a globally distributed system with 1B+ users?',
          options: ['Single datacenter', 'CDN + Regional databases + Event sourcing', 'Monolithic architecture', 'Peer-to-peer only'],
          correct: ['CDN + Regional databases + Event sourcing'],
          category: 'reasoning',
          hint: 'Consider latency, consistency, and scalability at global scale',
          hintPenalty: 40
        }
      ];

      setCurrentQuiz(mockQuiz);
      setQuestions(mockQuestions);
      setTimeRemaining(mockQuiz.totalTime);

    } catch (error) {
      console.error('Error loading quiz:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startQuiz = async () => {
    if (!canStartQuiz || !currentQuiz) return;

    try {
      // Increment attempt count in license
      if (licenseValidationResult?.license) {
        await licenseService.incrementAttemptCount(licenseValidationResult.license.id);
        await refreshLicenseValidation(); // Refresh license validation
      }

      const newAttempt: QuizAttempt = {
        id: `attempt_${Date.now()}`,
        userId: session!.userId,
        quizId: currentQuiz.id,
        startTime: new Date().toISOString(),
        currentLevel: 1,
        isCompleted: false,
        totalScore: 0,
        levelScores: {}
      };

      setAttempt(newAttempt);
      setQuizStarted(true);
    } catch (error) {
      console.error('Error starting quiz:', error);
    }
  };

  const handleTimeUp = () => {
    setQuizCompleted(true);
    // Auto-submit quiz when time runs out
    submitQuiz();
  };

  const handleAnswer = (questionId: string, selectedOptions: string[]) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: selectedOptions
    }));
    
    // Real-time visual feedback
    const questionElement = document.getElementById(`question-${questionId}`);
    if (questionElement) {
      questionElement.classList.add('answered');
      setTimeout(() => {
        questionElement.classList.remove('answered');
      }, 500);
    }
    
    // Trigger auto-save status update
    setAutoSaveStatus('saving');
  };

  const nextQuestion = () => {
    const levelQuestions = questions.filter(q => q.level === currentLevel);
    
    if (currentQuestionIndex < levelQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Move to next level or complete quiz
      if (currentLevel < currentQuiz!.levels) {
        setCurrentLevel(prev => prev + 1);
        setCurrentQuestionIndex(0);
      } else {
        setQuizCompleted(true);
        submitQuiz();
      }
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else if (currentLevel > 1) {
      setCurrentLevel(prev => prev - 1);
      const prevLevelQuestions = questions.filter(q => q.level === currentLevel - 1);
      setCurrentQuestionIndex(prevLevelQuestions.length - 1);
    }
  };

  const submitQuiz = () => {
    if (!attempt) return;

    // Calculate scores
    let totalScore = 0;
    const levelScores: Record<string, LevelScore> = {};

    for (let level = 1; level <= currentQuiz!.levels; level++) {
      const levelQuestions = questions.filter(q => q.level === level);
      let levelScore = 0;
      
      levelQuestions.forEach(question => {
        const userAnswers = answers[question.id] || [];
        const hintUsed = usedHints.has(question.id);
        const questionScore = calculateQuestionScore(question, userAnswers, hintUsed);
        levelScore += questionScore;
      });
      
      const levelScoreData: LevelScore = {
        level: level,
        score: levelScore,
        timeSpent: 0, // Would calculate from timestamps in real app
        hintUsed: levelQuestions.some(q => usedHints.has(q.id)),
        answers: {},
        submittedAt: new Date().toISOString()
      };
      
      levelScores[level.toString()] = levelScoreData;
      totalScore += levelScore;
    }

    const completedAttempt: QuizAttempt = {
      ...attempt,
      endTime: new Date().toISOString(),
      isCompleted: true,
      totalScore,
      levelScores
    };

    setAttempt(completedAttempt);
    setQuizCompleted(true);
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

  // Handle hint toggle with 30% penalty
  const handleHintToggle = (questionId: string) => {
    setShowHint(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
    
    // Mark hint as used if showing for first time
    if (!showHint[questionId] && !usedHints.has(questionId)) {
      const newSet = new Set(usedHints);
      newSet.add(questionId);
      setUsedHints(newSet);
    }
  };

  // Calculate score with hint penalties and bonus logic
  const calculateQuestionScore = (question: Question, userAnswers: string[], hintUsed: boolean) => {
    const isCorrect = userAnswers.length === question.correct.length &&
      userAnswers.every(answer => question.correct.includes(answer));
    
    if (!isCorrect) return 0;
    
    let basePoints = 10; // Base points per question
    let bonusPoints = 0;
    
    // Add bonus points for reasoning questions (check category field)
    if (question.category === 'reasoning' || (question as any).type === 'reasoning') {
      bonusPoints = Math.floor(basePoints * 0.5); // 50% bonus for reasoning
    }
    
    let totalPoints = basePoints + bonusPoints;
    
    // Apply 30% penalty if hint was used
    if (hintUsed) {
      totalPoints = Math.floor(totalPoints * 0.7); // 30% deduction
    }
    
    return totalPoints;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz and validating license...</p>
        </div>
      </div>
    );
  }

  if (!canStartQuiz || !licenseValidationResult?.isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Cannot Start Quiz</h2>
          <div className="text-left mb-6">
            {licenseValidationResult?.errors.map((error, index) => (
              <p key={index} className="text-red-600 text-sm mb-2">• {error}</p>
            ))}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/licenses')}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Manage License
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Quiz Not Found</h2>
          <p className="text-gray-600 mb-4">The requested quiz could not be loaded.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted && attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h2>
            <p className="text-gray-600">Thank you for completing the assessment</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Total Score</p>
                <p className="text-3xl font-bold text-blue-600">{attempt.totalScore}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Completion Level</p>
                <p className="text-3xl font-bold text-green-600">{currentLevel}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {Object.entries(attempt.levelScores).map(([level, scoreData]) => (
              <div key={level} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">Level {level}</span>
                <span className="text-blue-600 font-semibold">{scoreData.score} points</span>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Return to Dashboard
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{currentQuiz.title}</h1>
            <p className="text-gray-600 mb-6">{currentQuiz.description}</p>
            
            {/* License warnings */}
            {licenseValidationResult?.warnings && licenseValidationResult.warnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <h3 className="font-medium text-yellow-800">License Warnings</h3>
                </div>
                {licenseValidationResult.warnings.map((warning, index) => (
                  <p key={index} className="text-yellow-700 text-sm">• {warning}</p>
                ))}
              </div>
            )}
            
            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Levels</p>
                  <p className="text-2xl font-bold text-blue-600">{currentQuiz.levels}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Time Limit</p>
                  <p className="text-2xl font-bold text-blue-600">{formatTime(currentQuiz.totalTime)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Questions</p>
                  <p className="text-2xl font-bold text-blue-600">{questions.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Instructions</h3>
              <ul className="text-left text-gray-600 text-sm space-y-1">
                <li>• Complete all 8 levels progressing from basic to master difficulty</li>
                <li>• Use "Take a Guess" hints when needed (30% score penalty applies)</li>
                <li>• Reasoning questions offer bonus points for extra challenge</li>
                <li>• Navigate between questions using the navigation buttons</li>
                <li>• Your progress is automatically saved</li>
                <li>• Submit the quiz when you're finished or time runs out</li>
              </ul>
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="w-full py-4 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  // Quiz in progress
  const levelQuestions = questions.filter(q => q.level === currentLevel);
  const currentQuestion = levelQuestions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Questions Available</h2>
          <p className="text-gray-600 mb-4">No questions found for this level.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{currentQuiz.title}</h1>
              <p className="text-sm text-gray-600">Level {currentLevel} of {currentQuiz.levels}</p>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${timeRemaining < 300 ? 'text-red-600 animate-pulse' : 'text-blue-600'}`}>
                {formatTime(timeRemaining)}
              </div>
              <div className="text-sm text-gray-600">
                Question {currentQuestionIndex + 1} of {levelQuestions.length}
              </div>
              {/* Real-time status indicators */}
              <div className="flex items-center justify-end space-x-2 mt-1">
                {/* Connection Status */}
                <div className={`flex items-center space-x-1 text-xs ${
                  realtimeQuiz.connectionStatus === 'connected' ? 'text-green-600' : 
                  realtimeQuiz.connectionStatus === 'connecting' ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    realtimeQuiz.connectionStatus === 'connected' ? 'bg-green-500' : 
                    realtimeQuiz.connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'
                  }`}></div>
                  <span>
                    {realtimeQuiz.connectionStatus === 'connected' ? 'Live' : 
                     realtimeQuiz.connectionStatus === 'connecting' ? 'Connecting...' : 'Offline'}
                  </span>
                </div>
                
                {/* Auto-save Status */}
                <div className={`flex items-center space-x-1 text-xs ${
                  autoSaveStatus === 'saving' ? 'text-yellow-600' : 
                  autoSaveStatus === 'saved' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    autoSaveStatus === 'saving' ? 'bg-yellow-500 animate-pulse' : 
                    autoSaveStatus === 'saved' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span>
                    {autoSaveStatus === 'saving' ? 'Saving...' : 
                     autoSaveStatus === 'saved' ? 'Saved' : 'Save Error'}
                  </span>
                </div>
                
                {autoSaveStatus === 'saved' && (
                  <span className="text-xs text-gray-500">
                    {new Date(lastSaved).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${((currentQuestionIndex + 1) / levelQuestions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div 
          id={`question-${currentQuestion.id}`}
          className="bg-white rounded-xl shadow-lg p-8 transition-all duration-300"
          style={{
            transform: 'translateX(0)',
            transition: 'all 0.3s ease-in-out'
          }}
        >
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                Level {currentLevel}
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">
                  Category: {currentQuestion.category}
                </span>
                {answers[currentQuestion.id] && answers[currentQuestion.id].length > 0 && (
                  <div className="flex items-center text-green-600">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-xs">Answered</span>
                  </div>
                )}
              </div>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">{currentQuestion.question}</h2>
          </div>

          {/* Hint System */}
          {currentQuestion.hint && (
            <div className="mb-6">
              <button
                onClick={() => handleHintToggle(currentQuestion.id)}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                {showHint[currentQuestion.id] ? 'Hide Hint' : 'Take a Guess (Show Hint)'}
                {usedHints.has(currentQuestion.id) && (
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">-30% penalty</span>
                )}
              </button>
              
              {showHint[currentQuestion.id] && (
                <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-yellow-800 font-medium mb-1">Hint:</p>
                      <p className="text-yellow-700">{currentQuestion.hint}</p>
                      <p className="text-xs text-yellow-600 mt-2">Using this hint will reduce your score by 30% for this question.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="space-y-4 mb-8">
            {currentQuestion.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  const currentAnswers = answers[currentQuestion.id] || [];
                  if (currentQuestion.type === 'MCQ') {
                    handleAnswer(currentQuestion.id, [option]);
                  } else if (currentQuestion.type === 'Multiple Select') {
                    if (currentAnswers.includes(option)) {
                      handleAnswer(currentQuestion.id, currentAnswers.filter(a => a !== option));
                    } else {
                      handleAnswer(currentQuestion.id, [...currentAnswers, option]);
                    }
                  }
                }}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  answers[currentQuestion.id]?.includes(option)
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="flex items-center">
                  <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center mr-4 text-sm font-semibold">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                </div>
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <button
              onClick={previousQuestion}
              disabled={currentLevel === 1 && currentQuestionIndex === 0}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Previous
            </button>
            
            <div className="flex gap-4">
              {currentQuestionIndex === levelQuestions.length - 1 && currentLevel === currentQuiz.levels ? (
                <button
                  onClick={submitQuiz}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                >
                  Submit Quiz
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                >
                  {currentQuestionIndex === levelQuestions.length - 1 ? 'Next Level' : 'Next Question'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* CSS for real-time feedback */}
      <style jsx>{`
        .answered {
          transform: scale(0.98) !important;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2) !important;
          border: 2px solid #22c55e !important;
        }
        
        @keyframes pulse-green {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .pulse-green {
          animation: pulse-green 1s ease-in-out;
        }
        
        .connection-indicator {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1000;
        }
      `}</style>
    </div>
  );
}