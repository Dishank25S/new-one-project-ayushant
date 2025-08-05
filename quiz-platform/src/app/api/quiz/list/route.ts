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

    // Get quizzes based on user role and team
    let quizzes;
    if (session.role === 'master_admin' || session.role === 'super_admin') {
      // Admin users can see all quizzes
      quizzes = await chromaClient.getAllQuizzes();
    } else {
      // Regular users see active quizzes for their team
      quizzes = await chromaClient.getActiveQuizzes(session.team);
    }

    return NextResponse.json({
      quizzes,
      total: quizzes.length,
    });

  } catch (error) {
    console.error('Get quizzes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
