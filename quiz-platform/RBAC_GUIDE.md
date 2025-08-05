# Role-Based Access Control (RBAC) System

This quiz platform implements a comprehensive role-based access control system with 5 distinct user roles, each with specific permissions and capabilities.

## User Roles

### 1. Super Admin
- **Full system access** including all administrative functions
- **Permissions**: All permissions available in the system
- **Key Capabilities**:
  - User management (create, edit, delete users)
  - License management (create, assign, revoke licenses)
  - System settings and configuration
  - Audit logs and security monitoring
  - Quiz creation and management across all teams
  - View all analytics and reports

### 2. Admin (Team Lead)
- **Team management** with quiz creation capabilities
- **Permissions**: Team-scoped administrative functions
- **Key Capabilities**:
  - Create and manage quizzes for their team
  - Manage team members (create, edit users in their team)
  - Start and monitor quiz sessions
  - View team performance analytics
  - Export team results and reports

### 3. Quiz Conductor
- **Quiz session management** and monitoring
- **Permissions**: Quiz session control and monitoring
- **Key Capabilities**:
  - Start, pause, and end quiz sessions
  - Monitor active quiz sessions in real-time
  - View team results and progress
  - Take quizzes as a participant

### 4. Participant
- **Standard user** with quiz-taking capabilities
- **Permissions**: Basic quiz participation
- **Key Capabilities**:
  - Take available quizzes
  - View their own results and progress
  - Access quiz history and performance metrics

### 5. Viewer
- **Read-only access** to results and analytics
- **Permissions**: View-only access to reports
- **Key Capabilities**:
  - View quiz results and analytics
  - Access team performance reports (read-only)
  - View quiz information (cannot take quizzes)

## Implementation

### RBAC Service
The `RBACService` class provides the core functionality:

```typescript
import { rbacService, Permission } from '@/lib/rbac';

// Check if user has specific permission
const canCreateQuiz = rbacService.hasPermission(userRole, Permission.CREATE_QUIZ);

// Check team-based access
const canAccessQuiz = rbacService.canAccessQuiz(
  userRole, 
  userTeam, 
  quizTeam, 
  Permission.VIEW_QUIZ
);
```

### React Components

#### RoleGuard Component
Conditionally renders content based on user permissions:

```tsx
import { RoleGuard } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';

<RoleGuard permissions={[Permission.CREATE_QUIZ]}>
  <button>Create New Quiz</button>
</RoleGuard>

<RoleGuard roles={['super_admin', 'admin']}>
  <AdminPanel />
</RoleGuard>
```

#### Permission Button
Button that's automatically disabled based on permissions:

```tsx
import { PermissionButton } from '@/components/RoleGuard';

<PermissionButton 
  permissions={[Permission.DELETE_QUIZ]}
  onClick={handleDelete}
  className="btn-danger"
>
  Delete Quiz
</PermissionButton>
```

#### Page Protection
Protect entire pages with role requirements:

```tsx
import { withRoleProtection } from '@/components/RoleGuard';
import { Permission } from '@/lib/rbac';

function AdminPage() {
  return <div>Admin Content</div>;
}

export default withRoleProtection(
  AdminPage,
  [Permission.VIEW_USERS], // Required permissions
  ['super_admin', 'admin'], // Required roles
  false // User needs ANY permission, not ALL
);
```

### Hooks

#### usePermissions Hook
Use permissions in functional components:

```tsx
import { usePermissions } from '@/components/RoleGuard';

function MyComponent() {
  const { checkPermission, userRole, canManageUser } = usePermissions();
  
  const canEdit = checkPermission(Permission.EDIT_QUIZ);
  const canManageTeamMember = canManageUser('participant', 'Engineering');
  
  return (
    <div>
      {canEdit && <EditButton />}
      {canManageTeamMember && <ManageUserButton />}
    </div>
  );
}
```

### Navigation System

The `RoleBasedNavigation` component automatically shows/hides navigation items based on user permissions:

```tsx
import { RoleBasedNavigation } from '@/components/Navigation';

function Layout() {
  return (
    <div>
      <RoleBasedNavigation />
      <main>{children}</main>
    </div>
  );
}
```

## Permission Categories

### Quiz Permissions
- `CREATE_QUIZ` - Create new quizzes
- `EDIT_QUIZ` - Edit existing quizzes
- `DELETE_QUIZ` - Delete quizzes
- `VIEW_QUIZ` - View quiz content
- `VIEW_ALL_QUIZZES` - View all quizzes across teams

### Session Permissions
- `START_QUIZ_SESSION` - Start quiz sessions
- `MONITOR_QUIZ_SESSION` - Monitor active sessions
- `PAUSE_QUIZ_SESSION` - Pause/resume sessions
- `END_QUIZ_SESSION` - End sessions

### User Management
- `CREATE_USER` - Create new users
- `EDIT_USER` - Edit user information
- `DELETE_USER` - Delete users
- `VIEW_USERS` - View user lists
- `MANAGE_USER_ROLES` - Assign/change user roles

### License Management
- `CREATE_LICENSE` - Generate new licenses
- `MANAGE_LICENSES` - Full license management
- `VIEW_LICENSES` - View license information
- `ASSIGN_LICENSES` - Assign licenses to users

### Analytics & Reporting
- `VIEW_OWN_RESULTS` - View personal results
- `VIEW_TEAM_RESULTS` - View team analytics
- `VIEW_ALL_RESULTS` - View system-wide results
- `EXPORT_RESULTS` - Export data and reports

## Team-Based Access Control

The system supports team-based access control where:

- **Super Admins** can access all teams and resources
- **Admins** can only manage users and quizzes within their assigned team
- **Quiz Conductors** can manage sessions for their team
- **Participants** can take quizzes (team restrictions may apply based on business rules)
- **Viewers** can view results for their team

## Security Features

1. **Hierarchical Permissions**: Higher roles inherit capabilities of lower roles where appropriate
2. **Team Isolation**: Team-based access prevents cross-team data access
3. **Granular Permissions**: Fine-grained control over specific actions
4. **Context-Aware Security**: Permissions can be checked with additional context (team, quiz ownership, etc.)
5. **UI Security**: Components automatically hide/disable based on permissions
6. **Route Protection**: Pages can be protected with role/permission requirements

## Usage Examples

### Dashboard with Role-Specific Content
```tsx
function Dashboard() {
  return (
    <div>
      <RoleGuard permissions={[Permission.TAKE_QUIZ]}>
        <AvailableQuizzes />
      </RoleGuard>
      
      <RoleGuard permissions={[Permission.CREATE_QUIZ]}>
        <QuizCreationPanel />
      </RoleGuard>
      
      <RoleGuard roles={['super_admin']}>
        <SystemAdministration />
      </RoleGuard>
    </div>
  );
}
```

### Quiz Management with Team-Based Access
```tsx
function QuizList({ quizzes }) {
  const { checkPermission, userTeam } = usePermissions();
  
  return (
    <div>
      {quizzes.map(quiz => (
        <div key={quiz.id}>
          <h3>{quiz.title}</h3>
          {checkPermission(Permission.EDIT_QUIZ) && 
           quiz.team === userTeam && (
            <EditQuizButton quiz={quiz} />
          )}
        </div>
      ))}
    </div>
  );
}
```

This RBAC system provides enterprise-level security and flexibility while maintaining ease of use for developers and administrators.
