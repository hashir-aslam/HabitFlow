"""
Management command to populate initial habit templates
"""
from django.core.management.base import BaseCommand
from apps.habits.models import HabitTemplate


class Command(BaseCommand):
    help = 'Populate initial habit templates'

    def handle(self, *args, **options):
        templates = [
            {
                'title': 'Drink Water',
                'description': 'Stay hydrated by drinking at least 8 glasses of water daily',
                'category': 'Health',
                'frequency': 'daily',
                'icon': '💧',
                'color': '#3B82F6',
                'is_premium': False
            },
            {
                'title': 'Exercise',
                'description': 'Get at least 30 minutes of physical activity',
                'category': 'Fitness',
                'frequency': 'daily',
                'icon': '🏃‍♂️',
                'color': '#EF4444',
                'is_premium': False
            },
            {
                'title': 'Read Books',
                'description': 'Read for at least 20 minutes to expand knowledge',
                'category': 'Learning',
                'frequency': 'daily',
                'icon': '📚',
                'color': '#10B981',
                'is_premium': False
            },
            {
                'title': 'Meditate',
                'description': 'Practice mindfulness and meditation',
                'category': 'Wellness',
                'frequency': 'daily',
                'icon': '🧘‍♀️',
                'color': '#8B5CF6',
                'is_premium': False
            },
            {
                'title': 'Take Vitamins',
                'description': 'Remember to take daily vitamins and supplements',
                'category': 'Health',
                'frequency': 'daily',
                'icon': '💊',
                'color': '#F59E0B',
                'is_premium': False
            },
            {
                'title': 'Gym Workout',
                'description': 'Complete a structured gym workout session',
                'category': 'Fitness',
                'frequency': 'weekly',
                'suggested_target_days': [1, 3, 5],  # Mon, Wed, Fri
                'icon': '🏋️‍♂️',
                'color': '#DC2626',
                'is_premium': True
            },
            {
                'title': 'Learn Programming',
                'description': 'Dedicate time to learning new programming concepts',
                'category': 'Learning',
                'frequency': 'daily',
                'icon': '💻',
                'color': '#059669',
                'is_premium': True
            },
            {
                'title': 'Practice Instrument',
                'description': 'Practice playing a musical instrument',
                'category': 'Hobbies',
                'frequency': 'daily',
                'icon': '🎸',
                'color': '#7C3AED',
                'is_premium': True
            },
            {
                'title': 'Journal Writing',
                'description': 'Write in a personal journal for reflection',
                'category': 'Wellness',
                'frequency': 'daily',
                'icon': '📝',
                'color': '#0891B2',
                'is_premium': False
            },
            {
                'title': 'Healthy Eating',
                'description': 'Eat at least 5 servings of fruits and vegetables',
                'category': 'Health',
                'frequency': 'daily',
                'icon': '🥗',
                'color': '#16A34A',
                'is_premium': False
            }
        ]

        created_count = 0
        for template_data in templates:
            # Check if template already exists
            existing = HabitTemplate.objects(title=template_data['title']).first()
            if not existing:
                template = HabitTemplate(**template_data)
                template.save()
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created template: {template.title}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Template already exists: {template_data["title"]}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_count} habit templates')
        )