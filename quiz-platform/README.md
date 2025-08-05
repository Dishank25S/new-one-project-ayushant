# Quiz Platform - Online Quiz System

A comprehensive online quiz platform built with Next.js, TypeScript, and ChromaDB, featuring role-based access control, multi-level quizzes, and real-time functionality.

## 🚀 Quick Start

Run the setup script to get started:

```bash
node setup.js
```

Then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Features

### ✅ Completed MVP Features

- **🔐 Authentication System**
  - Local auth with bcrypt password hashing
  - JWT-based session management
  - Role-based access control

- **👥 User Roles**
  - Super Admin: Full system access
  - Admin: Team-based quiz management
  - Quiz Conductor: Run and monitor quizzes
  - Participant: Take quizzes
  - Viewer: Read-only access

- **🧠 Quiz System**
  - Multi-level quiz structure (8 levels per quiz)
  - Multiple question types (MCQ, Multiple Select, Text, Reasoning)
  - Timer functionality with per-level tracking
  - Hint system with penalty calculation
  - "Take a guess" functionality

- **📊 License Management**
  - Team-based license keys
  - User assignment and limits
  - Expiry date validation
  - Multiple license types (Individual, Team, Enterprise)

- **💾 Database (ChromaDB)**
  - Vector database integration
  - Flexible document storage
  - Metadata-based filtering
  - In-memory fallback for development

- **🎨 UI/UX**
  - Responsive design with Tailwind CSS
  - Clean, modern interface
  - Role-based navigation
  - Loading states and error handling

## 🧱 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, React, TypeScript |
| Backend | Next.js API Routes |
| Database | ChromaDB (with in-memory fallback) |
| Auth | JWT, bcrypt |
| Styling | Tailwind CSS |
| State Management | React Context |
| Deployment | Vercel-ready |

## 📁 Project Structure

```
quiz-platform/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── dashboard/          # User dashboard
│   │   ├── login/              # Login page
│   │   ├── signup/             # Signup page
│   │   └── quiz/               # Quiz taking interface
│   ├── pages/api/              # API routes
│   │   ├── auth/               # Authentication endpoints
│   │   ├── quiz/               # Quiz management
│   │   └── license/            # License management
│   ├── lib/                    # Utility libraries
│   │   ├── chroma.ts           # ChromaDB client
│   │   ├── auth.ts             # Authentication utilities
│   │   └── init-data.ts        # Sample data initialization
│   ├── context/                # React contexts
│   │   └── UserContext.tsx     # User state management
│   └── types/                  # TypeScript type definitions
│       └── index.ts            # All type definitions
├── public/                     # Static assets
├── setup.js                    # Setup script
└── README.md                   # This file
```

## 🔑 Sample Credentials

### Login Credentials

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Super Admin | admin@quiz-platform.com | Admin123! | Full system access |
| Quiz Conductor | conductor@quiz-platform.com | User123! | Quiz management |
| Participant | participant@quiz-platform.com | User123! | Take quizzes |

### License Keys (for new signups)

- `ADMIN-2024-DEMO-0001` (Enterprise - 100 users)
- `TEAM-ALPHA-2024-001` (Team - 20 users)
- `DEMO-USER-2024-001` (Individual - 1 user)

## 🎯 Quiz System Details

### Question Types
- **MCQ**: Single correct answer
- **Multiple Select**: Multiple correct answers
- **Text**: Free text input
- **Reasoning**: Complex problem-solving questions

### Timer System
- Per-level time limits
- Global quiz timer
- Automatic submission on timeout
- Time tracking for analytics

### Scoring System
- Points per correct answer
- Hint penalty system (30% deduction)
- Bonus scoring for reasoning questions
- Level-based score calculation

## 🗄️ Database Schema

### Collections in ChromaDB

1. **users** - User accounts with auth data
2. **quizzes** - Quiz definitions and metadata
3. **questions** - Individual quiz questions
4. **attempts** - User quiz attempts and scores
5. **licenses** - License key management
6. **logs** - System activity logging

### Sample Data Structure

```typescript
// User Document
{
  id: "user_123",
  email: "user@example.com",
  name: "John Doe",
  role: "participant",
  licenseKey: "TEAM-ALPHA-2024-001",
  team: "Team Alpha",
  createdAt: "2024-01-01T00:00:00Z"
}

// Quiz Document
{
  id: "quiz_456",
  title: "Mathematics Quiz",
  description: "Basic to intermediate math",
  levels: 8,
  totalTime: 1800,
  isActive: true,
  team: "Team Alpha"
}

// Question Document
{
  id: "question_789",
  quizId: "quiz_456",
  level: 3,
  type: "MCQ",
  question: "What is 2 + 2?",
  options: ["3", "4", "5", "6"],
  correct: ["4"],
  hint: "Add the numbers together",
  hintPenalty: 30
}
```

## 🔧 Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- (Optional) Python 3.8+ for ChromaDB server

### Environment Variables

Create a `.env.local` file:

```bash
CHROMADB_HOST=localhost
CHROMADB_PORT=8000
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-key-if-needed
```

### Running with ChromaDB Server

1. Install ChromaDB:
   ```bash
   pip install chromadb
   ```

2. Start ChromaDB server:
   ```bash
   chroma run --host localhost --port 8000
   ```

3. Update `.env.local` with ChromaDB settings

4. Restart the Next.js application

### Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## 🚀 Deployment

The application is ready for deployment on Vercel:

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

For ChromaDB in production, consider:
- Hosted ChromaDB service
- Docker container deployment
- Persistent storage configuration

## 🧪 Testing

### Manual Testing Scenarios

1. **User Registration Flow**
   - Sign up with valid license key
   - Verify email validation
   - Test password strength requirements

2. **Quiz Taking Flow**
   - Start a new quiz
   - Answer questions across levels
   - Use hint system
   - Complete quiz and view results

3. **Role-Based Access**
   - Test admin quiz creation
   - Verify participant limitations
   - Check conductor permissions

4. **Timer Functionality**
   - Start quiz and verify timer
   - Test level time limits
   - Verify automatic submission

## 🔮 Future Enhancements

### Phase 2 Features
- [ ] Real-time quiz sessions
- [ ] Live leaderboards
- [ ] Quiz scheduling
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Question bank management
- [ ] Team collaboration features
- [ ] Mobile app support

### Technical Improvements
- [ ] Unit and integration tests
- [ ] Performance optimization
- [ ] Enhanced security measures
- [ ] Offline mode support
- [ ] Progressive Web App (PWA)
- [ ] Advanced caching strategies

## 📞 Support

For questions or issues:

1. Check the troubleshooting section below
2. Review the sample data and credentials
3. Ensure all environment variables are set correctly
4. Verify ChromaDB connection (if using external server)

## 🔍 Troubleshooting

### Common Issues

**Build Errors**
- Ensure all dependencies are installed: `npm install`
- Check TypeScript configuration in `tsconfig.json`
- Verify all imports are correctly typed

**Authentication Issues**
- Check JWT_SECRET in environment variables
- Verify password meets strength requirements
- Ensure license key is valid and not expired

**Database Connections**
- In-memory storage is used by default for development
- For ChromaDB server, ensure it's running on correct port
- Check CHROMADB_HOST and CHROMADB_PORT settings

**Quiz Not Loading**
- Verify user has valid license
- Check if quiz is active and assigned to user's team
- Ensure sample data was initialized correctly

## 📄 License

This project is built as an MVP demonstration. Customize and extend as needed for your specific requirements.

---

**Built with ❤️ using Next.js, TypeScript, and ChromaDB**
