import { NextRequest, NextResponse } from 'next/server';
import chromaClient from '@/lib/chroma';
import { AuthUtils } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Extract token from headers
    const token = AuthUtils.getTokenFromHeaders(request.headers);
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token required' },
        { status: 401 }
      );
    }

    // Verify token and get session
    const session = await AuthUtils.verifyToken(token);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Get user's quiz attempts
    const attempts = await chromaClient.getUserAttempts(session.userId);

    return NextResponse.json({
      attempts,
      total: attempts.length,
    });

  } catch (error) {
    console.error('Get attempts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Extract token from headers
    const token = AuthUtils.getTokenFromHeaders(request.headers);
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token required' },
        { status: 401 }
      );
    }

    // Verify token and get session
    const session = await AuthUtils.verifyToken(token);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { quizId } = body;

    if (!quizId) {
      return NextResponse.json(
        { error: 'Quiz ID is required' },
        { status: 400 }
      );
    }

    // Verify quiz exists
    const quiz = await chromaClient.getQuizById(quizId);
    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      );
    }

    // Create new attempt
    const attemptId = AuthUtils.generateUserId(); // Reusing ID generator
    const attempt = {
      id: attemptId,
      userId: session.userId,
      quizId,
      startTime: new Date().toISOString(),
      currentLevel: 1,
      isCompleted: false,
      totalScore: 0,
      levelScores: {},
    };

    const success = await chromaClient.createAttempt(attempt);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Failed to create attempt' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Quiz attempt started',
      attempt,
    }, { status: 201 });

  } catch (error) {
    console.error('Create attempt error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
