import chromaClient from '@/lib/chroma';
import { AuthUtils } from '@/lib/auth';
import { License, User, Quiz, Question } from '@/types';

export async function initializeSampleData() {
  try {
    console.log('Initializing ChromaDB collections...');
    await chromaClient.initializeCollections();

    console.log('Creating sample licenses...');
    
    // Create sample licenses
    const sampleLicenses: License[] = [
      {
        licenseKey: 'ADMIN-2024-DEMO-0001',
        type: 'enterprise',
        assignedTo: [],
        expires: '2025-12-31',
        status: 'active',
        maxUsers: 100,
        team: 'Admin Team',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
      },
      {
        licenseKey: 'TEAM-ALPHA-2024-001',
        type: 'team',
        assignedTo: [],
        expires: '2025-06-30',
        status: 'active',
        maxUsers: 20,
        team: 'Team Alpha',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
      },
      {
        licenseKey: 'DEMO-USER-2024-001',
        type: 'individual',
        assignedTo: [],
        expires: '2025-03-31',
        status: 'active',
        maxUsers: 1,
        createdBy: 'system',
        createdAt: new Date().toISOString(),
      },
    ];

    for (const license of sampleLicenses) {
      await chromaClient.createLicense(license);
    }

    console.log('Creating sample users...');
    
    // Create sample users
    const adminPassword = await AuthUtils.hashPassword('Admin123!');
    const userPassword = await AuthUtils.hashPassword('User123!');
    const masterPassword = await AuthUtils.hashPassword('Master123!');

    const sampleUsers: (User & { password: string })[] = [
      {
        id: AuthUtils.generateUserId(),
        email: 'master@quiz-platform.com',
        name: 'Master Administrator',
        role: 'master_admin',
        licenseKey: 'ADMIN-2024-DEMO-0001',
        team: 'Platform',
        createdAt: new Date().toISOString(),
        password: masterPassword,
      },
      {
        id: AuthUtils.generateUserId(),
        email: 'admin@quiz-platform.com',
        name: 'System Administrator',
        role: 'super_admin',
        licenseKey: 'ADMIN-2024-DEMO-0001',
        team: 'Admin Team',
        createdAt: new Date().toISOString(),
        password: adminPassword,
      },
      {
        id: AuthUtils.generateUserId(),
        email: 'conductor@quiz-platform.com',
        name: 'Quiz Conductor',
        role: 'quiz_conductor',
        licenseKey: 'TEAM-ALPHA-2024-001',
        team: 'Team Alpha',
        createdAt: new Date().toISOString(),
        password: userPassword,
      },
      {
        id: AuthUtils.generateUserId(),
        email: 'participant@quiz-platform.com',
        name: 'Test Participant',
        role: 'participant',
        licenseKey: 'DEMO-USER-2024-001',
        createdAt: new Date().toISOString(),
        password: userPassword,
      },
    ];

    for (const user of sampleUsers) {
      await chromaClient.createUser(user);
      
      // Update license to include the user
      const license = await chromaClient.getLicenseByKey(user.licenseKey);
      if (license) {
        license.assignedTo.push(user.id);
        await chromaClient.createLicense(license);
      }
    }

    console.log('Creating sample quiz...');
    
    // Create sample quiz with full 8 levels
    const sampleQuiz: Quiz = {
      id: AuthUtils.generateQuizId(),
      title: 'Enterprise Assessment - 8 Level Challenge',
      description: 'Comprehensive 8-level assessment covering multiple domains with progressive difficulty',
      levels: 8,
      totalTime: 3600, // 60 minutes for 8 levels
      createdBy: sampleUsers[0].id, // Admin user
      createdAt: new Date().toISOString(),
      isActive: true,
      team: 'Team Alpha',
    };

    await chromaClient.createQuiz(sampleQuiz);

    console.log('Creating sample questions...');
    
    // Create sample questions for each level
    const sampleQuestions: Question[] = [
      // Level 1 Questions
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 1,
        type: 'MCQ',
        question: 'What is 15 + 27?',
        options: ['40', '41', '42', '43'],
        correct: ['42'],
        category: 'arithmetic',
        timeLimit: 60,
        hint: 'Add the units first, then the tens',
        hintPenalty: 30,
      },
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 1,
        type: 'MCQ',
        question: 'Which of the following is a prime number?',
        options: ['4', '6', '7', '8'],
        correct: ['7'],
        category: 'number_theory',
        timeLimit: 60,
        hint: 'A prime number has only two factors: 1 and itself',
        hintPenalty: 30,
      },
      
      // Level 2 Questions
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 2,
        type: 'MCQ',
        question: 'Solve for x: 2x + 5 = 15',
        options: ['3', '4', '5', '6'],
        correct: ['5'],
        category: 'algebra',
        timeLimit: 120,
        hint: 'Subtract 5 from both sides first',
        hintPenalty: 30,
      },
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 2,
        type: 'Multiple Select',
        question: 'Which of these are factors of 12?',
        options: ['2', '3', '5', '4'],
        correct: ['2', '3', '4'],
        category: 'number_theory',
        timeLimit: 120,
        hint: 'A factor divides the number evenly',
        hintPenalty: 30,
      },
      
      // Level 3 Questions
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 3,
        type: 'Reasoning',
        question: 'A rectangle has a length that is 3 times its width. If the perimeter is 24 units, what is the area?',
        options: ['18', '27', '36', '48'],
        correct: ['27'],
        category: 'geometry',
        timeLimit: 180,
        hint: 'Let width = w, then length = 3w. Perimeter = 2(w + 3w) = 8w',
        hintPenalty: 30,
      },
      {
        id: AuthUtils.generateQuestionId(),
        quizId: sampleQuiz.id,
        level: 3,
        type: 'Text',
        question: 'What is the square root of 144?',
        options: [],
        correct: ['12'],
        category: 'arithmetic',
        timeLimit: 90,
        hint: '12 × 12 = ?',
        hintPenalty: 30,
      },
    ];

    for (const question of sampleQuestions) {
      await chromaClient.createQuestion(question);
    }

    console.log('Sample data initialization completed successfully!');
    
    // Log the created data
    console.log('\n=== SAMPLE LOGIN CREDENTIALS ===');
    console.log('Admin User:');
    console.log('  Email: admin@quiz-platform.com');
    console.log('  Password: Admin123!');
    console.log('  Role: Super Admin');
    console.log('');
    console.log('Quiz Conductor:');
    console.log('  Email: conductor@quiz-platform.com');
    console.log('  Password: User123!');
    console.log('  Role: Quiz Conductor');
    console.log('');
    console.log('Participant:');
    console.log('  Email: participant@quiz-platform.com');
    console.log('  Password: User123!');
    console.log('  Role: Participant');
    console.log('');
    console.log('License Keys:');
    console.log('  ADMIN-2024-DEMO-0001 (Enterprise)');
    console.log('  TEAM-ALPHA-2024-001 (Team)');
    console.log('  DEMO-USER-2024-001 (Individual)');
    console.log('================================\n');

    return true;
  } catch (error) {
    console.error('Error initializing sample data:', error);
    return false;
  }
}
