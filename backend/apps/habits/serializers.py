"""
Serializers for habits API endpoints
"""
from rest_framework import serializers
from datetime import datetime, timedelta
from .models import Habit, HabitEntry, Streak, HabitTemplate


class HabitSerializer(serializers.Serializer):
    """
    Serializer for Habit model
    """
    id = serializers.CharField(read_only=True)
    title = serializers.CharField(required=True, max_length=100)
    description = serializers.CharField(required=False, max_length=500, allow_blank=True)
    frequency = serializers.ChoiceField(choices=['daily', 'weekly'], default='daily')
    target_days = serializers.ListField(
        child=serializers.IntegerField(min_value=1, max_value=7),
        required=False,
        allow_empty=True
    )
    color = serializers.CharField(max_length=7, default='#3B82F6')
    icon = serializers.CharField(max_length=10, default='🎯')
    category = serializers.CharField(max_length=50, default='General')
    is_active = serializers.BooleanField(default=True)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def validate_title(self, value):
        """
        Validate habit title
        """
        if not value.strip():
            raise serializers.ValidationError("Title cannot be empty.")
        return value.strip()

    def validate_color(self, value):
        """
        Validate hex color format
        """
        if not value.startswith('#') or len(value) != 7:
            raise serializers.ValidationError("Color must be a valid hex color (e.g., #3B82F6).")
        return value

    def validate_target_days(self, value):
        """
        Validate target days for weekly habits
        """
        if value:
            # Remove duplicates and sort
            value = sorted(list(set(value)))
            if any(day < 1 or day > 7 for day in value):
                raise serializers.ValidationError("Target days must be between 1 (Monday) and 7 (Sunday).")
        return value

    def validate(self, attrs):
        """
        Cross-field validation
        """
        frequency = attrs.get('frequency', 'daily')
        target_days = attrs.get('target_days', [])

        if frequency == 'weekly' and not target_days:
            raise serializers.ValidationError({
                'target_days': 'Target days are required for weekly habits.'
            })
        
        if frequency == 'daily' and target_days:
            # Clear target_days for daily habits
            attrs['target_days'] = []

        return attrs

    def create(self, validated_data):
        """
        Create a new habit
        """
        user = self.context['request'].user
        
        # Get user from MongoDB
        from apps.authentication.models import User
        user_obj = User.objects(id=str(user.id)).first()
        
        if not user_obj:
            raise serializers.ValidationError("User not found.")

        # Check subscription limits
        if user_obj.subscription_tier == 'free':
            active_habits_count = Habit.objects(user=user_obj, is_active=True).count()
            if active_habits_count >= 5:
                raise serializers.ValidationError(
                    "Free tier is limited to 5 active habits. Upgrade to premium for unlimited habits."
                )

        habit = Habit(
            user=user_obj,
            **validated_data
        )
        habit.save()
        
        # Create initial streak record
        Streak.get_or_create_for_habit(habit, user_obj)
        
        return habit

    def update(self, instance, validated_data):
        """
        Update an existing habit
        """
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

    def to_representation(self, instance):
        """
        Convert model instance to dictionary
        """
        data = instance.to_dict()
        
        # Add computed fields
        data['completion_rate_30d'] = instance.get_completion_rate(30)
        data['is_due_today'] = instance.is_due_today()
        
        # Add today's completion status
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_entry = HabitEntry.objects(
            habit=instance,
            date=today
        ).first()
        data['completed_today'] = today_entry.completed if today_entry else False
        
        return data


class HabitEntrySerializer(serializers.Serializer):
    """
    Serializer for HabitEntry model
    """
    id = serializers.CharField(read_only=True)
    habit_id = serializers.CharField(read_only=True)
    date = serializers.DateTimeField(read_only=True)
    completed = serializers.BooleanField(default=False)
    notes = serializers.CharField(max_length=200, required=False, allow_blank=True)
    completion_time = serializers.DateTimeField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)

    def to_representation(self, instance):
        """
        Convert model instance to dictionary
        """
        return instance.to_dict()


class HabitCompletionSerializer(serializers.Serializer):
    """
    Serializer for marking habits as complete
    """
    completed = serializers.BooleanField(required=True)
    notes = serializers.CharField(max_length=200, required=False, allow_blank=True)
    date = serializers.DateField(required=False)

    def validate_date(self, value):
        """
        Validate completion date (cannot be in the future)
        """
        if value and value > datetime.utcnow().date():
            raise serializers.ValidationError("Cannot mark habits complete for future dates.")
        return value


class StreakSerializer(serializers.Serializer):
    """
    Serializer for Streak model
    """
    id = serializers.CharField(read_only=True)
    habit_id = serializers.CharField(read_only=True)
    current_streak = serializers.IntegerField(read_only=True)
    longest_streak = serializers.IntegerField(read_only=True)
    last_completed_date = serializers.DateTimeField(read_only=True)
    streak_start_date = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def to_representation(self, instance):
        """
        Convert model instance to dictionary
        """
        return instance.to_dict()


class HabitTemplateSerializer(serializers.Serializer):
    """
    Serializer for HabitTemplate model
    """
    id = serializers.CharField(read_only=True)
    title = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True)
    category = serializers.CharField(read_only=True)
    frequency = serializers.CharField(read_only=True)
    suggested_target_days = serializers.ListField(read_only=True)
    icon = serializers.CharField(read_only=True)
    color = serializers.CharField(read_only=True)
    is_premium = serializers.BooleanField(read_only=True)
    usage_count = serializers.IntegerField(read_only=True)

    def to_representation(self, instance):
        """
        Convert model instance to dictionary
        """
        return instance.to_dict()


class HabitStatsSerializer(serializers.Serializer):
    """
    Serializer for habit statistics
    """
    total_habits = serializers.IntegerField()
    active_habits = serializers.IntegerField()
    completed_today = serializers.IntegerField()
    current_streaks = serializers.IntegerField()
    longest_streak = serializers.IntegerField()
    completion_rate_7d = serializers.FloatField()
    completion_rate_30d = serializers.FloatField()


class DashboardSerializer(serializers.Serializer):
    """
    Serializer for dashboard overview data
    """
    stats = HabitStatsSerializer()
    habits = HabitSerializer(many=True)
    recent_completions = HabitEntrySerializer(many=True)
    top_streaks = StreakSerializer(many=True)