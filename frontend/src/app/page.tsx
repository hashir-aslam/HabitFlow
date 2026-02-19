export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Navigation */}
      <nav className="relative z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              HabitFlow
            </div>
            <div className="flex gap-4">
              <a
                href="/auth/login"
                className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
              >
                Sign In
              </a>
              <a
                href="/auth/register"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 hover:shadow-lg"
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Build Better{' '}
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Habits
            </span>
            <br />
            Track Your Progress
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Transform your life with our powerful habit tracking platform. Build consistency,
            celebrate milestones, and achieve your goals with data-driven insights.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20">
            <a
              href="/auth/register"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 hover:shadow-xl hover:scale-105 transform"
            >
              Start Your Journey Free
            </a>
            <a
              href="/auth/login"
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800 text-gray-900 dark:text-white font-semibold py-4 px-8 rounded-xl border border-gray-200 dark:border-gray-700 transition-all duration-200 hover:shadow-xl hover:scale-105 transform"
            >
              Sign In
            </a>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-200/50 dark:border-gray-700/50">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">🎯</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Smart Tracking
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Create and monitor daily or weekly habits with our intuitive interface.
                Set reminders and track your consistency effortlessly.
              </p>
            </div>

            <div className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-200/50 dark:border-gray-700/50">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">🔥</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Streak Building
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Stay motivated with powerful streak tracking and milestone celebrations.
                Watch your consistency grow day by day.
              </p>
            </div>

            <div className="group bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-200/50 dark:border-gray-700/50">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">📊</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Deep Analytics
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Get powerful insights into your progress with detailed charts,
                statistics, and personalized recommendations.
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">10K+</div>
              <div className="text-gray-600 dark:text-gray-300 font-medium">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-purple-600 dark:text-purple-400 mb-2">1M+</div>
              <div className="text-gray-600 dark:text-gray-300 font-medium">Habits Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-pink-600 dark:text-pink-400 mb-2">95%</div>
              <div className="text-gray-600 dark:text-gray-300 font-medium">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-600 dark:text-green-400 mb-2">4.9★</div>
              <div className="text-gray-600 dark:text-gray-300 font-medium">User Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}