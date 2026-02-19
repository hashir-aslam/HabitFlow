# Django Backend Setup Instructions

## Overview
This is a complete Django REST API backend for the HabitFlow habit tracking application. The backend uses MongoDB as the database and provides comprehensive APIs for user authentication, habit management, analytics, and subscription management.

## Prerequisites

### 1. Python Installation
- Python 3.8 or higher is required
- Verify installation: `python --version` or `py --version`

### 2. MongoDB Installation
You have two options:

#### Option A: Local MongoDB Installation
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install and start the MongoDB service
3. Default connection: `mongodb://localhost:27017/habitflow`

#### Option B: MongoDB Atlas (Cloud - Recommended)
1. Create a free account at https://www.mongodb.com/atlas
2. Create a new cluster
3. Get your connection string
4. Update the `.env` file with your MongoDB Atlas URI

## Installation Steps

### 1. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Environment Configuration
The `.env` file has been created with default settings. Update if needed:
```
SECRET_KEY=django-insecure-your-secret-key-for-development-only-change-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
MONGODB_DB=habitflow
MONGODB_URI=mongodb://localhost:27017/habitflow
FRONTEND_URL=http://localhost:3000
```

For MongoDB Atlas, update the MONGODB_URI:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/habitflow
```

### 3. Start the Development Server
```bash
cd backend
python manage.py runserver 8000
```

### 4. Populate Initial Data (Optional)
```bash
python manage.py populate_templates
```

## API Endpoints

### Authentication (`/api/auth/`)
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `POST /api/auth/refresh/` - Refresh JWT token
- `GET /api/auth/profile/` - Get user profile
- `PUT /api/auth/profile/update/` - Update user profile
- `POST /api/auth/profile/change-password/` - Change password
- `DELETE /api/auth/profile/delete/` - Delete account

### Habits (`/api/habits/`)
- `GET /api/habits/` - List user habits
- `POST /api/habits/` - Create new habit
- `GET /api/habits/{id}/` - Get habit details
- `PUT /api/habits/{id}/` - Update habit
- `DELETE /api/habits/{id}/` - Delete habit
- `POST /api/habits/{id}/complete/` - Mark habit complete
- `GET /api/habits/{id}/history/` - Get habit history
- `GET /api/habits/dashboard/overview/` - Dashboard data
- `GET /api/habits/templates/list/` - Get habit templates
- `POST /api/habits/templates/{id}/create/` - Create habit from template

### Analytics (`/api/analytics/`)
- `GET /api/analytics/progress/` - Progress chart data
- `GET /api/analytics/habits/{id}/` - Habit analytics

### Subscriptions (`/api/subscriptions/`)
- `GET /api/subscriptions/status/` - Subscription status
- `POST /api/subscriptions/upgrade/` - Upgrade to premium

## Features Implemented

### ✅ Complete Features
1. **User Authentication & Authorization**
   - JWT-based authentication
   - User registration and login
   - Profile management
   - Password change functionality

2. **Habit Management**
   - Create, read, update, delete habits
   - Daily and weekly habit frequencies
   - Habit completion tracking
   - Habit templates

3. **Analytics & Reporting**
   - Progress charts
   - Completion rates
   - Weekly patterns

4. **Subscription Management**
   - Free and premium tiers
   - Usage limits enforcement
   - Feature access control

5. **Database Models**
   - User model with MongoDB
   - Habit and HabitEntry models
   - Habit templates

### 🔧 Technical Implementation
- Django REST Framework
- MongoEngine for MongoDB integration
- Custom JWT authentication backend
- Comprehensive API serializers
- Error handling and validation
- CORS configuration for frontend integration

## Development Notes

### Database
- Uses MongoDB with MongoEngine ODM
- No Django migrations needed (MongoDB is schema-less)
- Indexes configured for optimal performance

### Authentication
- Custom JWT authentication backend for MongoDB
- Token-based authentication
- User session management

### API Design
- RESTful API design
- Consistent error responses
- Pagination support
- Query parameter filtering

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally or check Atlas connection string
   - Verify network connectivity for Atlas

2. **Import Errors**
   - Ensure all dependencies are installed: `pip install -r requirements.txt`
   - Check Python version compatibility

3. **CORS Issues**
   - Frontend URL is configured in CORS settings
   - Update FRONTEND_URL in .env if needed

### Health Check
Visit `http://localhost:8000/health/` to verify the server is running.

## Next Steps
1. Install and configure MongoDB
2. Install Python dependencies
3. Start the Django development server
4. Test API endpoints
5. Populate initial habit templates

The backend is fully implemented and ready to serve the frontend application!