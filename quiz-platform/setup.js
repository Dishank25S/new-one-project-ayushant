#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Quiz Platform...\n');

// Check if .env.local exists, if not create it
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  const envContent = `# Quiz Platform Environment Variables
CHROMADB_HOST=localhost
CHROMADB_PORT=8000
JWT_SECRET=quiz-platform-super-secret-jwt-key-change-in-production
OPENAI_API_KEY=your-openai-api-key-if-using-openai-embeddings

# For production, use a more secure JWT secret
# JWT_SECRET=your-production-jwt-secret
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file\n');
}

console.log('📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed\n');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  process.exit(1);
}

console.log('🎯 Building the application...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Application built successfully\n');
} catch (error) {
  console.log('⚠️  Build encountered issues, but continuing...\n');
}

console.log('🎉 Setup completed!\n');

console.log('='.repeat(60));
console.log('📋 SETUP INSTRUCTIONS');
console.log('='.repeat(60));
console.log('');
console.log('1. Start the development server:');
console.log('   npm run dev');
console.log('');
console.log('2. Open your browser and go to:');
console.log('   http://localhost:3000');
console.log('');
console.log('3. SAMPLE LOGIN CREDENTIALS:');
console.log('   ');
console.log('   📧 Admin User:');
console.log('      Email: admin@quiz-platform.com');
console.log('      Password: Admin123!');
console.log('      Role: Super Admin');
console.log('   ');
console.log('   📧 Quiz Conductor:');
console.log('      Email: conductor@quiz-platform.com');
console.log('      Password: User123!');
console.log('      Role: Quiz Conductor');
console.log('   ');
console.log('   📧 Participant:');
console.log('      Email: participant@quiz-platform.com');
console.log('      Password: User123!');
console.log('      Role: Participant');
console.log('');
console.log('4. SAMPLE LICENSE KEYS (for new signups):');
console.log('   - ADMIN-2024-DEMO-0001 (Enterprise)');
console.log('   - TEAM-ALPHA-2024-001 (Team)');
console.log('   - DEMO-USER-2024-001 (Individual)');
console.log('');
console.log('5. The platform includes:');
console.log('   ✅ Role-based access control');
console.log('   ✅ Multi-level quiz system');
console.log('   ✅ Real-time timer functionality');
console.log('   ✅ License management');
console.log('   ✅ In-memory storage (for development)');
console.log('');
console.log('6. To use ChromaDB (production):');
console.log('   - Install ChromaDB: pip install chromadb');
console.log('   - Start ChromaDB server: chroma run --host localhost --port 8000');
console.log('   - Update CHROMADB_HOST and CHROMADB_PORT in .env.local');
console.log('');
console.log('='.repeat(60));
console.log('🚀 Ready to start! Run: npm run dev');
console.log('='.repeat(60));
