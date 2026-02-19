# SaaS Habit Tracker - Implementation Guide

## 🚀 Phase 1: Project Setup & Backend Foundation

### 1.1 Project Structure Setup
```
saas-habit-tracker/
├── backend/                    # Django REST API
│   ├── habit_tracker/         # Main Django project
│   ├── apps/
│   │   ├── authentication/    # Auth app
│   │   ├── habits/           # Habits app
│   │   ├── analytics/        # Analytics app
│   │   └── subscriptions/    # Subscription app
│   ├── requirements.txt
│   ├── Dockerfile
│   └── railway.toml
├── frontend/                   # Next.js application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   ├── package.json
│   ├── tailwind.config.js
│   └── next.config.js
└── docs/                      # Documentation
```

### 1.2 Django Backend Setup
```bash
# Backend dependencies
pip install django djangorestframework
pip install mongoengine
pip install djangorestframework-simplejwt
pip install django-cors-headers
pip install python-decouple
pip install gunicorn
```

### 1.3 Next.js Frontend Setup
```bash
# Frontend dependencies
npx create-next-app@latest frontend --typescript --tailwind --eslint
npm install @tanstack/react-query
npm install zustand
npm install recharts
npm install @headlessui/react
npm install @heroicons/react
npm install js-cookie
npm install @types/js-cookie
```

## 🔐 Phase 2: Authentication System

### 2.1 Django JWT Authentication
```python
# settings.py
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
}

# Authentication views
class RegisterView(APIView):
    def post(self, request):
        # User registration logic
        pass

class LoginView(APIView):
    def post(self, request):
        # User login with JWT token generation
        pass
```

### 2.2 Next.js Authentication Flow
```typescript
// lib/auth.ts
export const authService = {
  login: async (credentials) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return response.json();
  },
  
  logout: async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    // Clear local storage and redirect
  }
};

// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token');
  
  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
}
```

## 📊 Phase 3: Database Models & API

### 3.1 MongoDB Models with MongoEngine
```python
# models/user.py
from mongoengine import Document, StringField, EmailField, BooleanField, DateTimeField
from datetime import datetime

class User(Document):
    email = EmailField(required=True, unique=True)
    username = StringField(max_length=50, unique=True)
    password_hash = StringField(required=True)
    subscription_tier = StringField(choices=['free', 'premium'], default='free')
    theme_preference = StringField(choices=['light', 'dark'], default='light')
    created_at = DateTimeField(default=datetime.utcnow)
    is_active = BooleanField(default=True)

# models/habit.py
class Habit(Document):
    user = ReferenceField(User, required=True)
    title = StringField(max_length=100, required=True)
    description = StringField(max_length=500)
    frequency = StringField(choices=['daily', 'weekly'], required=True)
    target_days = ListField(IntField())
    color = StringField(default='#3B82F6')
    icon = StringField(default='🎯')
    created_at = DateTimeField(default=datetime.utcnow)
    is_active = BooleanField(default=True)
```

### 3.2 API Serializers
```python
# serializers.py
from rest_framework_mongoengine import serializers
from .models import Habit, HabitEntry

class HabitSerializer(serializers.DocumentSerializer):
    class Meta:
        model = Habit
        fields = '__all__'
        read_only_fields = ('user', 'created_at')

class HabitEntrySerializer(serializers.DocumentSerializer):
    class Meta:
        model = HabitEntry
        fields = '__all__'
        read_only_fields = ('user', 'created_at')
```

## 🎨 Phase 4: Frontend Components

### 4.1 Core UI Components
```typescript
// components/ui/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  ...props
}) => {
  const baseClasses = 'font-medium rounded-lg transition-colors';
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      {...props}
    >
      {children}
    </button>
  );
};
```

### 4.2 Habit Management Components
```typescript
// components/habits/HabitCard.tsx
interface HabitCardProps {
  habit: Habit;
  onComplete: (habitId: string) => void;
  onEdit: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  onComplete,
  onEdit,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{habit.icon}</span>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {habit.title}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {habit.description}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onComplete(habit.id)}
          >
            Complete
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit(habit)}
          >
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
};
```

## 📈 Phase 5: Analytics & Charts

### 5.1 Progress Charts Component
```typescript
// components/charts/ProgressChart.tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ProgressChartProps {
  data: Array<{
    date: string;
    completed: number;
    total: number;
  }>;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ data }) => {
  const chartData = data.map(item => ({
    ...item,
    percentage: (item.completed / item.total) * 100,
  }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Progress Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="percentage"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ fill: '#3B82F6' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
```

## 🎨 Phase 6: Theme System

### 6.1 Theme Context
```typescript
// contexts/ThemeContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
```

## 💳 Phase 7: Subscription System

### 7.1 Subscription Middleware
```python
# middleware/subscription_middleware.py
from django.http import JsonResponse
from ..models import User

class SubscriptionMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/habits/') and request.method == 'POST':
            user = request.user
            if user.subscription_tier == 'free':
                habit_count = user.habits.filter(is_active=True).count()
                if habit_count >= 5:
                    return JsonResponse({
                        'error': 'Free tier limited to 5 habits. Upgrade to premium for unlimited habits.'
                    }, status=403)
        
        return self.get_response(request)
```

### 7.2 Premium Features Component
```typescript
// components/subscription/PremiumGate.tsx
interface PremiumGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PremiumGate: React.FC<PremiumGateProps> = ({
  children,
  fallback,
}) => {
  const { user } = useAuth();
  
  if (user?.subscription_tier !== 'premium') {
    return (
      <div className="text-center p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg text-white">
        <h3 className="text-xl font-bold mb-2">Premium Feature</h3>
        <p className="mb-4">Upgrade to premium to unlock this feature</p>
        <Button variant="secondary">Upgrade Now</Button>
      </div>
    );
  }
  
  return <>{children}</>;
};
```

## 🚀 Phase 8: Deployment Configuration

### 8.1 Django Production Settings
```python
# settings/production.py
import os
from decouple import config

DEBUG = False
ALLOWED_HOSTS = [config('ALLOWED_HOSTS', default='').split(',')]

# MongoDB Configuration
import mongoengine
mongoengine.connect(
    db=config('MONGODB_DB'),
    host=config('MONGODB_URI'),
    alias='default'
)

# CORS Settings
CORS_ALLOWED_ORIGINS = [
    config('FRONTEND_URL', default='https://your-app.vercel.app'),
]

# Security Settings
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
```

### 8.2 Railway Configuration
```toml
# railway.toml
[build]
builder = "NIXPACKS"

[deploy]
healthcheckPath = "/health/"
healthcheckTimeout = 300
restartPolicyType = "ON_FAILURE"

[[deploy.environmentVariables]]
name = "DJANGO_SETTINGS_MODULE"
value = "habit_tracker.settings.production"
```

### 8.3 Vercel Configuration
```json
{
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "NEXT_PUBLIC_API_URL": "@api_url"
  },
  "functions": {
    "pages/api/**/*.js": {
      "maxDuration": 30
    }
  }
}
```

## 🧪 Phase 9: Testing Strategy

### 9.1 Backend Testing
```python
# tests/test_habits.py
from django.test import TestCase
from rest_framework.test import APIClient
from ..models import User, Habit

class HabitAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='testpass123'
        )
        self.client.force_authenticate(user=self.user)

    def test_create_habit(self):
        data = {
            'title': 'Morning Exercise',
            'description': 'Daily morning workout',
            'frequency': 'daily'
        }
        response = self.client.post('/api/habits/', data)
        self.assertEqual(response.status_code, 201)
```

### 9.2 Frontend Testing
```typescript
// __tests__/components/HabitCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { HabitCard } from '../components/habits/HabitCard';

describe('HabitCard', () => {
  const mockHabit = {
    id: '1',
    title: 'Morning Exercise',
    description: 'Daily workout',
    icon: '🏃',
  };

  it('renders habit information correctly', () => {
    render(
      <HabitCard
        habit={mockHabit}
        onComplete={jest.fn()}
        onEdit={jest.fn()}
      />
    );

    expect(screen.getByText('Morning Exercise')).toBeInTheDocument();
    expect(screen.getByText('Daily workout')).toBeInTheDocument();
  });

  it('calls onComplete when complete button is clicked', () => {
    const onComplete = jest.fn();
    render(
      <HabitCard
        habit={mockHabit}
        onComplete={onComplete}
        onEdit={jest.fn()}
      />
    );

    fireEvent.click(screen.getByText('Complete'));
    expect(onComplete).toHaveBeenCalledWith('1');
  });
});
```

This implementation guide provides detailed code examples and step-by-step instructions for building each component of the SaaS Habit Tracker application.