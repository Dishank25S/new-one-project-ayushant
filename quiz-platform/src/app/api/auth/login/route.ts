import { NextRequest, NextResponse } from 'next/server';
import chromaClient from '@/lib/chroma';
import { AuthUtils } from '@/lib/auth';

// Hardcoded demo users for investor presentation (fallback)
const DEMO_USERS = {
  'admin@quiz-platform.com': {
    id: 'admin-demo-001',
    email: 'admin@quiz-platform.com',
    name: 'System Administrator',
    role: 'super_admin',
    team: 'Admin Team',
    licenseKey: 'ADMIN-2024-DEMO-0001',
    password: 'Admin123!'
  },
  'conductor@quiz-platform.com': {
    id: 'conductor-demo-001',
    email: 'conductor@quiz-platform.com',
    name: 'Quiz Conductor',
    role: 'quiz_conductor',
    team: 'Team Alpha',
    licenseKey: 'TEAM-ALPHA-2024-001',
    password: 'User123!'
  },
  'participant@quiz-platform.com': {
    id: 'participant-demo-001',
    email: 'participant@quiz-platform.com',
    name: 'Test Participant',
    role: 'participant',
    team: 'Demo Team',
    licenseKey: 'DEMO-USER-2024-001',
    password: 'User123!'
  }
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (!AuthUtils.isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Check hardcoded demo users first (for investor demo reliability)
    const demoUser = DEMO_USERS[email as keyof typeof DEMO_USERS];
    if (demoUser && demoUser.password === password) {
      // Generate JWT token
      const userForToken = {
        id: demoUser.id,
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role as any,
        team: demoUser.team,
        licenseKey: demoUser.licenseKey,
        createdAt: new Date().toISOString(),
      };
      
      const token = await AuthUtils.generateToken(userForToken);

      // Create session object
      const session = {
        userId: demoUser.id,
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role,
        team: demoUser.team,
        licenseKey: demoUser.licenseKey,
      };

      console.log('✅ Demo login successful for:', email);
      return NextResponse.json({
        message: 'Login successful',
        session,
        token,
      });
    }

    // Fallback to database lookup
    try {
      const user = await chromaClient.getUserByEmail(email);
      if (!user || !user.password) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Verify password
      const isValidPassword = await AuthUtils.comparePassword(password, user.password);
      if (!isValidPassword) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Generate JWT token
      const token = await AuthUtils.generateToken(user);

      // Create session object
      const session = {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        team: user.team,
        licenseKey: user.licenseKey,
      };

      return NextResponse.json({
        message: 'Login successful',
        session,
        token,
      });
    } catch (dbError) {
      console.error('Database error, using demo fallback');
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
