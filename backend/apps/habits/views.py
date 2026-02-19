"""
Habits API views
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from datetime import datetime, timedelta
from django.core.paginator import Paginator

from apps.authentication.models import User
from .models import Habit, HabitEntry, Streak, HabitTemplate
from .serializers import (
    HabitSerializer,
    HabitEntrySerializer,
    HabitCompletionSerializer,
    StreakSerializer,
    HabitTemplateSerializer,
    HabitStatsSerializer,
    DashboardSerializer
)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def habits_list_create_view(request):
    """
    List user habits or create a new habit
    """
    try:
        if request.method == 'GET':
            # Get user from MongoDB
            user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
            user = User.objects(id=user_id).first()
            
            if not user:
                return Response({
                    'error': 'User not found'
                }, status=status.HTTP_404_NOT_FOUND)

            # Get query parameters
            is_active = request.GET.get('active', 'true').lower() == 'true'
            category = request.GET.get('category')
            
            # Build query
            query = {'user': user, 'is_active': is_active}
            if category:
                query['category'] = category
            
            habits = Habit.objects(**query).order_by('-created_at')
            
            # Serialize habits
            serializer = HabitSerializer(habits, many=True)
            
            return Response({
                'data': serializer.data,
                'count': len(habits)
            }, status=status.HTTP_200_OK)

        elif request.method == 'POST':
            serializer = HabitSerializer(data=request.data, context={'request': request})
            
            if serializer.is_valid():
                habit = serializer.save()
                return Response({
                    'message': 'Habit created successfully',
                    'data': HabitSerializer(habit).data
                }, status=status.HTTP_201_CREATED)
            
            return Response({
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def habit_detail_view(request, habit_id):
    """
    Retrieve, update or delete a specific habit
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

        if request.method == 'GET':
            serializer = HabitSerializer(habit)
            return Response({
                'data': serializer.data
            }, status=status.HTTP_200_OK)

        elif request.method == 'PUT':
            serializer = HabitSerializer(habit, data=request.data, partial=True)
            
            if serializer.is_valid():
                updated_habit = serializer.save()
                return Response({
                    'message': 'Habit updated successfully',
                    'data': HabitSerializer(updated_habit).data
                }, status=status.HTTP_200_OK)
            
            return Response({
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        elif request.method == 'DELETE':
            # Soft delete by setting is_active to False
            habit.is_active = False
            habit.save()
            
            return Response({
                'message': 'Habit deleted successfully'
            }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def habit_complete_view(request, habit_id):
    """
    Mark a habit as complete for a specific date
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
        habit = Habit.objects(id=habit_id, user=user, is_active=True).first()
        if not habit:
            return Response({
                'error': 'Habit not found'
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = HabitCompletionSerializer(data=request.data)
        
        if serializer.is_valid():
            completed = serializer.validated_data['completed']
            notes = serializer.validated_data.get('notes', '')
            completion_date = serializer.validated_data.get('date')
            
            if not completion_date:
                completion_date = datetime.utcnow().date()
            
            # Convert date to datetime
            completion_datetime = datetime.combine(completion_date, datetime.min.time())
            
            # Get or create habit entry
            entry = HabitEntry.get_or_create_for_date(habit, user, completion_datetime)
            
            # Update completion status
            entry.completed = completed
            entry.notes = notes
            
            if completed:
                entry.completion_time = datetime.utcnow()
                
                # Update streak
                streak = Streak.get_or_create_for_habit(habit, user)
                streak.update_streak(completion_datetime)
            else:
                entry.completion_time = None
                
                # If uncompleting today's habit, might need to break streak
                if completion_date == datetime.utcnow().date():
                    streak = Streak.get_or_create_for_habit(habit, user)
                    # Check if this breaks the streak
                    if streak.last_completed_date and streak.last_completed_date.date() == completion_date:
                        # Recalculate streak
                        streak.break_streak()
            
            entry.save()
            
            return Response({
                'message': f'Habit {"completed" if completed else "uncompleted"} successfully',
                'data': HabitEntrySerializer(entry).data
            }, status=status.HTTP_200_OK)
        
        return Response({
            'error': 'Invalid data',
            'details': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def habit_history_view(request, habit_id):
    """
    Get habit completion history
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

        # Get query parameters
        days = int(request.GET.get('days', 30))
        page = int(request.GET.get('page', 1))
        page_size = int(request.GET.get('page_size', 20))
        
        # Calculate date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        # Get entries
        entries = HabitEntry.objects(
            habit=habit,
            date__gte=start_date,
            date__lte=end_date
        ).order_by('-date')
        
        # Paginate
        paginator = Paginator(list(entries), page_size)
        page_entries = paginator.get_page(page)
        
        serializer = HabitEntrySerializer(page_entries, many=True)
        
        return Response({
            'data': serializer.data,
            'pagination': {
                'page': page,
                'pages': paginator.num_pages,
                'count': paginator.count,
                'has_next': page_entries.has_next(),
                'has_previous': page_entries.has_previous(),
            }
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def habit_streaks_view(request):
    """
    Get all habit streaks for the user
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get all streaks for user's active habits
        active_habits = Habit.objects(user=user, is_active=True)
        streaks = Streak.objects(user=user, habit__in=active_habits).order_by('-current_streak')
        
        serializer = StreakSerializer(streaks, many=True)
        
        return Response({
            'data': serializer.data,
            'count': len(streaks)
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def dashboard_view(request):
    """
    Get dashboard overview data
    """
    try:
        # For demo purposes, return sample data when no user is authenticated
        if not hasattr(request.user, 'id') or request.user.is_anonymous:
            # Return sample dashboard data
            sample_data = {
                'stats': {
                    'total_habits': 0,
                    'active_habits': 0,
                    'completed_today': 0,
                    'current_streaks': 0,
                    'longest_streak': 0,
                    'completion_rate_7d': 0.0,
                    'completion_rate_30d': 0.0,
                },
                'habits': [],
                'recent_completions': [],
                'top_streaks': [],
            }
            
            return Response({
                'data': sample_data
            }, status=status.HTTP_200_OK)

        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get user's active habits
        habits = Habit.objects(user=user, is_active=True).order_by('-created_at')
        
        # Calculate stats
        total_habits = len(habits)
        active_habits = total_habits
        
        # Today's completions
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_entries = HabitEntry.objects(
            user=user,
            date=today,
            completed=True
        )
        completed_today = len(today_entries)
        
        # Current streaks
        streaks = Streak.objects(user=user, habit__in=habits)
        current_streaks = sum(1 for streak in streaks if streak.current_streak > 0)
        longest_streak = max((streak.longest_streak for streak in streaks), default=0)
        
        # Completion rates
        def calculate_completion_rate(days):
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=days)
            
            total_expected = 0
            total_completed = 0
            
            for habit in habits:
                if habit.frequency == 'daily':
                    total_expected += days
                else:  # weekly
                    weeks = days // 7
                    total_expected += weeks * len(habit.target_days or [7])
                
                completed_entries = HabitEntry.objects(
                    habit=habit,
                    date__gte=start_date,
                    date__lte=end_date,
                    completed=True
                ).count()
                total_completed += completed_entries
            
            return (total_completed / total_expected * 100) if total_expected > 0 else 0
        
        completion_rate_7d = calculate_completion_rate(7)
        completion_rate_30d = calculate_completion_rate(30)
        
        # Recent completions
        recent_completions = HabitEntry.objects(
            user=user,
            completed=True
        ).order_by('-completion_time')[:10]
        
        # Top streaks
        top_streaks = streaks.order_by('-current_streak')[:5]
        
        # Prepare response data
        stats = {
            'total_habits': total_habits,
            'active_habits': active_habits,
            'completed_today': completed_today,
            'current_streaks': current_streaks,
            'longest_streak': longest_streak,
            'completion_rate_7d': round(completion_rate_7d, 1),
            'completion_rate_30d': round(completion_rate_30d, 1),
        }
        
        dashboard_data = {
            'stats': stats,
            'habits': HabitSerializer(habits, many=True).data,
            'recent_completions': HabitEntrySerializer(recent_completions, many=True).data,
            'top_streaks': StreakSerializer(top_streaks, many=True).data,
        }
        
        return Response({
            'data': dashboard_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def habit_templates_view(request):
    """
    Get available habit templates
    """
    try:
        # Get query parameters
        category = request.GET.get('category')
        
        # Build query - for anonymous users, show only free templates
        query = {}
        
        if hasattr(request.user, 'id') and not request.user.is_anonymous:
            # Get user from MongoDB
            user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
            user = User.objects(id=user_id).first()
            
            if user and user.subscription_tier == 'premium':
                # Premium users see all templates
                pass
            else:
                # Free users see only free templates
                query['is_premium'] = False
        else:
            # Anonymous users see only free templates
            query['is_premium'] = False
        
        if category:
            query['category'] = category
        
        templates = HabitTemplate.objects(**query).order_by('category', '-usage_count')
        
        serializer = HabitTemplateSerializer(templates, many=True)
        
        return Response({
            'data': serializer.data,
            'count': len(templates)
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_habit_from_template_view(request, template_id):
    """
    Create a habit from a template
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get template
        template = HabitTemplate.objects(id=template_id).first()
        if not template:
            return Response({
                'error': 'Template not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Check if user can access premium templates
        if template.is_premium and user.subscription_tier == 'free':
            return Response({
                'error': 'Premium template requires premium subscription'
            }, status=status.HTTP_403_FORBIDDEN)

        # Check subscription limits
        if user.subscription_tier == 'free':
            active_habits_count = Habit.objects(user=user, is_active=True).count()
            if active_habits_count >= 5:
                return Response({
                    'error': 'Free tier is limited to 5 active habits. Upgrade to premium for unlimited habits.'
                }, status=status.HTTP_403_FORBIDDEN)

        # Create habit from template
        habit_data = {
            'title': template.title,
            'description': template.description,
            'category': template.category,
            'frequency': template.frequency,
            'target_days': template.suggested_target_days,
            'icon': template.icon,
            'color': template.color,
        }
        
        # Allow user to override some fields
        habit_data.update(request.data)
        
        serializer = HabitSerializer(data=habit_data, context={'request': request})
        
        if serializer.is_valid():
            habit = serializer.save()
            
            # Increment template usage count
            template.usage_count += 1
            template.save()
            
            return Response({
                'message': 'Habit created from template successfully',
                'data': HabitSerializer(habit).data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'error': 'Invalid data',
            'details': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)