import { NextRequest, NextResponse } from 'next/server';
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

    return NextResponse.json({
      session,
    });

  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
