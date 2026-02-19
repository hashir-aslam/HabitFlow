"""
Subscriptions API views
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.authentication.models import User
from apps.habits.models import Habit


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def subscription_status_view(request):
    """
    Get current subscription status and usage
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        # Get usage stats
        active_habits_count = Habit.objects(user=user, is_active=True).count()
        
        # Define limits
        limits = {
            'free': {
                'max_habits': 5,
                'analytics_days': 7,
                'features': ['basic_tracking', 'streak_tracking', 'basic_analytics']
            },
            'premium': {
                'max_habits': -1,  # Unlimited
                'analytics_days': 365,
                'features': ['unlimited_habits', 'advanced_analytics', 'data_export', 'custom_themes']
            }
        }
        
        current_limits = limits[user.subscription_tier]
        
        subscription_data = {
            'tier': user.subscription_tier,
            'limits': current_limits,
            'usage': {
                'active_habits': active_habits_count,
                'habits_remaining': max(0, current_limits['max_habits'] - active_habits_count) if current_limits['max_habits'] > 0 else -1
            },
            'features': current_limits['features']
        }
        
        return Response({
            'data': subscription_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Operation failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upgrade_to_premium_view(request):
    """
    Upgrade user to premium (placeholder for payment integration)
    """
    try:
        # Get user from MongoDB
        user_id = request.user.id if hasattr(request.user, 'id') else str(request.user)
        user = User.objects(id=user_id).first()
        
        if not user:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)

        if user.subscription_tier == 'premium':
            return Response({
                'message': 'User is already premium'
            }, status=status.HTTP_200_OK)

        # In a real implementation, this would integrate with Stripe or another payment processor
        # For now, we'll just upgrade the user directly
        user.subscription_tier = 'premium'
        user.save()
        
        return Response({
            'message': 'Successfully upgraded to premium',
            'data': {
                'tier': user.subscription_tier,
                'upgraded_at': user.updated_at.isoformat()
            }
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Upgrade failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)