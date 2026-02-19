# SaaS Habit Tracker - Full Stack Architecture Plan

## 🏗️ System Architecture Overview

### Technology Stack
- **Frontend**: Next.js 14+ with TypeScript, Tailwind CSS
- **Backend**: Django REST Framework with Python
- **Database**: MongoDB with MongoEngine ODM
- **Authentication**: Django REST Framework JWT + Next.js middleware
- **Deployment**: Vercel (Frontend) + Railway/Render (Backend)
- **Database Hosting**: MongoDB Atlas

### Recommended MongoDB Integration
**Django REST Framework + MongoEngine** is the best approach because:
- MongoEngine provides excellent ODM features with Django-like syntax
- Better MongoDB-specific features (embedded documents, references)
- Cleaner separation between API layer and database operations
- More flexible for complex queries and aggregations
- Better performance for habit tracking analytics

## 🎯 Core Features Architecture

### 1. User Authentication System
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App  │────│  Django API     │────│   MongoDB       │
│                 │    │                 │    │                 │
│ - Login/Signup  │    │ - JWT Auth      │    │ - User Model    │
│ - Protected     │    │ - User CRUD     │    │ - Sessions      │
│   Routes        │    │ - Middleware    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 2. Habit Management System
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Habit Creator  │────│  Habit API      │────│  Habit Models   │
│                 │    │                 │    │                 │
│ - Form UI       │    │ - CRUD Ops      │    │ - Habit         │
│ - Validation    │    │ - Validation    │    │ - HabitEntry    │
│ - Scheduling    │    │ - Business      │    │                 │
│                 │    │   Logic         │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 3. Progress Tracking & Analytics
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Dashboard UI   │────│ Analytics API   │────│  Aggregation    │
│                 │    │                 │    │                 │
│ - Charts        │    │ - Analytics     │    │ - MongoDB       │
│ - Progress      │    │ - Progress      │    │   Pipeline      │
│ - Statistics    │    │ - Statistics    │    │ - Metrics       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📊 Database Schema Design

### User Model
```python
class User(Document):
    email = EmailField(required=True, unique=True)
    username = StringField(max_length=50, unique=True)
    password_hash = StringField(required=True)
    first_name = StringField(max_length=50)
    last_name = StringField(max_length=50)
    subscription_tier = StringField(choices=['free', 'premium'], default='free')
    created_at = DateTimeField(default=datetime.utcnow)
    is_active = BooleanField(default=True)
    theme_preference = StringField(choices=['light', 'dark'], default='light')
```

### Habit Model
```python
class Habit(Document):
    user = ReferenceField(User, required=True)
    title = StringField(max_length=100, required=True)
    description = StringField(max_length=500)
    frequency = StringField(choices=['daily', 'weekly'], required=True)
    target_days = ListField(IntField())  # For weekly: [1,2,3,4,5] (Mon-Fri)
    color = StringField(default='#3B82F6')
    icon = StringField(default='🎯')
    created_at = DateTimeField(default=datetime.utcnow)
    is_active = BooleanField(default=True)
    
    meta = {
        'indexes': [
            ('user', 'created_at'),
            ('user', 'is_active')
        ]
    }
```

### Habit Entry Model
```python
class HabitEntry(Document):
    habit = ReferenceField(Habit, required=True)
    user = ReferenceField(User, required=True)
    date = DateTimeField(required=True)
    completed = BooleanField(default=False)
    notes = StringField(max_length=200)
    created_at = DateTimeField(default=datetime.utcnow)
    
    meta = {
        'indexes': [
            ('habit', 'date'),
            ('user', 'date'),
            ('habit', 'user', 'date')  # Compound index for queries
        ]
    }
```

## 🔐 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js
    participant D as Django API
    participant M as MongoDB
    
    U->>N: Login Request
    N->>D: POST /api/auth/login
    D->>M: Validate User
    M-->>D: User Data
    D-->>N: JWT Token + User Info
    N->>N: Store JWT in httpOnly Cookie
    N-->>U: Redirect to Dashboard
    
    Note over N,D: Subsequent Requests
    U->>N: Access Protected Route
    N->>N: Check JWT in Middleware
    N->>D: API Request with JWT
    D->>D: Validate JWT
    D-->>N: Protected Data
    N-->>U: Render Page
```

## 📱 Frontend Architecture

### Component Structure
```
src/
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── auth/              # Authentication components
│   ├── habits/            # Habit-related components
│   ├── dashboard/         # Dashboard components
│   └── charts/            # Chart components
├── pages/
│   ├── api/               # Next.js API routes (proxy to Django)
│   ├── auth/              # Auth pages
│   ├── dashboard/         # Dashboard pages
│   └── habits/            # Habit management pages
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configurations
├── store/                 # State management (Zustand/Redux)
└── types/                 # TypeScript type definitions
```

### State Management Strategy
- **Zustand** for global state (user, habits, UI state)
- **React Query/TanStack Query** for server state management
- **Local state** for component-specific state

## 🚀 API Design

### Authentication Endpoints
```
POST   /api/auth/register/     # User registration
POST   /api/auth/login/        # User login
POST   /api/auth/logout/       # User logout
POST   /api/auth/refresh/      # Refresh JWT token
GET    /api/auth/me/           # Get current user
PUT    /api/auth/profile/      # Update user profile
```

### Habit Management Endpoints
```
GET    /api/habits/            # List user habits
POST   /api/habits/            # Create new habit
GET    /api/habits/{id}/       # Get habit details
PUT    /api/habits/{id}/       # Update habit
DELETE /api/habits/{id}/       # Delete habit
POST   /api/habits/{id}/complete/  # Mark habit as completed for today
```

### Analytics Endpoints
```
GET    /api/analytics/overview/        # Dashboard overview stats
GET    /api/analytics/habits/{id}/     # Individual habit analytics
GET    /api/analytics/progress/        # Progress over time
```

### Subscription Endpoints (Bonus)
```
GET    /api/subscription/status/       # Current subscription status
POST   /api/subscription/upgrade/      # Upgrade to premium
POST   /api/subscription/cancel/       # Cancel subscription
GET    /api/subscription/usage/        # Usage statistics
```

## 🎨 UI/UX Architecture

### Theme System
- CSS Variables for theme switching
- Tailwind CSS dark mode classes
- Persistent theme preference in user profile

### Responsive Design
- Mobile-first approach
- Progressive Web App (PWA) capabilities
- Touch-friendly interactions

### Chart Integration
- **Recharts** for React-based charts
- Progress rings, line charts, heatmaps
- Interactive tooltips and animations

## 🔒 Security Considerations

### Authentication Security
- JWT with short expiration times
- Refresh token rotation
- CORS configuration
- Rate limiting on auth endpoints

### Data Protection
- Input validation and sanitization
- MongoDB injection prevention
- HTTPS enforcement
- Environment variable management

## 📈 Subscription Tier Architecture

### Free Tier Limitations
- Maximum 5 habits
- Basic analytics (7 days)
- Standard themes

### Premium Tier Features
- Unlimited habits
- Advanced analytics (1 year+)
- Custom themes and colors
- Export data functionality
- Priority support

### Implementation Strategy
- Middleware checks for subscription limits
- Feature flags in frontend
- Usage tracking and enforcement

## 🚀 Deployment Architecture

### Frontend (Vercel)
```
┌─────────────────┐    ┌─────────────────┐
│   GitHub Repo   │────│     Vercel      │
│                 │    │                 │
│ - Auto Deploy   │    │ - Next.js App   │
│ - Branch        │    │ - Edge Runtime  │
│   Preview       │    │ - CDN           │
└─────────────────┘    └─────────────────┘
```

### Backend (Railway/Render)
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   GitHub Repo   │────│  Railway/Render │────│  MongoDB Atlas  │
│                 │    │                 │    │                 │
│ - Auto Deploy   │    │ - Django App    │    │ - Managed DB    │
│ - Environment   │    │ - Auto Scale    │    │ - Backups       │
│   Variables     │    │ - Health Check  │    │ - Monitoring    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔄 Development Workflow

### Git Strategy
- Main branch for production
- Develop branch for integration
- Feature branches for new features
- Automated testing on PRs

### CI/CD Pipeline
- GitHub Actions for testing
- Automatic deployment on merge
- Environment-specific configurations
- Database migrations

This architecture provides a scalable, maintainable foundation for the SaaS Habit Tracker with clear separation of concerns and modern development practices.