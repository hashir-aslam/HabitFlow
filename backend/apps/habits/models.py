"""
Habit tracking models using MongoEngine
"""
from mongoengine import (
    Document, StringField, ReferenceField, ListField, IntField,
    BooleanField, DateTimeField, FloatField
)
from datetime import datetime, timedelta
from apps.authentication.models import User


class Habit(Document):
    """
    Habit model for tracking user habits
    """
    user = ReferenceField(User, required=True)
    title = StringField(required=True, max_length=100)
    description = StringField(max_length=500)
    frequency = StringField(
        choices=['daily', 'weekly'], 
        required=True,
        default='daily'
    )
    target_days = ListField(IntField())  # For weekly: [1,2,3,4,5] (Mon-Fri)
    color = StringField(default='#3B82F6', max_length=7)  # Hex color
    icon = StringField(default='🎯', max_length=10)
    category = StringField(max_length=50, default='General')
    is_active = BooleanField(default=True)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'habits',
        'indexes': [
            ('user', 'created_at'),
            ('user', 'is_active'),
            ('user', 'frequency'),
            'created_at',
        ]
    }

    def __str__(self):
        return f"{self.title} ({self.user.username})"

    def save(self, *args, **kwargs):
        """
        Override save to update the updated_at timestamp
        """
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)

    def to_dict(self):
        """
        Convert habit object to dictionary for JSON serialization
        """
        return {
            'id': str(self.id),
            'title': self.title,
            'description': self.description,
            'frequency': self.frequency,
            'target_days': self.target_days,
            'color': self.color,
            'icon': self.icon,
            'category': self.category,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def get_completion_rate(self, days=30):
        """
        Calculate completion rate for the last N days
        """
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        entries = HabitEntry.objects(
            habit=self,
            date__gte=start_date,
            date__lte=end_date
        )
        
        completed_entries = entries.filter(completed=True).count()
        total_expected = days if self.frequency == 'daily' else (days // 7) * len(self.target_days or [7])
        
        if total_expected == 0:
            return 0.0
        
        return (completed_entries / total_expected) * 100

    def is_due_today(self):
        """
        Check if habit is due today based on frequency and target days
        """
        today = datetime.utcnow()
        weekday = today.weekday() + 1  # MongoDB uses 1-7 for Mon-Sun
        
        if self.frequency == 'daily':
            return True
        elif self.frequency == 'weekly':
            return weekday in (self.target_days or [])
        
        return False


class HabitEntry(Document):
    """
    Individual habit completion entries
    """
    habit = ReferenceField(Habit, required=True)
    user = ReferenceField(User, required=True)
    date = DateTimeField(required=True)
    completed = BooleanField(default=False)
    notes = StringField(max_length=200)
    completion_time = DateTimeField()  # When the habit was marked complete
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'habit_entries',
        'indexes': [
            ('habit', 'date'),
            ('user', 'date'),
            ('habit', 'user', 'date'),  # Compound index for efficient queries
            'date',
            'completed',
        ]
    }

    def __str__(self):
        status = "✓" if self.completed else "✗"
        return f"{self.habit.title} - {self.date.strftime('%Y-%m-%d')} {status}"

    def to_dict(self):
        """
        Convert habit entry to dictionary for JSON serialization
        """
        return {
            'id': str(self.id),
            'habit_id': str(self.habit.id),
            'date': self.date.isoformat() if self.date else None,
            'completed': self.completed,
            'notes': self.notes,
            'completion_time': self.completion_time.isoformat() if self.completion_time else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

    @classmethod
    def get_or_create_for_date(cls, habit, user, date):
        """
        Get or create a habit entry for a specific date
        """
        # Normalize date to start of day
        date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        
        entry = cls.objects(
            habit=habit,
            user=user,
            date=date_start
        ).first()
        
        if not entry:
            entry = cls(
                habit=habit,
                user=user,
                date=date_start
            )
            entry.save()
        
        return entry


class Streak(Document):
    """
    Streak tracking for habits
    """
    habit = ReferenceField(Habit, required=True)
    user = ReferenceField(User, required=True)
    current_streak = IntField(default=0)
    longest_streak = IntField(default=0)
    last_completed_date = DateTimeField()
    streak_start_date = DateTimeField()
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'streaks',
        'indexes': [
            ('habit', 'user'),
            'user',
            'current_streak',
            'longest_streak',
        ]
    }

    def __str__(self):
        return f"{self.habit.title} - Current: {self.current_streak}, Best: {self.longest_streak}"

    def to_dict(self):
        """
        Convert streak to dictionary for JSON serialization
        """
        return {
            'id': str(self.id),
            'habit_id': str(self.habit.id),
            'current_streak': self.current_streak,
            'longest_streak': self.longest_streak,
            'last_completed_date': self.last_completed_date.isoformat() if self.last_completed_date else None,
            'streak_start_date': self.streak_start_date.isoformat() if self.streak_start_date else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def update_streak(self, completed_date=None):
        """
        Update streak based on habit completion
        """
        if completed_date is None:
            completed_date = datetime.utcnow()

        # Normalize to date only for comparison
        completed_date = completed_date.replace(hour=0, minute=0, second=0, microsecond=0)
        
        if self.last_completed_date:
            last_date = self.last_completed_date.replace(hour=0, minute=0, second=0, microsecond=0)
            days_diff = (completed_date - last_date).days
            
            if days_diff == 1:  # Consecutive day
                self.current_streak += 1
            elif days_diff == 0:  # Same day (already completed)
                return  # No change needed
            else:  # Gap in streak
                self.current_streak = 1
                self.streak_start_date = completed_date
        else:
            # First completion
            self.current_streak = 1
            self.streak_start_date = completed_date

        # Update longest streak if current is better
        if self.current_streak > self.longest_streak:
            self.longest_streak = self.current_streak

        self.last_completed_date = completed_date
        self.updated_at = datetime.utcnow()
        self.save()

    def break_streak(self):
        """
        Break the current streak (when a habit is missed)
        """
        self.current_streak = 0
        self.streak_start_date = None
        self.updated_at = datetime.utcnow()
        self.save()

    @classmethod
    def get_or_create_for_habit(cls, habit, user):
        """
        Get or create a streak record for a habit
        """
        streak = cls.objects(habit=habit, user=user).first()
        
        if not streak:
            streak = cls(
                habit=habit,
                user=user
            )
            streak.save()
        
        return streak


class HabitTemplate(Document):
    """
    Pre-defined habit templates for users to choose from
    """
    title = StringField(required=True, max_length=100)
    description = StringField(max_length=500)
    category = StringField(required=True, max_length=50)
    frequency = StringField(choices=['daily', 'weekly'], default='daily')
    suggested_target_days = ListField(IntField())  # For weekly habits
    icon = StringField(default='🎯', max_length=10)
    color = StringField(default='#3B82F6', max_length=7)
    is_premium = BooleanField(default=False)  # Premium templates
    usage_count = IntField(default=0)  # Track popularity
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'habit_templates',
        'indexes': [
            'category',
            'is_premium',
            'usage_count',
        ]
    }

    def __str__(self):
        return f"{self.title} ({self.category})"

    def to_dict(self):
        """
        Convert template to dictionary for JSON serialization
        """
        return {
            'id': str(self.id),
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'frequency': self.frequency,
            'suggested_target_days': self.suggested_target_days,
            'icon': self.icon,
            'color': self.color,
            'is_premium': self.is_premium,
            'usage_count': self.usage_count,
        }