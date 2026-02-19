"""
Analytics app URL patterns
"""
from django.urls import path

from .views import (
    progress_chart_view,
    habit_analytics_view,
    all_habits_analytics_view,
)

app_name = 'analytics'

urlpatterns = [
    path('progress/', progress_chart_view, name='progress_chart'),
    path('habits/', all_habits_analytics_view, name='all_habits_analytics'),
    path('habits/<str:habit_id>/', habit_analytics_view, name='habit_analytics'),
]