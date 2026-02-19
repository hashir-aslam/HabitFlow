# HabitFlow - Setup Guide

## 🚀 Quick Setup Instructions

### Prerequisites

Before running the application, you need to install:

1. **Python 3.9+** - Download from [python.org](https://www.python.org/downloads/)
2. **Node.js 18+** ✅ (Already installed - v24.12.0)
3. **MongoDB** - Either local installation or MongoDB Atlas account

### 🔧 Backend Setup (Django)

1. **Install Python** (if not already installed)
   - Download from [python.org](https://www.python.org/downloads/)
   - Make sure to check "Add Python to PATH" during installation

2. **Navigate to backend directory**
   ```bash
   cd backend
   ```

3. **Create virtual environment**
   ```bash
   python -m venv venv
   ```

4. **Activate virtual environment**
   ```bash
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   ```

5. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

6. **Set up environment variables**
   ```bash
   # Copy the example environment file
   copy .env.example .env
   
   # Edit .env file with your settings:
   # - Add your MongoDB connection string
   # - Set SECRET_KEY for Django
   # - Configure other settings as needed
   ```

7. **Run the Django development server**
   ```bash
   python manage.py runserver
   ```

   The backend API will be available at: `http://localhost:8000`

### 🎨 Frontend Setup (Next.js)

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies** (currently running)
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   # Create .env.local file
   echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local
   ```

4. **Run the Next.js development server**
   ```bash
   npm run dev
   ```

   The frontend will be available at: `http://localhost:3000`

## 🗄️ Database Setup

### Option 1: MongoDB Atlas (Recommended)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Add it to your `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/habitflow
   ```

### Option 2: Local MongoDB

1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Use local connection string in `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/habitflow
   ```

## 🚀 Running Both Servers

### Terminal 1 - Backend
```bash
cd backend
venv\Scripts\activate  # Windows
python manage.py runserver
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## 🔍 Verification

1. **Backend Health Check**: Visit `http://localhost:8000/health/`
   - Should return: `{"status": "healthy", "service": "HabitFlow API"}`

2. **Frontend**: Visit `http://localhost:3000`
   - Should show the HabitFlow landing page

3. **API Documentation**: Visit `http://localhost:8000/api/`
   - Should show available API endpoints

## 🛠️ Troubleshooting

### Common Issues

1. **Python not found**
   - Install Python from python.org
   - Make sure Python is added to PATH

2. **MongoDB connection error**
   - Check your MongoDB connection string
   - Ensure MongoDB service is running (if using local)
   - Verify network access (if using Atlas)

3. **Port already in use**
   - Backend: Change port with `python manage.py runserver 8001`
   - Frontend: Next.js will automatically suggest an alternative port

4. **Dependencies installation fails**
   - Try clearing npm cache: `npm cache clean --force`
   - Delete `node_modules` and run `npm install` again

### Environment Variables

**Backend (.env)**
```
SECRET_KEY=your-secret-key-here
DEBUG=True
MONGODB_DB=habitflow
MONGODB_URI=mongodb://localhost:27017/habitflow
ALLOWED_HOSTS=localhost,127.0.0.1
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📱 Testing the Application

Once both servers are running:

1. **Register a new account** at `http://localhost:3000/auth/register`
2. **Login** with your credentials
3. **Create your first habit**
4. **Mark it as complete**
5. **View your progress** on the dashboard

## 🎯 Next Steps

After getting the application running:

1. **Explore the API** using the Django REST framework browsable API
2. **Test habit creation and completion**
3. **Check the analytics endpoints**
4. **Try the subscription features**

## 📞 Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Review the [project tracker](plans/project-tracker.md) for implementation status
- Look at the [architecture documentation](plans/saas-habit-tracker-architecture.md)

---

**Happy habit tracking! 🎯**