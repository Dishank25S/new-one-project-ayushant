'use client';

import React, { useState, useEffect } from 'react';
import { RoleBasedNavigation } from '@/components/Navigation';
import { RoleGuard, withRoleProtection } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';
import { Question, Quiz } from '@/types';

interface QuestionFormData {
  quizId: string;
  level: number;
  type: 'MCQ' | 'Multiple Select' | 'Text' | 'Reasoning';
  question: string;
  options: string[];
  correct: string[];
  category: string;
  timeLimit?: number;
  hint?: string;
  hintPenalty?: number;
}

function QuestionManagementPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState<QuestionFormData>({
    quizId: '',
    level: 1,
    type: 'MCQ',
    question: '',
    options: ['', '', '', ''],
    correct: [],
    category: '',
    timeLimit: 120,
    hint: '',
    hintPenalty: 30
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load quizzes
      const quizResponse = await fetch('/api/quiz/list');
      if (quizResponse.ok) {
        const quizData = await quizResponse.json();
        setQuizzes(quizData.data || []);
      }

      // For demo, we'll use mock questions since we don't have an API endpoint yet
      setQuestions([]);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const questionData = {
        ...formData,
        id: editingQuestion?.id || `q_${Date.now()}`,
        quizId: formData.quizId,
        correct: formData.correct.filter(c => c.trim() !== ''),
        options: formData.options.filter(opt => opt.trim() !== '')
      };

      // For demo purposes, we'll just add to local state
      if (editingQuestion) {
        setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? questionData as Question : q));
      } else {
        setQuestions(prev => [...prev, questionData as Question]);
      }

      // Reset form
      setFormData({
        quizId: '',
        level: 1,
        type: 'MCQ',
        question: '',
        options: ['', '', '', ''],
        correct: [],
        category: '',
        timeLimit: 120,
        hint: '',
        hintPenalty: 30
      });
      setShowForm(false);
      setEditingQuestion(null);

    } catch (error) {
      console.error('Error saving question:', error);
      alert('Error saving question. Please try again.');
    }
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setFormData({
      quizId: question.quizId,
      level: question.level,
      type: question.type as 'MCQ' | 'Multiple Select' | 'Text' | 'Reasoning',
      question: question.question,
      options: question.options || ['', '', '', ''],
      correct: question.correct,
      category: question.category,
      timeLimit: question.timeLimit,
      hint: question.hint,
      hintPenalty: question.hintPenalty
    });
    setShowForm(true);
  };

  const handleDelete = async (questionId: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      setQuestions(prev => prev.filter(q => q.id !== questionId));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const toggleCorrectAnswer = (option: string) => {
    const newCorrect = formData.correct.includes(option)
      ? formData.correct.filter(c => c !== option)
      : [...formData.correct, option];
    setFormData({ ...formData, correct: newCorrect });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RoleBasedNavigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Question Bank Management</h1>
            <p className="text-gray-600 mt-1">Add, edit, and manage quiz questions</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Add New Question
          </button>
        </div>

        {/* Question Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingQuestion ? 'Edit Question' : 'Add New Question'}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingQuestion(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quiz</label>
                    <select
                      required
                      value={formData.quizId}
                      onChange={(e) => setFormData({ ...formData, quizId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a quiz</option>
                      {quizzes.map(quiz => (
                        <option key={quiz.id} value={quiz.id}>{quiz.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                    <select
                      required
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {[1,2,3,4,5,6,7,8].map(level => (
                        <option key={level} value={level}>Level {level}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Question Type</label>
                    <select
                      required
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="MCQ">Multiple Choice (Single)</option>
                      <option value="Multiple Select">Multiple Choice (Multiple)</option>
                      <option value="Text">Text Input</option>
                      <option value="Reasoning">Reasoning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Programming, Math, Science"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Question Text</label>
                  <textarea
                    required
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your question here..."
                  />
                </div>

                {/* Options for MCQ and Multiple Select */}
                {(formData.type === 'MCQ' || formData.type === 'Multiple Select') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Answer Options (check correct answers)
                    </label>
                    <div className="space-y-3">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <input
                            type={formData.type === 'MCQ' ? 'radio' : 'checkbox'}
                            name="correct-answers"
                            checked={formData.correct.includes(option)}
                            onChange={() => toggleCorrectAnswer(option)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder={`Option ${index + 1}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Correct answer for Text/Reasoning */}
                {(formData.type === 'Text' || formData.type === 'Reasoning') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer(s)</label>
                    <input
                      type="text"
                      value={formData.correct.join(', ')}
                      onChange={(e) => setFormData({ ...formData, correct: e.target.value.split(',').map(s => s.trim()) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter correct answers separated by commas"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (seconds)</label>
                    <input
                      type="number"
                      value={formData.timeLimit || ''}
                      onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="120"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hint Penalty (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.hintPenalty || ''}
                      onChange={(e) => setFormData({ ...formData, hintPenalty: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hint (Optional)</label>
                  <textarea
                    value={formData.hint || ''}
                    onChange={(e) => setFormData({ ...formData, hint: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter a helpful hint for this question..."
                  />
                </div>

                <div className="flex justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingQuestion(null);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingQuestion ? 'Update Question' : 'Add Question'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Questions ({questions.length})</h3>
          </div>
          
          {questions.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No questions yet</h3>
              <p className="text-gray-600 mb-4">Get started by adding your first question to the question bank.</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add First Question
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {questions.map((question) => (
                <div key={question.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          Level {question.level}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">
                          {question.type}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          {question.category}
                        </span>
                      </div>
                      <h4 className="text-lg font-medium text-gray-900 mb-2">{question.question}</h4>
                      {question.options && question.options.length > 0 && (
                        <div className="text-sm text-gray-600">
                          <strong>Options:</strong> {question.options.join(', ')}
                        </div>
                      )}
                      <div className="text-sm text-gray-600 mt-1">
                        <strong>Correct:</strong> {question.correct.join(', ')}
                      </div>
                      {question.hint && (
                        <div className="text-sm text-gray-600 mt-1">
                          <strong>Hint:</strong> {question.hint}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(question)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(question.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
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
  QuestionManagementPage,
  [Permission.CREATE_QUIZ, Permission.EDIT_QUIZ],
  ['super_admin', 'admin'],
  false
);
