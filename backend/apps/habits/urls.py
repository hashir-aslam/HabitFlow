"""
Habits app URL patterns
"""
from django.urls import path

from .views import (
    habits_list_create_view,
    habit_detail_view,
    habit_complete_view,
    habit_history_view,
    habit_streaks_view,
    dashboard_view,
    habit_templates_view,
    create_habit_from_template_view,
)

app_name = 'habits'

urlpatterns = [
    # Habit CRUD endpoints
    path('', habits_list_create_view, name='habits_list_create'),
    path('<str:habit_id>/', habit_detail_view, name='habit_detail'),
    path('<str:habit_id>/complete/', habit_complete_view, name='habit_complete'),
    path('<str:habit_id>/history/', habit_history_view, name='habit_history'),
    
    # Dashboard and overview
    path('dashboard/overview/', dashboard_view, name='dashboard'),
    
    # Streaks
    path('streaks/all/', habit_streaks_view, name='habit_streaks'),
    
    # Templates
    path('templates/list/', habit_templates_view, name='habit_templates'),
    path('templates/<str:template_id>/create/', create_habit_from_template_view, name='create_from_template'),
]