import { NextRequest, NextResponse } from 'next/server';
import { initializeSampleData } from '@/lib/init-data';

export async function POST(request: NextRequest) {
  try {
    console.log('Initializing sample data...');
    await initializeSampleData();
    
    return NextResponse.json({
      message: 'Sample data initialized successfully',
    });

  } catch (error) {
    console.error('Initialization error:', error);
    return NextResponse.json(
      { error: 'Failed to initialize sample data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Quiz Platform API is running',
    endpoints: {
      initialize: 'POST /api/init',
      login: 'POST /api/auth/login',
      signup: 'POST /api/auth/signup',
      me: 'GET /api/auth/me',
      logout: 'POST /api/auth/logout',
    }
  });
}
