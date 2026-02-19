# HabitFlow - SaaS Habit Tracker

A modern, full-stack habit tracking application built with Django REST Framework and Next.js. Track your habits and achieve your goals with powerful analytics and a beautiful user interface.

## 🚀 Features

### Core Features (MVP)
- ✅ **User Authentication** - JWT-based authentication with secure registration/login
- ✅ **Habit Management** - Create, edit, and delete daily/weekly habits
- ✅ **Habit Tracking** - Mark habits as complete with notes and timestamps
- ✅ **Dashboard** - Overview of all habits with progress statistics
- ✅ **Analytics** - Progress charts and detailed habit analytics
- ✅ **Subscription Tiers** - Free (5 habits) and Premium (unlimited) plans

### Premium Features
- 🔄 **Unlimited Habits** - No limit on active habits
- 📊 **Advanced Analytics** - Extended history and detailed insights
- 🎨 **Custom Themes** - Personalized color schemes
- 📤 **Data Export** - Export habit data in CSV/JSON format
- 📧 **Priority Support** - Email support for premium users

### Upcoming Features
- 📱 **Mobile App** - React Native mobile application
- 🤝 **Social Features** - Share habits and compete with friends
- 🔗 **Integrations** - Connect with fitness trackers and calendars
- 🤖 **AI Insights** - Personalized recommendations and insights

## 🏗️ Architecture

### Technology Stack

**Backend:**
- **Framework**: Django 4.2+ with Django REST Framework
- **Database**: MongoDB with MongoEngine ODM
- **Authentication**: JWT tokens with refresh rotation
- **API**: RESTful API with comprehensive endpoints

**Frontend:**
- **Framework**: Next.js 14+ with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Zustand + React Query
- **Charts**: Recharts for data visualization
- **UI Components**: Headless UI + Custom components

**Deployment:**
- **Frontend**: Vercel (recommended)
- **Backend**: Railway/Render
- **Database**: MongoDB Atlas

## 📁 Project Structure

```
saas-habit-tracker/
├── backend/                    # Django REST API
│   ├── habit_tracker/         # Main Django project
│   │   ├── settings.py        # Django configuration
│   │   ├── urls.py           # URL routing
│   │   └── wsgi.py           # WSGI application
│   ├── apps/
│   │   ├── authentication/   # User auth & profile management
│   │   ├── habits/          # Habit CRUD & tracking
│   │   ├── analytics/       # Progress analytics
│   │   └── subscriptions/   # Subscription management
│   ├── requirements.txt     # Python dependencies
│   └── .env.example        # Environment variables template
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/            # Next.js 14 app directory
│   │   ├── components/     # Reusable UI components
│   │   ├── lib/           # Utilities and API client
│   │   ├── store/         # State management
│   │   └── types/         # TypeScript type definitions
│   ├── package.json       # Node.js dependencies
│   └── tailwind.config.js # Tailwind CSS configuration
└── plans/                    # Project documentation
    ├── product-requirements-document.md
    ├── saas-habit-tracker-architecture.md
    ├── implementation-guide.md
    └── project-tracker.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB (local or Atlas)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd saas-habit-tracker/backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB connection string and other settings
   ```

5. **Run the development server**
   ```bash
   python manage.py runserver
   ```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   ```bash
   # Create .env.local file
   echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register/     # User registration
POST   /api/auth/login/        # User login
POST   /api/auth/logout/       # User logout
POST   /api/auth/refresh/      # Refresh JWT token
GET    /api/auth/profile/      # Get current user
PUT    /api/auth/profile/update/ # Update user profile
```

### Habit Management Endpoints
```
GET    /api/habits/            # List user habits
POST   /api/habits/            # Create new habit
GET    /api/habits/{id}/       # Get habit details
PUT    /api/habits/{id}/       # Update habit
DELETE /api/habits/{id}/       # Delete habit
POST   /api/habits/{id}/complete/ # Mark habit as completed
GET    /api/habits/{id}/history/  # Get habit completion history
```

### Analytics Endpoints
```
GET    /api/habits/dashboard/overview/ # Dashboard overview stats
GET    /api/analytics/progress/        # Progress chart data
GET    /api/analytics/habits/{id}/     # Individual habit analytics
```

### Subscription Endpoints
```
GET    /api/subscriptions/status/      # Current subscription status
POST   /api/subscriptions/upgrade/     # Upgrade to premium
```

## 🗄️ Database Schema

### User Model
```python
class User(Document):
    email = EmailField(required=True, unique=True)
    username = StringField(required=True, unique=True)
    password_hash = StringField(required=True)
    subscription_tier = StringField(choices=['free', 'premium'])
    theme_preference = StringField(choices=['light', 'dark'])
    # ... additional fields
```

### Habit Model
```python
class Habit(Document):
    user = ReferenceField(User, required=True)
    title = StringField(required=True, max_length=100)
    frequency = StringField(choices=['daily', 'weekly'])
    target_days = ListField(IntField())  # For weekly habits
    color = StringField(default='#3B82F6')
    icon = StringField(default='🎯')
    # ... additional fields
```

### HabitEntry Model
```python
class HabitEntry(Document):
    habit = ReferenceField(Habit, required=True)
    user = ReferenceField(User, required=True)
    date = DateTimeField(required=True)
    completed = BooleanField(default=False)
    notes = StringField(max_length=200)
    # ... additional fields
```

## 🎨 UI Components

The frontend includes a comprehensive set of reusable components:

- **Authentication**: Login/Register forms with validation
- **Dashboard**: Habit overview with statistics
- **Habit Management**: Create/edit habit forms
- **Progress Tracking**: Charts and analytics views
- **Theme System**: Dark/light mode toggle
- **Responsive Design**: Mobile-first approach

## 🔒 Security Features

- **JWT Authentication** with refresh token rotation
- **Password Hashing** using bcrypt
- **Input Validation** on both client and server
- **CORS Configuration** for secure cross-origin requests
- **Rate Limiting** to prevent API abuse
- **HTTPS Enforcement** in production

## 📊 Subscription Model

### Free Tier
- ✅ Up to 5 active habits
- ✅ 7-day progress history
- ✅ Light/dark themes
- ✅ Mobile responsive design

### Premium Tier ($9.99/month)
- ✅ **Everything in Free tier**
- ✅ Unlimited habits
- ✅ Advanced analytics and charts
- ✅ 1+ year progress history
- ✅ Data export (CSV/JSON)
- ✅ Custom themes and colors
- ✅ Priority email support

## 🚀 Deployment

### Backend Deployment (Railway/Render)

1. **Environment Variables**
   ```
   SECRET_KEY=your-production-secret-key
   DEBUG=False
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/habitflow
   ALLOWED_HOSTS=your-domain.com,api.your-domain.com
   FRONTEND_URL=https://your-domain.com
   ```

2. **Deploy to Railway**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login and deploy
   railway login
   railway init
   railway up
   ```

### Frontend Deployment (Vercel)

1. **Environment Variables**
   ```
   NEXT_PUBLIC_API_URL=https://your-api-domain.com
   ```

2. **Deploy to Vercel**
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Deploy
   vercel --prod
   ```

## 🧪 Testing

### Backend Testing
```bash
cd backend
python manage.py test
```

### Frontend Testing
```bash
cd frontend
npm run test
npm run test:e2e
```

## 📈 Performance Optimization

- **Database Indexing** for efficient queries
- **API Caching** with Redis (optional)
- **Image Optimization** with Next.js
- **Code Splitting** for faster loading
- **CDN Integration** for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/plans` directory for detailed documentation
- **Issues**: Report bugs and request features via GitHub Issues
- **Premium Support**: Email support for premium subscribers

## 🗺️ Roadmap

### Q1 2026: Foundation ✅
- [x] Complete technical architecture
- [x] Implement core authentication system
- [x] Build basic habit CRUD operations
- [x] Create MVP dashboard

### Q2 2026: MVP Launch
- [ ] Complete frontend UI components
- [ ] Implement habit completion functionality
- [ ] Add progress charts and analytics
- [ ] Launch beta testing program

### Q3 2026: Growth Features
- [ ] Add premium subscription tier
- [ ] Implement advanced analytics
- [ ] Launch marketing campaigns
- [ ] Mobile app development

### Q4 2026: Scale & Optimize
- [ ] Add social features
- [ ] Implement advanced premium features
- [ ] Focus on user retention
- [ ] International expansion

---

**Built with ❤️ by the HabitFlow Team**

For more information, visit our [documentation](./plans/) or contact us at support@habitflow.com