import { NextRequest, NextResponse } from 'next/server';
import chromaClient from '@/lib/chroma';
import { AuthUtils } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, team } = body;

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    if (!AuthUtils.isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    const passwordValidation = AuthUtils.isValidPassword(password);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { error: passwordValidation.message },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await chromaClient.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await AuthUtils.hashPassword(password);

    // Create new user
    const newUser = {
      id: AuthUtils.generateUserId(),
      email,
      name,
      role: 'participant' as const, // Default role
      licenseKey: '', // Default empty, can be assigned later by admin
      team: team || undefined,
      createdAt: new Date().toISOString(),
      password: hashedPassword,
    };

    // Save user to database
    await chromaClient.createUser(newUser);

    // Generate JWT token
    const token = await AuthUtils.generateToken(newUser);

    // Create session object
    const session = {
      userId: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      team: newUser.team,
      licenseKey: newUser.licenseKey,
    };

    return NextResponse.json({
      message: 'Account created successfully',
      session,
      token,
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
