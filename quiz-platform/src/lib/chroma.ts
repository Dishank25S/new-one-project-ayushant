import { User, Quiz, Question, QuizAttempt, License } from '@/types';

// Enhanced in-memory storage for development
class InMemoryStorage {
  private storage = new Map<string, Map<string, any>>();

  getCollection(name: string) {
    if (!this.storage.has(name)) {
      this.storage.set(name, new Map());
    }
    return this.storage.get(name)!;
  }

  add(collection: string, id: string, document: any, metadata: any) {
    const coll = this.getCollection(collection);
    coll.set(id, { document, metadata, id });
  }

  get(collection: string, options: any = {}) {
    const coll = this.getCollection(collection);
    let results: any[] = [];

    if (options.ids) {
      options.ids.forEach((id: string) => {
        if (coll.has(id)) {
          results.push(coll.get(id));
        }
      });
    } else if (options.where) {
      coll.forEach((item, id) => {
        let matches = true;
        for (const [key, value] of Object.entries(options.where)) {
          // Handle different data types
          if (typeof value === 'boolean') {
            if (item.metadata[key] !== value) {
              matches = false;
              break;
            }
          } else if (typeof value === 'number') {
            if (Number(item.metadata[key]) !== value) {
              matches = false;
              break;
            }
          } else {
            if (item.metadata[key] !== value) {
              matches = false;
              break;
            }
          }
        }
        if (matches) {
          results.push(item);
        }
      });
    } else {
      results = Array.from(coll.values());
    }

    return {
      documents: results.map(r => r.document),
      metadatas: results.map(r => r.metadata),
      ids: results.map(r => r.id),
    };
  }

  update(collection: string, id: string, document: any, metadata: any) {
    const coll = this.getCollection(collection);
    if (coll.has(id)) {
      coll.set(id, { document, metadata, id });
      return true;
    }
    return false;
  }

  delete(collection: string, id: string) {
    const coll = this.getCollection(collection);
    return coll.delete(id);
  }

  // Get all items in a collection
  getAll(collection: string) {
    const coll = this.getCollection(collection);
    return Array.from(coll.values());
  }

  // Search functionality
  search(collection: string, searchTerm: string, fields: string[] = []) {
    const coll = this.getCollection(collection);
    const results: any[] = [];
    
    coll.forEach((item) => {
      const doc = typeof item.document === 'string' ? JSON.parse(item.document) : item.document;
      const searchText = searchTerm.toLowerCase();
      
      let matches = false;
      
      if (fields.length === 0) {
        // Search all fields
        const itemString = JSON.stringify(doc).toLowerCase();
        matches = itemString.includes(searchText);
      } else {
        // Search specific fields
        matches = fields.some(field => {
          const fieldValue = doc[field];
          return fieldValue && fieldValue.toString().toLowerCase().includes(searchText);
        });
      }
      
      if (matches) {
        results.push(item);
      }
    });
    
    return {
      documents: results.map(r => r.document),
      metadatas: results.map(r => r.metadata),
      ids: results.map(r => r.id),
    };
  }
}

class ChromaDBClient {
  private storage: InMemoryStorage;
  private initialized: boolean = false;

  constructor() {
    this.storage = new InMemoryStorage();
  }

  async initializeCollections() {
    if (this.initialized) return;

    try {
      // Initialize collections
      const collections = ['users', 'quizzes', 'questions', 'attempts', 'licenses', 'logs'];
      collections.forEach(name => this.storage.getCollection(name));
      
      this.initialized = true;
      console.log('In-memory storage collections initialized successfully');
    } catch (error) {
      console.error('Error initializing collections:', error);
    }
  }

  // User Operations
  async createUser(user: User & { password?: string }): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      this.storage.add('users', user.id, JSON.stringify(user), {
        email: user.email,
        role: user.role,
        licenseKey: user.licenseKey,
        team: user.team || '',
        createdAt: user.createdAt,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating user:', error);
      return false;
    }
  }

  async getUserByEmail(email: string): Promise<(User & { password?: string }) | null> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('users', { where: { email } });
      if (results.documents && results.documents.length > 0) {
        return JSON.parse(results.documents[0]) as User & { password?: string };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting user by email:', error);
      return null;
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('users', { ids: [id] });
      if (results.documents && results.documents.length > 0) {
        const user = JSON.parse(results.documents[0]) as User & { password?: string };
        // Remove password from response
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      return null;
    }
  }

  async updateUser(user: User): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      return this.storage.update('users', user.id, JSON.stringify(user), {
        email: user.email,
        role: user.role,
        licenseKey: user.licenseKey,
        team: user.team || '',
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt || '',
      });
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  }

  // Quiz Operations
  async createQuiz(quiz: Quiz): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      this.storage.add('quizzes', quiz.id, JSON.stringify(quiz), {
        title: quiz.title,
        createdBy: quiz.createdBy,
        isActive: quiz.isActive,
        team: quiz.team || '',
        createdAt: quiz.createdAt,
        levels: quiz.levels,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating quiz:', error);
      return false;
    }
  }

  async getQuizById(id: string): Promise<Quiz | null> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('quizzes', { ids: [id] });
      if (results.documents && results.documents.length > 0) {
        return JSON.parse(results.documents[0]) as Quiz;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting quiz by ID:', error);
      return null;
    }
  }

  async getActiveQuizzes(team?: string): Promise<Quiz[]> {
    try {
      await this.initializeCollections();
      
      const whereClause: any = { isActive: true };
      if (team) whereClause.team = team;
      
      const results = this.storage.get('quizzes', { where: whereClause });
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as Quiz);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting active quizzes:', error);
      return [];
    }
  }

  async getAllQuizzes(): Promise<Quiz[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('quizzes');
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as Quiz);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting all quizzes:', error);
      return [];
    }
  }

  // Question Operations
  async createQuestion(question: Question): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      this.storage.add('questions', question.id, JSON.stringify(question), {
        quizId: question.quizId,
        level: question.level,
        type: question.type,
        category: question.category,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating question:', error);
      return false;
    }
  }

  async getQuestionsByQuizAndLevel(quizId: string, level: number): Promise<Question[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('questions', {
        where: { quizId, level }
      });
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as Question);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting questions:', error);
      return [];
    }
  }

  async getQuestionsByQuiz(quizId: string): Promise<Question[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('questions', { where: { quizId } });
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as Question);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting questions by quiz:', error);
      return [];
    }
  }

  // Attempt Operations
  async createAttempt(attempt: QuizAttempt): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      this.storage.add('attempts', attempt.id, JSON.stringify(attempt), {
        userId: attempt.userId,
        quizId: attempt.quizId,
        isCompleted: attempt.isCompleted,
        currentLevel: attempt.currentLevel,
        startTime: attempt.startTime,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating attempt:', error);
      return false;
    }
  }

  async updateAttempt(attempt: QuizAttempt): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      return this.storage.update('attempts', attempt.id, JSON.stringify(attempt), {
        userId: attempt.userId,
        quizId: attempt.quizId,
        isCompleted: attempt.isCompleted,
        currentLevel: attempt.currentLevel,
        startTime: attempt.startTime,
        endTime: attempt.endTime || '',
        totalScore: attempt.totalScore,
      });
    } catch (error) {
      console.error('Error updating attempt:', error);
      return false;
    }
  }

  async getAttemptById(id: string): Promise<QuizAttempt | null> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('attempts', { ids: [id] });
      if (results.documents && results.documents.length > 0) {
        return JSON.parse(results.documents[0]) as QuizAttempt;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting attempt by ID:', error);
      return null;
    }
  }

  async getUserAttempts(userId: string): Promise<QuizAttempt[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('attempts', { where: { userId } });
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as QuizAttempt);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting user attempts:', error);
      return [];
    }
  }

  // License Operations
  async createLicense(license: License): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      this.storage.add('licenses', license.licenseKey, JSON.stringify(license), {
        type: license.type,
        status: license.status,
        expires: license.expires,
        team: license.team || '',
        createdBy: license.createdBy,
        maxUsers: license.maxUsers,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating license:', error);
      return false;
    }
  }

  async updateLicense(license: License): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      return this.storage.update('licenses', license.licenseKey, JSON.stringify(license), {
        type: license.type,
        status: license.status,
        expires: license.expires,
        team: license.team || '',
        createdBy: license.createdBy,
        maxUsers: license.maxUsers,
      });
    } catch (error) {
      console.error('Error updating license:', error);
      return false;
    }
  }

  async getLicenseByKey(licenseKey: string): Promise<License | null> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('licenses', { ids: [licenseKey] });
      if (results.documents && results.documents.length > 0) {
        return JSON.parse(results.documents[0]) as License;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting license by key:', error);
      return null;
    }
  }

  async getAllLicenses(): Promise<License[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('licenses');
      if (results.documents) {
        return results.documents.map((doc: string) => JSON.parse(doc) as License);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting all licenses:', error);
      return [];
    }
  }

  // Log Operations
  async createLog(logEntry: any): Promise<boolean> {
    try {
      await this.initializeCollections();
      
      const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const logData = {
        ...logEntry,
        id: logId,
        timestamp: new Date().toISOString(),
      };
      
      this.storage.add('logs', logId, JSON.stringify(logData), {
        type: logEntry.type || 'general',
        userId: logEntry.userId || '',
        timestamp: logData.timestamp,
      });
      
      return true;
    } catch (error) {
      console.error('Error creating log:', error);
      return false;
    }
  }

  async getLogs(limit: number = 100): Promise<any[]> {
    try {
      await this.initializeCollections();
      
      const results = this.storage.get('logs');
      if (results.documents) {
        const logs = results.documents.map((doc: string) => JSON.parse(doc));
        return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);
      }
      
      return [];
    } catch (error) {
      console.error('Error getting logs:', error);
      return [];
    }
  }

  // Analytics Operations
  async getStats(): Promise<any> {
    try {
      await this.initializeCollections();
      
      const users = this.storage.getAll('users');
      const quizzes = this.storage.getAll('quizzes');
      const attempts = this.storage.getAll('attempts');
      const licenses = this.storage.getAll('licenses');
      
      const activeQuizzes = quizzes.filter(q => {
        const quiz = typeof q.document === 'string' ? JSON.parse(q.document) : q.document;
        return quiz.isActive;
      });
      
      const completedAttempts = attempts.filter(a => {
        const attempt = typeof a.document === 'string' ? JSON.parse(a.document) : a.document;
        return attempt.isCompleted;
      });
      
      const activeLicenses = licenses.filter(l => {
        const license = typeof l.document === 'string' ? JSON.parse(l.document) : l.document;
        return license.status === 'active';
      });
      
      return {
        totalUsers: users.length,
        totalQuizzes: quizzes.length,
        activeQuizzes: activeQuizzes.length,
        totalAttempts: attempts.length,
        completedAttempts: completedAttempts.length,
        totalLicenses: licenses.length,
        activeLicenses: activeLicenses.length,
      };
    } catch (error) {
      console.error('Error getting stats:', error);
      return {
        totalUsers: 0,
        totalQuizzes: 0,
        activeQuizzes: 0,
        totalAttempts: 0,
        completedAttempts: 0,
        totalLicenses: 0,
        activeLicenses: 0,
      };
    }
  }
}

// Singleton instance
const chromaClient = new ChromaDBClient();

export default chromaClient;
