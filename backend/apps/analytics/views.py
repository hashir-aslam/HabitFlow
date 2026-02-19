"""
Analytics API views
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from datetime import datetime, timedelta
from collections import defaultdict

from apps.authentication.models import User
from apps.habits.models import Habit, HabitEntry, Streak


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def progress_chart_view(request):
    """
    Get progress chart data for habits
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get query parameters
        days = int(request.GET.get('days', 30))
        habit_id = request.GET.get('habit_id')
        
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Build query
        query = {
            'user': user,
            'date__gte': start_date,
            'date__lte': end_date
        }
        
        if habit_id:
            habit = Habit.objects(id=habit_id, user=user).first()
            if not habit:
                return Response({
                    'error': 'Habit not found'
                }, status=status.HTTP_404_NOT_FOUND)
            query['habit'] = habit
        
        # Get entries
        entries = HabitEntry.objects(**query)
        
        # Group by date
        daily_data = defaultdict(lambda: {'completed': 0, 'total': 0})
        
        for entry in entries:
            date_str = entry.date.strftime('%Y-%m-%d')
            daily_data[date_str]['total'] += 1
            if entry.completed:
                daily_data[date_str]['completed'] += 1
        
        # Fill in missing dates
        chart_data = []
        current_date = start_date
        while current_date <= end_date:
            date_str = current_date.strftime('%Y-%m-%d')
            data = daily_data[date_str]
            chart_data.append({
                'date': date_str,
                'completed': data['completed'],
                'total': data['total'],
                'percentage': (data['completed'] / data['total'] * 100) if data['total'] > 0 else 0
            })
            current_date += timedelta(days=1)
        
        return Response({
            'data': chart_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def habit_analytics_view(request, habit_id):
    """
    Get detailed analytics for a specific habit
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get habit
        habit = Habit.objects(id=habit_id, user=user).first()
        if not habit:
            return Response({
                'error': 'Habit not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get all entries for this habit
        entries = HabitEntry.objects(habit=habit)
        completed_entries = entries.filter(completed=True)
        
        # Get streak info
        streak = Streak.objects(habit=habit, user=user).first()
        
        # Calculate analytics
        total_days = len(entries)
        completed_days = len(completed_entries)
        completion_rate = (completed_days / total_days * 100) if total_days > 0 else 0
        
        # Best streak
        best_streak = streak.longest_streak if streak else 0
        current_streak = streak.current_streak if streak else 0
        
        # Weekly completion pattern
        weekly_pattern = defaultdict(int)
        weekly_total = defaultdict(int)
        
        for entry in entries:
            weekday = entry.date.strftime('%A')
            weekly_total[weekday] += 1
            if entry.completed:
                weekly_pattern[weekday] += 1
        
        # Convert to percentage
        weekly_data = []
        for day in ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']:
            total = weekly_total[day]
            completed = weekly_pattern[day]
            percentage = (completed / total * 100) if total > 0 else 0
            weekly_data.append({
                'day': day,
                'completed': completed,
                'total': total,
                'percentage': round(percentage, 1)
            })
        
        analytics_data = {
            'habit': habit.to_dict(),
            'total_days': total_days,
            'completed_days': completed_days,
            'completion_rate': round(completion_rate, 1),
            'current_streak': current_streak,
            'best_streak': best_streak,
            'weekly_pattern': weekly_data,
            'created_days_ago': (datetime.utcnow() - habit.created_at).days if habit.created_at else 0
        }
        
        return Response({
            'data': analytics_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_habits_analytics_view(request):
    """
    Get analytics summary for all user habits
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get all active habits for user
        habits = Habit.objects(user=user, is_active=True)
        
        analytics_data = []
        
        for habit in habits:
            # Get entries for this habit
            entries = HabitEntry.objects(habit=habit)
            completed_entries = entries.filter(completed=True)
            
            # Get streak info
            streak = Streak.objects(habit=habit, user=user).first()
            
            # Calculate basic analytics
            total_days = len(entries)
            completed_days = len(completed_entries)
            completion_rate = (completed_days / total_days * 100) if total_days > 0 else 0
            
            # Calculate recent completion rate (last 7 days)
            recent_start = datetime.utcnow() - timedelta(days=7)
            recent_entries = entries.filter(date__gte=recent_start)
            recent_completed = recent_entries.filter(completed=True)
            recent_completion_rate = (len(recent_completed) / len(recent_entries) * 100) if len(recent_entries) > 0 else 0
            
            habit_analytics = {
                'habit_id': str(habit.id),
                'title': habit.title,
                'category': habit.category,
                'frequency': habit.frequency,
                'color': habit.color,
                'icon': habit.icon,
                'total_days': total_days,
                'completed_days': completed_days,
                'completion_rate': round(completion_rate, 1),
                'recent_completion_rate': round(recent_completion_rate, 1),
                'current_streak': streak.current_streak if streak else 0,
                'best_streak': streak.longest_streak if streak else 0,
                'created_at': habit.created_at.isoformat() if habit.created_at else None,
                'days_since_created': (datetime.utcnow() - habit.created_at).days if habit.created_at else 0
            }
            
            analytics_data.append(habit_analytics)
        
        # Sort by completion rate descending
        analytics_data.sort(key=lambda x: x['completion_rate'], reverse=True)
        
        return Response({
            'data': analytics_data,
            'count': len(analytics_data)
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)