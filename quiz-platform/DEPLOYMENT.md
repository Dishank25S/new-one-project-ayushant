# 🚀 QUIZ PLATFORM - DEPLOYMENT GUIDE

## 📋 Quick Setup for New Devices

### Prerequisites
- **Node.js 18+** (Download from [nodejs.org](https://nodejs.org))
- **npm** (comes with Node.js)
- **Git** (optional, for version control)

### 🔧 Installation Steps

1. **Extract the project files** to your desired directory
2. **Navigate to the project directory**:
   ```bash
   cd quiz-platform
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Set up environment variables**:
   - Copy `.env.example` to `.env.local`
   - Update the JWT_SECRET with a secure random string
   - Leave other settings as default for development

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open in browser**: http://localhost:3000

### 🔐 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@quiz-platform.com | Admin123! |
| Quiz Conductor | conductor@quiz-platform.com | User123! |
| Participant | participant@quiz-platform.com | User123! |

### 🎯 Key Features to Demo

1. **8-Level Quiz System** - Take quizzes with progressive difficulty
2. **Question Bank Management** - Admin panel for managing questions
3. **Timer & Session Control** - Real-time quiz monitoring
4. **License Management** - User access control system
5. **Role-Based Access** - Different permissions for different users

### 📝 Production Deployment

For production deployment:

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm start
   ```

3. **Environment Variables**:
   - Use a secure JWT_SECRET
   - Configure ChromaDB server (optional)
   - Set NODE_ENV=production

### 🛠️ Troubleshooting

**Port 3000 already in use?**
```bash
# Kill existing Node processes
taskkill /F /IM node.exe  # Windows
killall node             # macOS/Linux
```

**Dependencies not installing?**
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors?**
```bash
# Rebuild TypeScript
npm run build
```

### 📞 Support

The platform is designed to work out-of-the-box with minimal configuration. All demo data and sample users are automatically initialized on first run.

---
**Platform Status: ✅ Production Ready**
